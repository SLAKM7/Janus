package workflow

// NodeDefinition 代表一个节点的静态定义
// 这部分通常从一个JSON定义文件中加载
type NodeDefinition struct {
	Name        string      `json:"name" validate:"required"`
	Description string      `json:"description" validate:"required"`
	Inputs      []Parameter `json:"inputs" validate:"required"`
	Outputs     []Parameter `json:"outputs" validate:"required"`
}

// Parameter 定义了节点的一个输入或输出参数
type Parameter struct {
	Name        string `json:"name" validate:"required"`
	Type        string `json:"type" validate:"required"`
	Description string `json:"description" validate:"required"`
}

// Workflow 代表一个完整的Janus工作流定义
type Workflow struct {
	JanusVersion string `json:"janusVersion" validate:"required"`
	Name         string `json:"name" validate:"required"`
	Description  string `json:"description,omitempty"`
	Nodes        []Node `json:"nodes" validate:"required"`
	Edges        []Edge `json:"edges" validate:"required"`
}

// Node 代表工作流中的一个节点实例
type Node struct {
	ID         string                 `json:"id" validate:"required"`
	Type       string                 `json:"type" validate:"required"` // 这对应于 NodeDefinition.Name
	Position   Position               `json:"position" validate:"required"`
	Parameters map[string]interface{} `json:"parameters" validate:"required"`
}

// Edge 代表节点之间的连接
type Edge struct {
	ID           string `json:"id" validate:"required"`
	Source       string `json:"source" validate:"required"`
	SourceHandle string `json:"sourceHandle" validate:"required"`
	Target       string `json:"target" validate:"required"`
	TargetHandle string `json:"targetHandle" validate:"required"`
}

// Position 代表节点在画布上的位置
type Position struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
}
