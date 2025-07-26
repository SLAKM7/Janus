package base

import (
	"fmt"
	"github.com/your-repo/janus/internal/core"
	"log"
)

// Execute runs the logic for the {{TypeName}}Node.
// It's a placeholder and should be implemented according to the node's purpose.
func (n *{{TypeName}}Node) Execute(ctx *core.ExecutionContext) (*core.NodeOutput, error) {
	log.Printf("Executing {{NodeName}} Node")

	// 1. Get inputs from the execution context
	// Example: Get a string input named "some_input"
	// someInput, err := ctx.GetInputString("some_input")
	// if err != nil {
	// 	return nil, fmt.Errorf("failed to get 'some_input': %w", err)
	// }
	
	// 2. Perform the node's primary logic
	// result := yourLogic(someInput)
	
	// 3. Create an output object
	output := core.NewNodeOutput()
	// output.SetData("some_output", result)

	return output, nil
} 