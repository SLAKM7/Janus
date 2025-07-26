# 节点定义与工作流 Schema 优化文档

## 1. 目标

本次重构旨在解决当前节点定义和工作流 Schema 中存在的两个核心问题：

1.  **概念冗余**: 节点定义中同时存在 `type` 和 `name` 字段，增加了理解和使用的复杂度。前端UI中的"节点名称"与后端引擎的"节点类型"应该统一。
2.  **定义不友好**: 节点的输入（inputs）和输出（outputs）字段定义过于简单，缺乏对每个字段的详细描述，导致工作流构建者难以理解参数的具体用途。

优化目标是建立一个**单一、清晰、自描述**的节点定义标准。

## 2. 核心变更

### 2.1. 引入 `NodeDefinition`

我们引入了一个新的核心结构 `NodeDefinition`，它作为一个节点的"静态模板"或"类"定义。该结构由 `janus_engine/pkg/workflow/schema.go` 中的 `NodeDefinition` 结构体定义。

工作流（`.json`文件）中实际使用的节点是这个 `NodeDefinition` 的一个"实例"。

### 2.2. 统一节点标识符

- **废弃 `type` 字段**: 节点定义JSON文件中的顶层 `type` 字段已被移除。
- **`name` 作为唯一标识符**: `name` 字段现在是节点的**唯一程序化标识符**。它将被用于：
    - 后端引擎注册和查找节点。
    - 前端UI展示和选择节点。
    - 工作流文件中 `nodes` 数组里每个节点的 `type` 字段，以关联到对应的 `NodeDefinition`。
    
    例如: ` "name": "HttpRequest" `

### 2.3. 增强描述性

为了实现自描述，我们添加了描述字段：

- **节点描述**: `NodeDefinition` 包含一个顶层的 `description` 字段，用于解释该节点的总体功能。
- **参数描述**: `inputs` 和 `outputs` 被定义为参数对象（`Parameter`）的数组。每个参数对象现在都必须包含 `name`, `type`, 和 `description` 三个字段，用以详细说明每个参数的含义和用途。

## 3. 新的节点定义格式

所有位于 `janus_engine/nodes/definitions/` 目录下的节点定义文件都必须遵循以下格式。

### 3.1. `schema.go` 定义

```go
// janus_engine/pkg/workflow/schema.go

// NodeDefinition 代表一个节点的静态定义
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
```

### 3.2. JSON 示例 (`HttpRequest.json`)

```json
{
  "name": "HttpRequest",
  "description": "执行一个HTTP请求",
  "inputs": [
    {
      "name": "url",
      "type": "string",
      "description": "要发送请求的URL"
    },
    {
      "name": "method",
      "type": "string",
      "description": "使用的HTTP方法 (例如 'GET', 'POST')"
    },
    {
      "name": "body",
      "type": "any",
      "description": "请求体, 通常来自前一个节点的输出"
    }
  ],
  "outputs": [
    {
      "name": "status_code",
      "type": "number",
      "description": "HTTP响应的状态码"
    },
    {
      "name": "body",
      "type": "string",
      "description": "HTTP响应体"
    }
  ]
}
```

## 4. 未来展望

当前标准化的 `Parameter` 结构仅包含 `name`, `type`, `description`。在未来的迭代中，我们可以按需扩展 `Parameter` 结构体，重新引入更多验证和UI辅助字段，例如：

- `required` (boolean): 标记参数是否为必填项。
- `defaultValue` (any): 为参数提供一个默认值。
- `options` ([]string): 为类型为 `enum` 的参数提供可选值列表。

任何此类扩展都必须首先在 `pkg/workflow/schema.go` 中进行定义，以确保整个系统的一致性。 