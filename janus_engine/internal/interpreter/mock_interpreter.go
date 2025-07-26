package interpreter

import (
	"fmt"
	"regexp"
	"strconv"
	"strings"
)

// MockInterpreter 是一个简化的解释器实现，用于演示
// 在实际环境中，这将被真实的Yaegi解释器替代
type MockInterpreter struct {
	variables map[string]interface{}
	functions map[string]string // 存储函数定义
}

// NewMockInterpreter 创建模拟解释器实例
func NewMockInterpreter() *MockInterpreter {
	return &MockInterpreter{
		variables: make(map[string]interface{}),
		functions: make(map[string]string),
	}
}

// LoadSource 加载Go源代码（模拟实现）
func (m *MockInterpreter) LoadSource(sourceCode string) error {
	fmt.Printf("🔧 Mock Interpreter: 加载源代码\n")
	fmt.Printf("源代码:\n%s\n", sourceCode)

	// 解析函数定义（简单的正则匹配）
	funcRegex := regexp.MustCompile(`func\s+(\w+)\s*\([^)]*\)\s*[^{]*\{([^}]*)\}`)
	matches := funcRegex.FindAllStringSubmatch(sourceCode, -1)

	for _, match := range matches {
		if len(match) >= 3 {
			funcName := match[1]
			funcBody := strings.TrimSpace(match[2])
			m.functions[funcName] = funcBody
			fmt.Printf("📝 注册函数: %s\n", funcName)
		}
	}

	return nil
}

// CallFunction 调用解释器中的函数（模拟实现）
func (m *MockInterpreter) CallFunction(functionCall string) (interface{}, error) {
	fmt.Printf("🚀 Mock Interpreter: 调用函数 %s\n", functionCall)

	// 简单解析函数调用
	callRegex := regexp.MustCompile(`(\w+)\s*\(([^)]*)\)`)
	match := callRegex.FindStringSubmatch(functionCall)

	if len(match) < 2 {
		return nil, fmt.Errorf("无效的函数调用格式: %s", functionCall)
	}

	funcName := match[1]
	args := strings.TrimSpace(match[2])

	// 检查函数是否存在
	funcBody, exists := m.functions[funcName]
	if !exists {
		return nil, fmt.Errorf("函数 %s 未定义", funcName)
	}

	fmt.Printf("执行函数 %s，参数: %s\n", funcName, args)
	fmt.Printf("函数体: %s\n", funcBody)

	// 模拟执行 - 这里可以根据函数体内容返回不同结果
	return m.mockExecuteFunction(funcName, funcBody, args)
}

// mockExecuteFunction 模拟执行函数
func (m *MockInterpreter) mockExecuteFunction(funcName, funcBody, args string) (interface{}, error) {
	// 根据函数体的关键词返回模拟结果
	switch {
	case strings.Contains(funcBody, "fmt.Println"):
		fmt.Printf("💬 执行 fmt.Println\n")
		return "Hello from " + funcName, nil

	case strings.Contains(funcBody, "return"):
		// 尝试提取return值
		returnRegex := regexp.MustCompile(`return\s+([^,\n]+)`)
		match := returnRegex.FindStringSubmatch(funcBody)
		if len(match) >= 2 {
			returnValue := strings.TrimSpace(match[1])

			// 简单类型推断
			if strings.HasPrefix(returnValue, `"`) && strings.HasSuffix(returnValue, `"`) {
				return strings.Trim(returnValue, `"`), nil
			}
			if num, err := strconv.Atoi(returnValue); err == nil {
				return num, nil
			}
			if returnValue == "true" || returnValue == "false" {
				return returnValue == "true", nil
			}

			return returnValue, nil
		}
		return "mock_return_value", nil

	default:
		return fmt.Sprintf("executed_%s", funcName), nil
	}
}

// GetVar 获取变量值
func (m *MockInterpreter) GetVar(varName string) (interface{}, error) {
	if value, exists := m.variables[varName]; exists {
		return value, nil
	}
	return nil, fmt.Errorf("变量 %s 未定义", varName)
}

// SetVar 设置变量值
func (m *MockInterpreter) SetVar(varName string, value interface{}) error {
	m.variables[varName] = value
	fmt.Printf("🔧 设置变量 %s = %v\n", varName, value)
	return nil
}
