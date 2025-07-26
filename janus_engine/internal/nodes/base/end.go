package base

import (
	"janus-engine/internal/core"
)

// EndNode represents the termination point of a workflow.
type EndNode struct{}

// init registers the EndNode with the node registry.
func init() {
	core.RegisterNode("End", NewEndNode)
}

// NewEndNode creates a new instance of an EndNode.
func NewEndNode() core.INode {
	return &EndNode{}
}

// Initialize for EndNode is a no-op as it has no static configuration.
func (n *EndNode) Initialize(config map[string]any) error {
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *EndNode) Execute(ctx *core.ExecutionContext) error {
	return executeEndNodeLogic(ctx)
}
