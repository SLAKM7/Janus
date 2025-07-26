// Package base defines the basic node interfaces and structs.
package base

import (
	"github.com/your-repo/janus/internal/core"
)

// {{TypeName}}Node represents a node that performs the "{{NodeName}}" operation.
type {{TypeName}}Node struct {
	core.BaseNode
}

// New{{TypeName}}Node creates a new {{TypeName}}Node.
func New{{TypeName}}Node() (core.Node, error) {
	return &{{TypeName}}Node{
		BaseNode: core.BaseNode{
			// You can set default properties here
		},
	}, nil
} 