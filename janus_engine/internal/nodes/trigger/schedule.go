package trigger

import (
	"janus-engine/internal/core"
)

// ScheduleNode represents a node that performs the "按计划定时触发" operation.
type ScheduleNode struct{}

// init registers the ScheduleNode with the node registry.
func init() {
	core.RegisterNode("Schedule", NewScheduleNode)
}

// NewScheduleNode creates a new instance of a ScheduleNode.
func NewScheduleNode() core.INode {
	return &ScheduleNode{}
}

// Initialize configures the ScheduleNode with its parameters.
func (n *ScheduleNode) Initialize(config map[string]any) error {
	// TODO: Initialize node with configuration parameters
	// Example configuration based on node definition:
	return nil
}

// Execute acts as a bridge to the implementation logic.
func (n *ScheduleNode) Execute(ctx *core.ExecutionContext) error {
	return executeScheduleNodeLogic(ctx)
} 