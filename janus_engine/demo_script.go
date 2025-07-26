package main

import (
	"fmt"
	"strconv"
	"strings"
	"time"
)

// demoMain 是默认的入口函数 (避免Go的main函数限制)
func demoMain() string {
	fmt.Println("🚀 Janus脚本化Go Demo 启动!")

	// 演示基本的数据处理
	result := processData("Hello, Janus!")

	fmt.Printf("✅ 处理结果: %s\n", result)
	return result
}

// processData 演示数据处理功能
func processData(input string) string {
	// 转换为大写
	upper := strings.ToUpper(input)

	// 添加时间戳
	timestamp := time.Now().Format("2006-01-02 15:04:05")

	// 组合结果
	result := fmt.Sprintf("%s [处理时间: %s]", upper, timestamp)

	return result
}

// calculateSum 演示数学计算
func calculateSum(a, b int) int {
	fmt.Printf("🧮 计算 %d + %d\n", a, b)
	result := a + b
	fmt.Printf("✅ 计算结果: %d\n", result)
	return result
}

// processUserData 演示复杂的业务逻辑
func processUserData() map[string]interface{} {
	fmt.Println("📊 处理用户数据...")

	// 模拟从某个数据源获取数据
	userData := map[string]interface{}{
		"user_id":     12345,
		"username":    "janus_user",
		"email":       "user@janus.dev",
		"created_at":  time.Now().Format(time.RFC3339),
		"is_active":   true,
		"login_count": 42,
	}

	// 数据验证和处理
	if loginCount, ok := userData["login_count"].(int); ok {
		if loginCount > 10 {
			userData["user_level"] = "active"
		} else {
			userData["user_level"] = "new"
		}
	}

	fmt.Printf("✅ 用户数据处理完成: %+v\n", userData)
	return userData
}

// transformText 演示文本转换功能
func transformText(text string) string {
	fmt.Printf("📝 转换文本: %s\n", text)

	// 多种转换操作
	result := strings.ReplaceAll(text, " ", "_")
	result = strings.ToLower(result)
	result = fmt.Sprintf("transformed_%s_%d", result, len(text))

	fmt.Printf("✅ 转换结果: %s\n", result)
	return result
}

// apiSimulation 演示API调用模拟
func apiSimulation() map[string]interface{} {
	fmt.Println("🌐 模拟API调用...")

	// 模拟API响应
	response := map[string]interface{}{
		"status":  "success",
		"message": "API调用成功",
		"data": map[string]interface{}{
			"id":        "api_001",
			"timestamp": time.Now().Unix(),
			"server":    "janus-demo-server",
			"version":   "1.0.0",
		},
		"meta": map[string]interface{}{
			"request_id": "req_" + strconv.FormatInt(time.Now().UnixNano(), 36),
			"latency_ms": 42,
			"cached":     false,
		},
	}

	fmt.Printf("✅ API响应: %+v\n", response)
	return response
}

// 空的main函数以满足Go编译器要求
func main() {
	// 这个main函数在Janus解释器中不会被调用
	// 实际的入口点是通过CodeLogic节点配置指定的函数
}
