package base

import (
	"janus-engine/internal/core"
)

// StartNode represents the entry point of a workflow.
type StartNode struct{}

// init registers the StartNode with the node registry.
func init() {
	core.RegisterNode("Start", NewStartNode)
}

// NewStartNode creates a new instance of a StartNode.
func NewStartNode() core.INode {
	return &StartNode{}
}

// Initialize for StartNode is a no-op as it has no static configuration.
func (n *StartNode) Initialize(config map[string]any) error {
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *StartNode) Execute(ctx *core.ExecutionContext) error {
	return executeStartNodeLogic(ctx)
}
