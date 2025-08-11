package transform

import (
	"janus-engine/internal/core"
)

// TransformNode represents a node that performs the "转换数据格式" operation.
type TransformNode struct{}

// init registers the TransformNode with the node registry.
func init() {
	core.RegisterNode("Transform", NewTransformNode)
}

// NewTransformNode creates a new instance of a TransformNode.
func NewTransformNode() core.INode {
	return &TransformNode{}
}

// Initialize configures the TransformNode with its parameters.
func (n *TransformNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	// Available inputs: [object Object]
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *TransformNode) Execute(ctx *core.ExecutionContext) error {
	return executeTransformNodeLogic(ctx)
} 