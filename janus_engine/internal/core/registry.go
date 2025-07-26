package core

import "fmt"

// nodeRegistry holds the global map of registered nodes.
// The key is the node type as a string (e.g., "HttpRequestNode"),
// and the value is a constructor function that returns a new instance of the node.
var nodeRegistry = make(map[string]func() INode)

// RegisterNode adds a new node constructor to the registry.
// This function is intended to be called from the `init()` function of each node's file.
// It will panic if a node with the same type is already registered.
func RegisterNode(nodeType string, constructor func() INode) {
	if _, exists := nodeRegistry[nodeType]; exists {
		panic(fmt.Sprintf("node type '%s' is already registered", nodeType))
	}
	nodeRegistry[nodeType] = constructor
}

// NewNode creates a new instance of a node of a given type.
// The engine will use this function to create node instances based on the
// workflow definition. It returns the new node and an error if the
// node type is not found in the registry.
func NewNode(nodeType string) (INode, error) {
	constructor, exists := nodeRegistry[nodeType]
	if !exists {
		return nil, fmt.Errorf("node type '%s' not found in registry", nodeType)
	}
	return constructor(), nil
}
