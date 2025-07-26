package core

import (
	"fmt"
	"janus-engine/pkg/workflow"
	"sync"
)

// Workflow represents a complete workflow with its nodes and execution capabilities
type Workflow struct {
	// Config contains the workflow definition from JSON
	Config workflow.Workflow

	// Nodes is a map of node ID to Node instance for quick lookup
	Nodes map[string]*Node

	// ExecutionOrder stores the execution layers for level-order traversal
	ExecutionOrder [][]*Node

	// GlobalData stores outputs from all executed nodes
	GlobalData map[string]map[string]any
}

// NewWorkflow creates a new Workflow instance from the configuration
func NewWorkflow(config workflow.Workflow) (*Workflow, error) {
	wf := &Workflow{
		Config:     config,
		Nodes:      make(map[string]*Node),
		GlobalData: make(map[string]map[string]any),
	}

	// Create nodes from configuration
	for _, nodeConfig := range config.Nodes {
		node := NewWorkflowNode(nodeConfig)
		wf.Nodes[node.ID] = node
	}

	// Build dependency relationships from edges
	if err := wf.buildDependencies(config.Edges); err != nil {
		return nil, fmt.Errorf("failed to build dependencies: %w", err)
	}

	// Initialize node executors
	if err := wf.initializeExecutors(); err != nil {
		return nil, fmt.Errorf("failed to initialize executors: %w", err)
	}

	// Build execution order (layer by layer for level-order traversal)
	if err := wf.buildExecutionOrder(); err != nil {
		return nil, fmt.Errorf("failed to build execution order: %w", err)
	}

	return wf, nil
}

// buildDependencies builds the dependency graph from the edges
func (wf *Workflow) buildDependencies(edges []workflow.Edge) error {
	for _, edge := range edges {
		sourceNode := wf.Nodes[edge.Source]
		targetNode := wf.Nodes[edge.Target]

		if sourceNode == nil {
			return fmt.Errorf("source node %s not found", edge.Source)
		}
		if targetNode == nil {
			return fmt.Errorf("target node %s not found", edge.Target)
		}

		// Add dependency relationship
		targetNode.AddDependency(edge.Source)
		sourceNode.AddDependent(edge.Target)
	}

	return nil
}

// initializeExecutors creates and initializes the executor for each node
func (wf *Workflow) initializeExecutors() error {
	for _, node := range wf.Nodes {
		// Create executor using the registry
		executor, err := NewNode(node.Type)
		if err != nil {
			return fmt.Errorf("failed to create executor for node %s: %w", node.ID, err)
		}

		// Initialize the executor with node parameters
		if err := executor.Initialize(node.Config.Parameters); err != nil {
			return fmt.Errorf("failed to initialize executor for node %s: %w", node.ID, err)
		}

		node.Executor = executor
	}

	return nil
}

// buildExecutionOrder builds the execution layers using topological sorting
func (wf *Workflow) buildExecutionOrder() error {
	// Create a working copy of in-degrees
	inDegreeMap := make(map[string]int)
	for _, node := range wf.Nodes {
		inDegreeMap[node.ID] = node.GetInDegree()
	}

	var executionOrder [][]*Node
	remainingNodes := len(wf.Nodes)

	for remainingNodes > 0 {
		// Find nodes with in-degree 0 (can be executed in this layer)
		var currentLayer []*Node
		for _, node := range wf.Nodes {
			if inDegreeMap[node.ID] == 0 && !node.IsExecuted() {
				currentLayer = append(currentLayer, node)
			}
		}

		if len(currentLayer) == 0 {
			return fmt.Errorf("circular dependency detected in workflow")
		}

		executionOrder = append(executionOrder, currentLayer)

		// Update in-degrees for dependent nodes
		for _, node := range currentLayer {
			inDegreeMap[node.ID] = -1 // Mark as processed
			for _, dependentID := range node.Dependents {
				if inDegreeMap[dependentID] > 0 {
					inDegreeMap[dependentID]--
				}
			}
			remainingNodes--
		}
	}

	wf.ExecutionOrder = executionOrder
	return nil
}

// Execute executes the workflow using level-order traversal with parallel execution
func (wf *Workflow) Execute() error {
	// Reset workflow state
	wf.resetWorkflow()

	fmt.Printf("开始执行工作流: %s\n", wf.Config.Name)
	fmt.Printf("执行顺序包含 %d 层\n", len(wf.ExecutionOrder))

	// Execute each layer in order
	for layerIndex, layer := range wf.ExecutionOrder {
		fmt.Printf("执行第 %d 层，包含 %d 个节点\n", layerIndex+1, len(layer))

		// Prepare inputs for this layer based on previous layers' outputs
		layerInputs := wf.prepareLayerInputs(layer)

		// Execute the layer with prepared inputs
		layerOutputs, err := wf.executeLayer(layer, layerInputs)
		if err != nil {
			return fmt.Errorf("执行第 %d 层失败: %w", layerIndex+1, err)
		}

		// Store layer outputs in global data for next layer
		wf.storeLayerOutputs(layerOutputs)

		fmt.Printf("第 %d 层执行完成\n", layerIndex+1)
	}

	fmt.Printf("工作流 %s 执行完成\n", wf.Config.Name)
	return nil
}

// prepareLayerInputs prepares input data for a layer based on dependencies
func (wf *Workflow) prepareLayerInputs(layer []*Node) map[string]map[string]any {
	layerInputs := make(map[string]map[string]any)

	for _, node := range layer {
		inputs := make(map[string]any)

		// Collect inputs from all dependency nodes
		for _, depID := range node.Dependencies {
			if depOutputs, exists := wf.GlobalData[depID]; exists {
				// Merge outputs from dependency nodes
				for key, value := range depOutputs {
					inputs[key] = value
				}
			}
		}

		layerInputs[node.ID] = inputs
	}

	return layerInputs
}

// executeLayer executes all nodes in a layer in parallel with prepared inputs
func (wf *Workflow) executeLayer(layer []*Node, layerInputs map[string]map[string]any) (map[string]map[string]any, error) {
	// Use WaitGroup to wait for all nodes in the layer to complete
	var wg sync.WaitGroup
	errChan := make(chan error, len(layer))

	// Channel to collect outputs from all nodes in this layer
	outputsChan := make(chan struct {
		nodeID  string
		outputs map[string]any
	}, len(layer))

	// Execute all nodes in the layer concurrently
	for _, node := range layer {
		wg.Add(1)
		go func(n *Node) {
			defer wg.Done()

			fmt.Printf("开始执行节点: %s (类型: %s)\n", n.ID, n.Type)

			// Create execution context for this node with prepared inputs
			inputs := layerInputs[n.ID]
			if inputs == nil {
				inputs = make(map[string]any)
			}

			ctx := &ExecutionContext{
				NodeID:  n.ID,
				Inputs:  inputs,
				Outputs: make(map[string]any),
				Global:  &wf.GlobalData,
			}

			// Execute the node
			if err := n.Execute(ctx); err != nil {
				errChan <- fmt.Errorf("节点 %s 执行失败: %w", n.ID, err)
				return
			}

			// Send outputs to collection channel
			outputsChan <- struct {
				nodeID  string
				outputs map[string]any
			}{nodeID: n.ID, outputs: ctx.Outputs}

			fmt.Printf("节点 %s 执行完成\n", n.ID)
		}(node)
	}

	// Wait for all nodes to complete
	wg.Wait()
	close(errChan)
	close(outputsChan)

	// Check for any errors
	if len(errChan) > 0 {
		return nil, <-errChan
	}

	// Collect all outputs from the layer
	layerOutputs := make(map[string]map[string]any)
	for output := range outputsChan {
		if output.outputs != nil && len(output.outputs) > 0 {
			layerOutputs[output.nodeID] = output.outputs
		}
	}

	return layerOutputs, nil
}

// storeLayerOutputs stores the outputs from a layer into global data
func (wf *Workflow) storeLayerOutputs(layerOutputs map[string]map[string]any) {
	for nodeID, outputs := range layerOutputs {
		wf.GlobalData[nodeID] = outputs
	}
}

// resetWorkflow resets the workflow to initial state for execution
func (wf *Workflow) resetWorkflow() {
	// Clear global data
	wf.GlobalData = make(map[string]map[string]any)

	// Reset all nodes
	for _, node := range wf.Nodes {
		node.Reset()
	}
}

// GetNodeOutputs returns the outputs of a specific node
func (wf *Workflow) GetNodeOutputs(nodeID string) (map[string]any, bool) {
	outputs, exists := wf.GlobalData[nodeID]
	return outputs, exists
}

// GetAllOutputs returns all node outputs
func (wf *Workflow) GetAllOutputs() map[string]map[string]any {
	// Return a copy to prevent external modification
	result := make(map[string]map[string]any)
	for nodeID, outputs := range wf.GlobalData {
		result[nodeID] = make(map[string]any)
		for key, value := range outputs {
			result[nodeID][key] = value
		}
	}

	return result
}

// PrintExecutionPlan prints the execution plan for debugging
func (wf *Workflow) PrintExecutionPlan() {
	fmt.Printf("工作流执行计划 - %s:\n", wf.Config.Name)
	for i, layer := range wf.ExecutionOrder {
		fmt.Printf("第 %d 层:\n", i+1)
		for _, node := range layer {
			fmt.Printf("  - 节点 %s (类型: %s)\n", node.ID, node.Type)
			if len(node.Dependencies) > 0 {
				fmt.Printf("    依赖: %v\n", node.Dependencies)
			}
		}
	}
}
