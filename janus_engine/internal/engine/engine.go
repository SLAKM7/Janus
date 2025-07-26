package engine

import (
	"encoding/json"
	"fmt"
	"io/ioutil"

	"janus-engine/internal/core"
	_ "janus-engine/internal/nodes/base" // 导入节点注册
	"janus-engine/pkg/workflow"
)

// Engine 是 Janus 工作流执行引擎的包装器
// 新版本中主要提供工具函数，实际执行逻辑在 core.Workflow 中
type Engine struct{}

// NewEngine 创建新的引擎实例
func NewEngine() *Engine {
	return &Engine{}
}

// LoadWorkflowFromFile 从文件加载工作流定义
func (e *Engine) LoadWorkflowFromFile(filePath string) (*workflow.Workflow, error) {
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

// CreateWorkflow 创建可执行的工作流实例
func (e *Engine) CreateWorkflow(config workflow.Workflow) (*core.Workflow, error) {
	wf, err := core.NewWorkflow(config)
	if err != nil {
		return nil, fmt.Errorf("创建工作流实例失败: %w", err)
	}
	return wf, nil
}

// LoadAndCreateWorkflow 从文件加载并创建可执行的工作流实例
func (e *Engine) LoadAndCreateWorkflow(filePath string) (*core.Workflow, error) {
	config, err := e.LoadWorkflowFromFile(filePath)
	if err != nil {
		return nil, err
	}

	wf, err := e.CreateWorkflow(*config)
	if err != nil {
		return nil, err
	}

	return wf, nil
}

// ExecuteWorkflowFromFile 从文件加载并执行工作流（便捷方法）
func (e *Engine) ExecuteWorkflowFromFile(filePath string) error {
	wf, err := e.LoadAndCreateWorkflow(filePath)
	if err != nil {
		return err
	}

	fmt.Printf("执行工作流: %s\n", wf.Config.Name)
	wf.PrintExecutionPlan()

	if err := wf.Execute(); err != nil {
		return fmt.Errorf("工作流执行失败: %w", err)
	}

	fmt.Println("工作流执行完成")
	return nil
}

// ValidateWorkflow 验证工作流配置的有效性
func (e *Engine) ValidateWorkflow(config workflow.Workflow) error {
	// 基本验证
	if config.Name == "" {
		return fmt.Errorf("工作流名称不能为空")
	}
	if config.JanusVersion == "" {
		return fmt.Errorf("Janus版本不能为空")
	}
	if len(config.Nodes) == 0 {
		return fmt.Errorf("工作流必须包含至少一个节点")
	}

	// 验证节点ID唯一性
	nodeIDs := make(map[string]bool)
	for _, node := range config.Nodes {
		if node.ID == "" {
			return fmt.Errorf("节点ID不能为空")
		}
		if nodeIDs[node.ID] {
			return fmt.Errorf("节点ID重复: %s", node.ID)
		}
		nodeIDs[node.ID] = true
	}

	// 验证边的有效性
	for _, edge := range config.Edges {
		if !nodeIDs[edge.Source] {
			return fmt.Errorf("边引用了不存在的源节点: %s", edge.Source)
		}
		if !nodeIDs[edge.Target] {
			return fmt.Errorf("边引用了不存在的目标节点: %s", edge.Target)
		}
	}

	return nil
}
