package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"io/ioutil"
	"log"
	"os"
	"path/filepath"

	"janus-engine/internal/core"
	_ "janus-engine/internal/nodes/base"  // 导入基础节点注册
	_ "janus-engine/internal/nodes/logic" // 导入逻辑节点注册
	"janus-engine/pkg/workflow"
)

func main() {
	var workflowFile string
	flag.StringVar(&workflowFile, "workflow", "janus-workflow.json", "工作流文件路径")
	flag.Parse()

	fmt.Println("=== Janus 并行工作流执行引擎 ===")

	// 检查工作流文件是否存在
	if _, err := os.Stat(workflowFile); os.IsNotExist(err) {
		log.Fatalf("工作流文件不存在: %s", workflowFile)
	}

	// 获取绝对路径
	absPath, err := filepath.Abs(workflowFile)
	if err != nil {
		log.Fatalf("获取文件绝对路径失败: %v", err)
	}

	fmt.Printf("加载工作流文件: %s\n", absPath)

	// 从文件加载工作流配置
	config, err := loadWorkflowFromFile(absPath)
	if err != nil {
		log.Fatalf("加载工作流失败: %v", err)
	}

	fmt.Printf("工作流加载成功: %s (版本: %s)\n", config.Name, config.JanusVersion)
	fmt.Printf("包含 %d 个节点和 %d 条边\n", len(config.Nodes), len(config.Edges))

	// 创建并行执行工作流实例
	wf, err := core.NewWorkflow(*config)
	if err != nil {
		log.Fatalf("创建工作流实例失败: %v", err)
	}

	// 打印执行计划
	fmt.Println("\n--- 执行计划 ---")
	wf.PrintExecutionPlan()

	// 执行工作流
	fmt.Println("\n--- 开始执行 ---")
	if err := wf.Execute(); err != nil {
		log.Fatalf("工作流执行失败: %v", err)
	}

	// 输出执行结果
	fmt.Println("\n--- 执行结果 ---")
	outputs := wf.GetAllOutputs()
	for nodeID, nodeOutputs := range outputs {
		fmt.Printf("节点 %s 输出:\n", nodeID)
		for key, value := range nodeOutputs {
			fmt.Printf("  %s: %v\n", key, value)
		}
	}

	fmt.Println("\n=== 工作流执行完成 ===")
}

// loadWorkflowFromFile 从文件加载工作流配置
func loadWorkflowFromFile(filePath string) (*workflow.Workflow, error) {
	data, err := ioutil.ReadFile(filePath)
	if err != nil {
		return nil, fmt.Errorf("读取工作流文件失败: %w", err)
	}

	var config workflow.Workflow
	if err := json.Unmarshal(data, &config); err != nil {
		return nil, fmt.Errorf("解析工作流JSON失败: %w", err)
	}

	return &config, nil
}
