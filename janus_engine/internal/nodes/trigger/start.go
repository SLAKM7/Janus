package trigger

import (
	"janus-engine/internal/core"
)

// StartNode represents a node that performs the "工作流开始节点" operation.
type StartNode struct{}

// init registers the StartNode with the node registry.
func init() {
	core.RegisterNode("Start", NewStartNode)
}

// NewStartNode creates a new instance of a StartNode.
func NewStartNode() core.INode {
	return &StartNode{}
}

// Initialize configures the StartNode with its parameters.
func (n *StartNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *StartNode) Execute(ctx *core.ExecutionContext) error {
	return executeStartNodeLogic(ctx)
} 