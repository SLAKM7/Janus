package action

import (
	"janus-engine/internal/core"
)

// HttpRequestNode represents a node that performs the "发送HTTP请求" operation.
type HttpRequestNode struct{}

// init registers the HttpRequestNode with the node registry.
func init() {
	core.RegisterNode("HttpRequest", NewHttpRequestNode)
}

// NewHttpRequestNode creates a new instance of a HttpRequestNode.
func NewHttpRequestNode() core.INode {
	return &HttpRequestNode{}
}

// Initialize configures the HttpRequestNode with its parameters.
func (n *HttpRequestNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	// Available inputs: [object Object],[object Object],[object Object],[object Object]
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *HttpRequestNode) Execute(ctx *core.ExecutionContext) error {
	return executeHttpRequestNodeLogic(ctx)
} 