package trigger

import (
	"janus-engine/internal/core"
)

// WebhookNode represents a node that performs the "接收HTTP请求触发" operation.
type WebhookNode struct{}

// init registers the WebhookNode with the node registry.
func init() {
	core.RegisterNode("Webhook", NewWebhookNode)
}

// NewWebhookNode creates a new instance of a WebhookNode.
func NewWebhookNode() core.INode {
	return &WebhookNode{}
}

// Initialize configures the WebhookNode with its parameters.
func (n *WebhookNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *WebhookNode) Execute(ctx *core.ExecutionContext) error {
	return executeWebhookNodeLogic(ctx)
} 