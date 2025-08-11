package condition

import (
	"janus-engine/internal/core"
)

// ConditionNode represents a node that performs the "根据条件分支" operation.
type ConditionNode struct{}

// init registers the ConditionNode with the node registry.
func init() {
	core.RegisterNode("Condition", NewConditionNode)
}

// NewConditionNode creates a new instance of a ConditionNode.
func NewConditionNode() core.INode {
	return &ConditionNode{}
}

// Initialize configures the ConditionNode with its parameters.
func (n *ConditionNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	// Available inputs: [object Object],[object Object]
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *ConditionNode) Execute(ctx *core.ExecutionContext) error {
	return executeConditionNodeLogic(ctx)
} 