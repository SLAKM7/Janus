package {{node_type}}

import (
	"fmt"
	"janus-engine/internal/core"
)

// execute{{TypeName}}NodeLogic contains the business logic for the {{TypeName}}Node.
func execute{{TypeName}}NodeLogic(ctx *core.ExecutionContext) error {
	fmt.Printf("Executing {{NodeName}} Node Logic\n")

	// TODO: Implement the node's business logic here
	
{{#if inputs}}
	// Expected inputs based on node definition:
{{#each inputs}}
	// - {{this.name}}: {{this.type}} {{#if this.required}}(required){{/if}}
{{/each}}
{{/if}}

{{#if outputs}}
	// Expected outputs based on node definition:
{{#each outputs}}
	// - {{this.name}}: {{this.type}}
{{/each}}
{{/if}}

	// 1. Get inputs from the execution context
	// Example: Get a string input named "some_input"
	// someInput, exists := ctx.Inputs["some_input"]
	// if !exists {
	//     return fmt.Errorf("required input 'some_input' not found")
	// }
	
	// 2. Perform the node's primary logic
	// result := yourLogic(someInput)
	
	// 3. Set outputs for the next nodes
	// ctx.SetOutput("some_output", result)

	return nil
} 