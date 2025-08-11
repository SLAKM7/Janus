
package base

import (
	"fmt"
	"janus-engine/internal/core"
	"time"
)

// executeStartNodeLogic contains the business logic for the StartNode.
func executeStartNodeLogic(ctx *core.ExecutionContext) error {
	fmt.Println("Executing Start Node Logic")

	ctx.SetOutput("started_at", time.Now().UTC().Format(time.RFC3339))

	// Pass through any initial inputs to the next node
	for key, val := range ctx.Inputs {
		ctx.SetOutput(key, val)
	}

	return nil
}
