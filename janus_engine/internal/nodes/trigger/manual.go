package trigger

import (
	"janus-engine/internal/core"
)

// ManualNode represents a node that performs the "手动触发工作流" operation.
type ManualNode struct{}

// init registers the ManualNode with the node registry.
func init() {
	core.RegisterNode("Manual", NewManualNode)
}

// NewManualNode creates a new instance of a ManualNode.
func NewManualNode() core.INode {
	return &ManualNode{}
}

// Initialize configures the ManualNode with its parameters.
func (n *ManualNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *ManualNode) Execute(ctx *core.ExecutionContext) error {
	return executeManualNodeLogic(ctx)
} 