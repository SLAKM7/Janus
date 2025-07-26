# Janus 模板开发指南

## 概述

Janus 支持用户自定义模板来生成各种语言的节点代码。模板系统基于 Go 的 `text/template` 包，支持强大的模板语法。

## 模板变量

以下是在模板中可以使用的变量：

| 变量名 | 类型 | 描述 | 示例值 |
|--------|------|------|--------|
| `.NodeName` | string | 节点名称 | `"HttpRequest"` |
| `.NodeType` | string | 节点类型 | `"HttpRequest"` |
| `.Description` | string | 节点描述 | `"发送HTTP请求"` |
| `.PackageName` | string | 包名 | `"nodes"` |
| `.StructName` | string | 结构体名称 | `"HttpRequestNode"` |
| `.FileName` | string | 文件名（不含扩展名） | `"http_request"` |
| `.Inputs` | []Parameter | 输入参数列表 | 见参数结构 |
| `.Outputs` | []Parameter | 输出参数列表 | 见参数结构 |
| `.Parameters` | map[string]any | 节点配置参数 | `{"url": "https://api.example.com"}` |
| `.CreatedAt` | time.Time | 创建时间 | `2024-01-01T00:00:00Z` |
| `.Version` | string | Janus版本 | `"1.0.0"` |

### Parameter 结构

| 字段名 | 类型 | 描述 | 示例值 |
|--------|------|------|--------|
| `.Name` | string | 参数名称 | `"url"` |
| `.Type` | string | 参数类型 | `"string"` |
| `.Description` | string | 参数描述 | `"请求URL"` |
| `.Required` | bool | 是否必需 | `true` |
| `.DefaultValue` | any | 默认值 | `"https://example.com"` |

## 模板函数

Janus 提供了一系列有用的模板函数：

| 函数名 | 参数 | 返回值 | 描述 | 示例 |
|--------|------|--------|------|------|
| `toSnakeCase` | string | string | 转换为蛇形命名 | `{{.NodeName \| toSnakeCase}}` → `"http_request"` |
| `toCamelCase` | string | string | 转换为驼峰命名 | `{{.NodeName \| toCamelCase}}` → `"httpRequest"` |
| `toPascalCase` | string | string | 转换为帕斯卡命名 | `{{.NodeName \| toPascalCase}}` → `"HttpRequest"` |
| `toKebabCase` | string | string | 转换为连字符命名 | `{{.NodeName \| toKebabCase}}` → `"http-request"` |
| `toUpperCase` | string | string | 转换为大写 | `{{.NodeName \| toUpperCase}}` → `"HTTPREQUEST"` |
| `toLowerCase` | string | string | 转换为小写 | `{{.NodeName \| toLowerCase}}` → `"httprequest"` |
| `hasInput` | string | bool | 检查是否有指定输入 | `{{if hasInput "url"}}...{{end}}` |
| `hasOutput` | string | bool | 检查是否有指定输出 | `{{if hasOutput "response"}}...{{end}}` |
| `getInput` | string | Parameter | 获取指定输入参数 | `{{getInput "url"}}` |
| `getOutput` | string | Parameter | 获取指定输出参数 | `{{getOutput "response"}}` |
| `formatDate` | time.Time, string | string | 格式化日期 | `{{.CreatedAt \| formatDate "2006-01-02"}}` |
| `quote` | string | string | 添加引号 | `{{.NodeName \| quote}}` → `"HttpRequest"` |
| `contains` | string, string | bool | 检查字符串包含 | `{{if contains .NodeType "Http"}}...{{end}}` |
| `join` | []string, string | string | 连接字符串数组 | `{{join .Tags ", "}}` |
| `split` | string, string | []string | 分割字符串 | `{{split .NodeName "_"}}` |

## 模板示例

### Go 语言节点模板 (node.go.tpl)

```go
package {{.PackageName}}

import (
    "context"
    "fmt"
    "time"
)

// {{.StructName}} {{.Description}}
type {{.StructName}} struct {
    {{range .Inputs}}{{.Name \| toPascalCase}} {{.Type}} `json:"{{.Name}}"` // {{.Description}}
    {{end}}
}

// Execute 执行节点逻辑
func (n *{{.StructName}}) Execute(ctx context.Context, inputs map[string]interface{}) (map[string]interface{}, error) {
    // 生成时间: {{.CreatedAt \| formatDate "2006-01-02 15:04:05"}}
    // Janus版本: {{.Version}}
    
    {{range .Inputs}}// 处理输入: {{.Name}} ({{.Type}})
    {{if .Required}}if inputs["{{.Name}}"] == nil {
        return nil, fmt.Errorf("required input '{{.Name}}' is missing")
    }{{end}}
    {{end}}
    
    outputs := make(map[string]interface{})
    
    // TODO: 实现节点逻辑
    {{range .Outputs}}outputs["{{.Name}}"] = nil // {{.Description}}
    {{end}}
    
    return outputs, nil
}

// GetNodeInfo 返回节点信息
func (n *{{.StructName}}) GetNodeInfo() NodeInfo {
    return NodeInfo{
        Name:        "{{.NodeName}}",
        Type:        "{{.NodeType}}",
        Description: "{{.Description}}",
        Version:     "{{.Version}}",
        Inputs: []ParameterInfo{
            {{range .Inputs}}{
                Name:         "{{.Name}}",
                Type:         "{{.Type}}",
                Description:  "{{.Description}}",
                Required:     {{.Required}},
                DefaultValue: {{if .DefaultValue}}{{.DefaultValue \| quote}}{{else}}nil{{end}},
            },
            {{end}}
        },
        Outputs: []ParameterInfo{
            {{range .Outputs}}{
                Name:        "{{.Name}}",
                Type:        "{{.Type}}",
                Description: "{{.Description}}",
            },
            {{end}}
        },
    }
}
```

### TypeScript 节点模板 (node.ts.tpl)

```typescript
import { Node, NodeExecuteOptions, NodeOutput } from './types';

/**
 * {{.Description}}
 * 
 * 生成时间: {{.CreatedAt | formatDate "2006-01-02 15:04:05"}}
 * Janus版本: {{.Version}}
 */
export class {{.StructName}} implements Node {
    name = '{{.NodeName}}';
    type = '{{.NodeType}}';
    description = '{{.Description}}';

    {{range .Inputs}}// {{.Description}}
    {{.Name}}: {{.Type}}{{if not .Required}}?{{end}};
    {{end}}

    async execute(options: NodeExecuteOptions): Promise<NodeOutput> {
        {{range .Inputs}}{{if .Required}}if (!this.{{.Name}}) {
            throw new Error('Required input {{.Name}} is missing');
        }{{end}}
        {{end}}

        // TODO: 实现节点逻辑
        
        return {
            {{range .Outputs}}{{.Name}}: undefined, // {{.Description}}
            {{end}}
        };
    }

    getInputSchema() {
        return {
            {{range .Inputs}}{{.Name}}: {
                type: '{{.Type}}',
                description: '{{.Description}}',
                required: {{.Required}},
                {{if .DefaultValue}}defaultValue: {{.DefaultValue | quote}},{{end}}
            },
            {{end}}
        };
    }

    getOutputSchema() {
        return {
            {{range .Outputs}}{{.Name}}: {
                type: '{{.Type}}',
                description: '{{.Description}}',
            },
            {{end}}
        };
    }
}
```

### Python 节点模板 (node.py.tpl)

```python
"""
{{.Description}}

生成时间: {{.CreatedAt | formatDate "2006-01-02 15:04:05"}}
Janus版本: {{.Version}}
"""

from typing import Dict, Any, Optional
from abc import ABC, abstractmethod


class {{.StructName}}(ABC):
    """{{.Description}}"""
    
    name = "{{.NodeName}}"
    node_type = "{{.NodeType}}"
    description = "{{.Description}}"
    
    def __init__(self):
        {{range .Inputs}}self.{{.Name | toSnakeCase}}: {{.Type}} = {{if .DefaultValue}}{{.DefaultValue | quote}}{{else}}None{{end}}  # {{.Description}}
        {{end}}
    
    def execute(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """执行节点逻辑"""
        {{range .Inputs}}{{if .Required}}if "{{.Name}}" not in inputs:
            raise ValueError(f"Required input '{{.Name}}' is missing")
        {{end}}{{end}}
        
        # TODO: 实现节点逻辑
        
        outputs = {
            {{range .Outputs}}"{{.Name}}": None,  # {{.Description}}
            {{end}}
        }
        
        return outputs
    
    def get_input_schema(self) -> Dict[str, Any]:
        """获取输入参数schema"""
        return {
            {{range .Inputs}}"{{.Name}}": {
                "type": "{{.Type}}",
                "description": "{{.Description}}",
                "required": {{.Required}},
                {{if .DefaultValue}}"default_value": {{.DefaultValue | quote}},{{end}}
            },
            {{end}}
        }
    
    def get_output_schema(self) -> Dict[str, Any]:
        """获取输出参数schema"""
        return {
            {{range .Outputs}}"{{.Name}}": {
                "type": "{{.Type}}",
                "description": "{{.Description}}",
            },
            {{end}}
        }
```

## 条件逻辑示例

```go
{{if eq .NodeType "HttpRequest"}}
// HTTP请求相关的特殊处理
import "net/http"
{{else if eq .NodeType "DatabaseQuery"}}
// 数据库查询相关的特殊处理
import "database/sql"
{{else}}
// 通用处理
{{end}}

{{if hasInput "url"}}
// 如果有URL输入参数
url := inputs["url"].(string)
{{end}}

{{if gt (len .Inputs) 5}}
// 如果输入参数超过5个，使用不同的处理方式
{{end}}
```

## 配置示例

在设置界面中，你可以这样配置模板：

1. **模板名称**: `node`
2. **模板路径**: `./templates/node.go.tpl`
3. **文件扩展名**: `.go`

生成的文件将保存到 `goStructDirectory` 设置指定的目录中。

## 最佳实践

1. **命名规范**: 使用提供的命名转换函数保持一致的命名风格
2. **错误处理**: 对必需的输入参数进行验证
3. **文档注释**: 为生成的代码添加完整的注释
4. **版本信息**: 在生成的代码中包含版本和时间信息
5. **类型安全**: 确保生成的代码符合目标语言的类型系统

## 调试模板

如果模板执行出错，Janus 会在控制台显示详细的错误信息。常见问题：

- 变量名拼写错误
- 管道函数使用错误
- 语法错误
- 类型不匹配

## 自定义函数

如果需要添加自定义模板函数，请修改 VS Code 扩展中的模板引擎配置。