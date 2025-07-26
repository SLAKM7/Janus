package core

import (
	"fmt"
	"janus-engine/pkg/workflow"
	"sync"
)

// INode defines the interface for all executable nodes in the workflow engine.
// Each node must implement an Execute method, which contains its core logic.
type INode interface {
	// Initialize configures the node instance with its static parameters from
	// the workflow definition. This method is called by the engine immediately
	// after the node is created.
	Initialize(config map[string]any) error

	// Execute performs the node's action. It receives the execution context,
	// which contains all necessary data for the execution, including inputs
	// from previous nodes and global workflow data.
	// It returns an error if the execution fails.
	Execute(ctx *ExecutionContext) error
}

// Node represents a single node in the workflow with its configuration and relationships
type Node struct {
	// ID is the unique identifier of the node
	ID string

	// Type is the node type (e.g., "httpRequest", "textProcessor", etc.)
	Type string

	// Config contains the node's configuration from the workflow definition
	Config workflow.Node

	// Executor is the actual implementation that executes the node's logic
	Executor INode

	// Dependencies contains the IDs of nodes that must execute before this node
	Dependencies []string

	// Dependents contains the IDs of nodes that depend on this node
	Dependents []string

	// InDegree tracks how many dependencies this node has (for topological sorting)
	InDegree int

	// Executed indicates whether this node has been executed
	Executed bool

	// ExecutionMutex protects the execution state
	ExecutionMutex sync.RWMutex
}

// NewWorkflowNode creates a new Node instance for workflow execution
func NewWorkflowNode(config workflow.Node) *Node {
	return &Node{
		ID:           config.ID,
		Type:         config.Type,
		Config:       config,
		Dependencies: make([]string, 0),
		Dependents:   make([]string, 0),
		InDegree:     0,
		Executed:     false,
	}
}

// AddDependency adds a dependency relationship
func (n *Node) AddDependency(dependencyID string) {
	n.Dependencies = append(n.Dependencies, dependencyID)
	n.InDegree++
}

// AddDependent adds a dependent relationship
func (n *Node) AddDependent(dependentID string) {
	n.Dependents = append(n.Dependents, dependentID)
}

// CanExecute checks if the node can be executed (all dependencies are met)
func (n *Node) CanExecute() bool {
	n.ExecutionMutex.RLock()
	defer n.ExecutionMutex.RUnlock()
	return n.InDegree == 0 && !n.Executed
}

// Execute executes the node with the given context
func (n *Node) Execute(ctx *ExecutionContext) error {
	n.ExecutionMutex.Lock()
	defer n.ExecutionMutex.Unlock()

	if n.Executed {
		return fmt.Errorf("node %s has already been executed", n.ID)
	}

	if n.Executor == nil {
		return fmt.Errorf("no executor found for node %s of type %s", n.ID, n.Type)
	}

	// Execute the node's logic
	err := n.Executor.Execute(ctx)
	if err != nil {
		return fmt.Errorf("failed to execute node %s: %w", n.ID, err)
	}

	n.Executed = true
	return nil
}

// IsExecuted returns whether the node has been executed
func (n *Node) IsExecuted() bool {
	n.ExecutionMutex.RLock()
	defer n.ExecutionMutex.RUnlock()
	return n.Executed
}

// Reset resets the node's execution state
func (n *Node) Reset() {
	n.ExecutionMutex.Lock()
	defer n.ExecutionMutex.Unlock()
	n.Executed = false
}

// DecrementInDegree decrements the in-degree count (used during execution)
func (n *Node) DecrementInDegree() {
	n.ExecutionMutex.Lock()
	defer n.ExecutionMutex.Unlock()
	if n.InDegree > 0 {
		n.InDegree--
	}
}

// GetInDegree returns the current in-degree
func (n *Node) GetInDegree() int {
	n.ExecutionMutex.RLock()
	defer n.ExecutionMutex.RUnlock()
	return n.InDegree
}
