package action

import (
	"janus-engine/internal/core"
)

// DatabaseNode represents a node that performs the "执行数据库操作" operation.
type DatabaseNode struct{}

// init registers the DatabaseNode with the node registry.
func init() {
	core.RegisterNode("Database", NewDatabaseNode)
}

// NewDatabaseNode creates a new instance of a DatabaseNode.
func NewDatabaseNode() core.INode {
	return &DatabaseNode{}
}

// Initialize configures the DatabaseNode with its parameters.
func (n *DatabaseNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	// Available inputs: [object Object],[object Object]
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *DatabaseNode) Execute(ctx *core.ExecutionContext) error {
	return executeDatabaseNodeLogic(ctx)
} 