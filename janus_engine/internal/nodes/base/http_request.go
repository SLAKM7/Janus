package base

import (
	"fmt"
	"janus-engine/internal/core"
)

// HTTPRequestNode defines the structure for the HTTP request node.
// This file contains the boilerplate and framework code.
// The actual logic is in http_request_node_impl.go.
type HTTPRequestNode struct {
	URL    string
	Method string
}

// init registers the HTTPRequestNode with the node registry.
func init() {
	core.RegisterNode("HttpRequest", NewHTTPRequestNode)
}

// NewHTTPRequestNode creates a new instance of an HTTPRequestNode.
func NewHTTPRequestNode() core.INode {
	return &HTTPRequestNode{}
}

// Initialize configures the node with its static settings.
func (n *HTTPRequestNode) Initialize(config map[string]any) error {
	url, ok := config["url"].(string)
	if !ok || url == "" {
		return fmt.Errorf("missing or invalid required config 'url'")
	}
	n.URL = url

	method, ok := config["method"].(string)
	if !ok || method == "" {
		n.Method = "GET"
	} else {
		n.Method = method
	}

	return nil
}

// Execute runs the node's logic.
func (n *HTTPRequestNode) Execute(ctx *core.ExecutionContext) error {
	// The engine has already prepared our inputs. We just get them.
	// The second return value (bool) can be used to check if the input was actually provided.
	body, _ := ctx.GetInput("body")

	// Call the implementation logic with both configured static data (from struct fields)
	// and dynamic data (from context).
	statusCode, respBody, err := executeHTTPRequestLogic(n.URL, n.Method, body)
	if err != nil {
		return err
	}

	// Set the results into the output context. The context handles storing
	// this under the correct nodeID.
	ctx.SetOutput("status_code", statusCode)
	ctx.SetOutput("body", respBody)

	return nil
}
