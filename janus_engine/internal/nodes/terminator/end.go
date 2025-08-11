package terminator

import (
	"janus-engine/internal/core"
)

// EndNode represents a node that performs the "工作流结束" operation.
type EndNode struct{}

// init registers the EndNode with the node registry.
func init() {
	core.RegisterNode("End", NewEndNode)
}

// NewEndNode creates a new instance of a EndNode.
func NewEndNode() core.INode {
	return &EndNode{}
}

// Initialize configures the EndNode with its parameters.
func (n *EndNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	// Available inputs: [object Object]
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *EndNode) Execute(ctx *core.ExecutionContext) error {
	return executeEndNodeLogic(ctx)
} 