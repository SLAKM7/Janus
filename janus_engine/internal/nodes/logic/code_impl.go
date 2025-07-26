package logic

import (
	"fmt"
	"janus-engine/internal/core"
)

// Execute 执行Code节点
func (node *CodeNode) Execute(ctx *core.ExecutionContext) error {
	fmt.Printf("🚀 执行 Code 节点 (解释器模式: %s)\n", node.interpreter.GetMode())

	// 如果脚本尚未加载，尝试加载
	if node.sourceCode == "" && node.scriptPath != "" {
		if err := node.LoadScript(); err != nil {
			ctx.SetOutput("error", fmt.Sprintf("加载脚本失败: %v", err))
			return fmt.Errorf("加载脚本失败: %v", err)
		}
	}

	// 准备执行上下文 - 将输入数据传递给解释器
	for key, value := range ctx.Inputs {
		err := node.interpreter.SetVar(key, value)
		if err != nil {
			fmt.Printf("⚠️ 设置变量 %s 失败: %v\n", key, err)
		}
	}

	// 使用配置的函数名
	functionName := node.functionName
	if functionName == "" {
		functionName = "main" // 默认函数名
	}

	// 构建函数调用
	functionCall := fmt.Sprintf("%s()", functionName)

	// 在解释器中执行函数
	result, err := node.interpreter.CallFunction(functionCall)
	if err != nil {
		ctx.SetOutput("error", fmt.Sprintf("执行函数 %s 失败: %v", functionName, err))
		return fmt.Errorf("执行函数 %s 失败: %v", functionName, err)
	}

	fmt.Printf("✅ Code 执行完成，结果: %v\n", result)

	// 设置输出结果
	ctx.SetOutput("result", result)
	ctx.SetOutput("status", "success")

	// 检查是否有额外的输出变量需要导出（暂时注释掉，后续可通过配置传递）
	// TODO: 实现output_vars配置机制
	/*
		if outputVars, exists := ctx.Parameters["output_vars"]; exists {
			if vars, ok := outputVars.([]string); ok {
				for _, varName := range vars {
					if value, err := node.interpreter.GetVar(varName); err == nil {
						ctx.SetOutput(varName, value)
					}
				}
			}
		}
	*/

	return nil
}
