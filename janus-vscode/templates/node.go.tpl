package {{node_type}}

import (
	"janus-engine/internal/core"
)

// {{TypeName}}Node represents a node that performs the "{{description}}" operation.
type {{TypeName}}Node struct{}

// init registers the {{TypeName}}Node with the node registry.
func init() {
	core.RegisterNode("{{TypeName}}", New{{TypeName}}Node)
}

// New{{TypeName}}Node creates a new instance of a {{TypeName}}Node.
func New{{TypeName}}Node() core.INode {
	return &{{TypeName}}Node{}
}

// Initialize configures the {{TypeName}}Node with its parameters.
func (n *{{TypeName}}Node) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
{{#if inputs}}
	// Available inputs: {{inputs}}
{{/if}}
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *{{TypeName}}Node) Execute(ctx *core.ExecutionContext) error {
	return execute{{TypeName}}NodeLogic(ctx)
} 