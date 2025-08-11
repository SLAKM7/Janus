package action

import (
	"janus-engine/internal/core"
)

// SendMailNode represents a node that performs the "发送电子邮件" operation.
type SendMailNode struct{}

// init registers the SendMailNode with the node registry.
func init() {
	core.RegisterNode("SendMail", NewSendMailNode)
}

// NewSendMailNode creates a new instance of a SendMailNode.
func NewSendMailNode() core.INode {
	return &SendMailNode{}
}

// Initialize configures the SendMailNode with its parameters.
func (n *SendMailNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	// Available inputs: [object Object],[object Object],[object Object]
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *SendMailNode) Execute(ctx *core.ExecutionContext) error {
	return executeSendMailNodeLogic(ctx)
} 