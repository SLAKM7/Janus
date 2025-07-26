package logic

import (
	"fmt"
	"io/ioutil"
	"os"
	"path/filepath"

	"janus-engine/internal/core"
	"janus-engine/internal/interpreter"
)

// 自动注册Code节点
func init() {
	core.RegisterNode("Code", func() core.INode {
		return NewCodeNode()
	})
}

// CodeNode 实现脚本化Go代码执行节点
// 这是Janus"双态执行"的核心：开发态使用解释器，生产态编译为二进制
type CodeNode struct {
	interpreter  *interpreter.Interpreter
	sourceCode   string
	scriptPath   string
	functionName string // 要调用的函数名
}

// NewCodeNode 创建新的代码逻辑节点
func NewCodeNode() *CodeNode {
	return &CodeNode{
		interpreter: interpreter.NewInterpreter(),
	}
}

// SetScriptPath 设置脚本文件路径
func (node *CodeNode) SetScriptPath(path string) {
	node.scriptPath = path
}

// LoadScript 从文件加载Go脚本
func (node *CodeNode) LoadScript() error {
	if node.scriptPath == "" {
		return fmt.Errorf("脚本路径未设置")
	}

	// 检查文件是否存在
	if _, err := os.Stat(node.scriptPath); os.IsNotExist(err) {
		return fmt.Errorf("脚本文件不存在: %s", node.scriptPath)
	}

	// 读取脚本内容
	content, err := ioutil.ReadFile(node.scriptPath)
	if err != nil {
		return fmt.Errorf("读取脚本文件失败: %w", err)
	}

	node.sourceCode = string(content)

	// 在开发模式下，将源代码加载到解释器中
	err = node.interpreter.LoadSource(node.sourceCode)
	if err != nil {
		return fmt.Errorf("加载脚本到解释器失败: %w", err)
	}

	fmt.Printf("✅ 成功加载脚本: %s\n", filepath.Base(node.scriptPath))
	return nil
}

// Initialize 初始化Code节点
func (node *CodeNode) Initialize(config map[string]any) error {
	// 从配置中获取要调用的函数名
	if funcName, exists := config["function"]; exists {
		if fn, ok := funcName.(string); ok {
			node.functionName = fn
		}
	}
	if node.functionName == "" {
		node.functionName = "main" // 默认函数名
	}

	// 从配置中获取脚本路径
	if scriptPath, exists := config["script_path"]; exists {
		if path, ok := scriptPath.(string); ok {
			node.SetScriptPath(path)
			// 预加载脚本
			return node.LoadScript()
		}
	}

	// 如果没有脚本路径，使用内联代码
	if sourceCode, exists := config["source_code"]; exists {
		if code, ok := sourceCode.(string); ok {
			node.sourceCode = code
			return node.interpreter.LoadSource(code)
		}
	}

	return fmt.Errorf("Code节点需要 script_path 或 source_code 参数")
}

// GetType 返回节点类型
func (node *CodeNode) GetType() string {
	return "Code"
}

// GetDescription 返回节点描述
func (node *CodeNode) GetDescription() string {
	return "执行Go脚本代码的节点，支持开发态解释执行和生产态编译执行"
}
