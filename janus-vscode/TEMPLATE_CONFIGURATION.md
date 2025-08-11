# Janus 模板配置指南

本文档描述如何配置 Janus VSCode 扩展的节点模板生成系统。

## 配置文件位置

配置文件应位于工作区根目录的 `.vscode/janus-settings.json` 文件中。

⚠️ **重要提示**: 配置文件必须在**工作区根目录**下，不是扩展目录！

## 基础配置结构

```json
{
  "theme": "nebula",
  "nodeDirectory": "janus_engine/nodes/definitions",
  "executablePath": "./janus.exe",
  "templatePaths": {
    "node": {
      "templatePath": "templates/node.go.tpl",
      "outputPath": "janus_engine/internal/nodes/{{category}}/{{node_name}}.go",
      "generateStrategy": "create"
    },
    "node_impl": {
      "templatePath": "templates/node_impl.go.tpl",
      "outputPath": "janus_engine/internal/nodes/{{category}}/{{node_name}}_impl.go",
      "generateStrategy": "create"
    }
  },
  "historyMaxSize": 50,
  "autoSave": true
}
```

## 配置字段说明

### 基础配置

- **theme**: UI 主题，可选：`nebula`, `daylight`, `cyberpunk`, `glassmorphism`, `liquid-glass`
- **nodeDirectory**: 节点定义文件存储目录，默认 `janus_engine/nodes/definitions`
- **executablePath**: Janus 可执行文件路径
- **historyMaxSize**: 历史记录最大条数
- **autoSave**: 是否自动保存工作流

### 模板配置 (templatePaths)

每个模板配置包含：

- **templatePath**: 模板文件路径，相对于工作区根目录
- **outputPath**: 输出文件路径，支持变量替换
- **generateStrategy**: 生成策略
  - `create`: 文件不存在才创建（推荐）
  - `overwrite`: 总是覆盖现有文件
  - `skip`: 如果文件存在则跳过

### 可用变量

在 `outputPath` 中可以使用以下变量：

- `{{category}}` - 节点分类 (action, logic, decorator)
- `{{node_type}}` - 节点类型名称
- `{{node_name}}` - 节点显示名称
- `{{TypeName}}` - PascalCase 格式的类型名
- `{{NodeName}}` - 节点名称

### 目录结构示例

使用上述配置，创建一个 "SendEmail" action 节点会生成：

```
janus_engine/
├── internal/
│   └── nodes/
│       └── action/
│           ├── SendEmail.go
│           └── SendEmail_impl.go
└── nodes/
    └── definitions/
        └── action/
            └── SendEmail.json
```

### 生成策略

- `create` - 仅创建新文件，如果文件已存在则报错
- `overwrite` - 覆盖已存在的文件
- `skip` - 跳过已存在的文件

## 使用步骤

1. 在**工作区根目录**创建 `.vscode/janus-settings.json`
2. 配置 `templatePaths`（参考上面的示例）
3. 点击设置按钮重新加载配置
4. 创建新节点类型
5. 系统会自动在配置的目录中生成代码文件

## 故障排除

### 问题：显示"未配置模板路径，跳过模板生成"
**解决方法**：
1. 确保 `.vscode/janus-settings.json` 文件在**工作区根目录**，不是扩展目录
2. 检查 JSON 语法是否正确
3. 点击设置按钮重新加载配置

### 问题：模板文件不存在错误
**解决方法**：
1. 检查 `templatePath` 路径是否正确
2. 确保模板文件 (`node.go.tpl`, `node_impl.go.tpl`) 存在
3. 路径可以是相对于工作区的相对路径

### 问题：生成的文件位置不对
**解决方法**：
1. 检查 `outputPath` 配置中是否使用了 `{{category}}` 变量
2. 确保目标目录有写入权限

### 调试方法
1. 打开 VSCode 开发者控制台 (`Ctrl+Shift+I`)
2. 查看 Console 标签中的调试信息
3. 创建节点时会显示详细的模板生成日志