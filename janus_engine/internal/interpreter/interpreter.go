package interpreter

import (
	"fmt"
)

// ScriptInterpreter 定义解释器接口
type ScriptInterpreter interface {
	LoadSource(sourceCode string) error
	CallFunction(functionCall string) (interface{}, error)
	GetVar(varName string) (interface{}, error)
	SetVar(varName string, value interface{}) error
}

// Interpreter wraps script interpreter with Janus-specific functionality
type Interpreter struct {
	instance ScriptInterpreter
	mode     string // "mock" or "yaegi"
}

// NewInterpreter creates and initializes a new interpreter instance
// 在有Yaegi依赖时，可以通过构建标签切换到真实实现
func NewInterpreter() *Interpreter {
	// 当前使用Mock实现进行演示
	// 实际部署时，这里会根据构建标签选择Yaegi或Mock
	instance := NewMockInterpreter()

	return &Interpreter{
		instance: instance,
		mode:     "mock",
	}
}

// LoadSource loads and compiles Go source code into the interpreter context
func (interp *Interpreter) LoadSource(sourceCode string) error {
	fmt.Printf("🎯 Janus Interpreter (%s mode): 加载源代码\n", interp.mode)
	return interp.instance.LoadSource(sourceCode)
}

// CallFunction calls a function in the interpreter with given arguments
func (interp *Interpreter) CallFunction(functionCall string) (interface{}, error) {
	return interp.instance.CallFunction(functionCall)
}

// GetVar retrieves a variable value from the interpreter
func (interp *Interpreter) GetVar(varName string) (interface{}, error) {
	return interp.instance.GetVar(varName)
}

// SetVar sets a variable in the interpreter context
func (interp *Interpreter) SetVar(varName string, value interface{}) error {
	return interp.instance.SetVar(varName, value)
}

// GetMode returns the current interpreter mode
func (interp *Interpreter) GetMode() string {
	return interp.mode
}
