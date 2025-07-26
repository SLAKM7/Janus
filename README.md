# Janus - 下一代AI工作流开发与执行引擎

Janus是一个创新的工作流开发和执行平台，旨在解决传统工作流工具在开发效率和生产性能之间的矛盾。通过"双态执行"架构，Janus在开发阶段提供极致的灵活性和即时反馈，在生产环境中提供卓越的性能表现。

## 🚀 核心特性

- **双态执行引擎**: 开发模式使用Yaegi解释器提供即时反馈，生产模式编译为高性能二进制文件
- **IDE即平台**: 深度集成VS Code，提供完整的可视化开发体验
- **宿主授权依赖**: 自动化的Go依赖管理，确保安全性和可预测性
- **类型安全**: 严格的JSON模式定义，支持编译时验证和IDE智能提示
- **可扩展架构**: 基于插件的节点系统，支持自定义业务逻辑

## 📁 项目结构

```
janus/
├── .github/workflows/      # CI/CD流水线定义
├── docs/                   # 项目文档
├── janus-engine/           # Go后端执行引擎
│   ├── cmd/janus/         # 主程序入口
│   ├── internal/engine/   # 核心执行逻辑
│   ├── internal/node/     # 内置节点实现
│   └── api/               # HTTP API接口
├── janus-vscode/          # VS Code插件
│   ├── src/extension.ts   # 插件主入口
│   └── src/webview/       # React Flow可视化组件
├── pkg/workflow/          # 共享的工作流数据结构
└── sample-workflow.json   # 示例工作流文件
```

## 🛠️ 快速开始

### 先决条件

- Go 1.21+
- Node.js 16+
- VS Code 1.74+

### 安装和设置

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd janus
   ```

2. **设置Go后端**
   ```bash
   cd janus-engine
   go mod tidy
   ```

3. **设置VS Code插件**
   ```bash
   cd janus-vscode
   npm install
   npm run compile
   ```

### 运行示例

1. **测试Go引擎**
   ```bash
   cd janus-engine
   go run ./cmd/janus/ -workflow ../sample-workflow.json
   ```

2. **安装VS Code插件**
   - 在VS Code中打开`janus-vscode`目录
   - 按F5启动调试会话
   - 这将打开一个新的VS Code窗口，插件已安装并激活

3. **创建新的工作流服务**
   - 在VS Code命令面板中执行：`Janus: New Workflow Service`
   - 选择一个空目录
   - 插件将自动创建完整的项目结构

## 🎯 核心概念

### 工作流定义 (janus-workflow.json)

工作流使用严格的JSON模式定义：

```json
{
  "janusVersion": "1.0.0",
  "name": "我的工作流",
  "description": "工作流描述",
  "nodes": [
    {
      "id": "node-1",
      "type": "HttpRequest",
      "position": { "x": 100, "y": 100 },
      "parameters": {
        "url": "https://api.example.com",
        "method": "GET"
      }
    }
  ],
  "edges": [
    {
      "id": "edge-1",
      "source": "node-1",
      "sourceHandle": "output",
      "target": "node-2",
      "targetHandle": "input"
    }
  ]
}
```

### 双态执行

- **开发模式**: 使用`go run -tags=dev`启动，支持代码热重载和调试
- **生产模式**: 使用`go build`编译，获得最佳性能

### 内置节点类型

- **StartNode**: 工作流开始节点
- **EndNode**: 工作流结束节点
- **HttpRequest**: HTTP请求节点，支持各种HTTP方法
- **CodeLogic**: 自定义代码逻辑节点，支持Go代码执行

## 🔧 VS Code插件命令

| 命令 | 描述 |
|------|------|
| `Janus: New Workflow Service` | 创建新的工作流服务项目 |
| `Janus: Run in Development Mode` | 启动开发模式服务器 |
| `Janus: Build for Production` | 构建生产版本 |
| `Janus: Open Workflow Designer` | 打开可视化工作流设计器 |
| `Janus: Add Dependency` | 添加Go依赖包 |

## 🎨 可视化设计器

Janus提供了一个基于Web的可视化设计器，内嵌在VS Code中：

- **拖拽节点**: 直接在画布上拖拽节点进行布局
- **连接节点**: 通过拖拽句柄连接节点
- **参数配置**: 点击节点配置其参数
- **代码跳转**: 双击CodeLogic节点跳转到对应的Go代码

## 🏗️ 扩展开发

### 添加自定义节点

1. 在`janus-engine/internal/node/`中创建新的节点实现
2. 实现`NodeExecutor`接口
3. 在引擎中注册新节点类型

示例：
```go
type MyCustomNode struct{}

func (n *MyCustomNode) Execute(ctx NodeContext) NodeResult {
    // 节点逻辑实现
    return NodeResult{
        Outputs: map[string]interface{}{
            "result": "处理结果",
        },
    }
}
```

### 添加依赖

使用VS Code命令或手动添加：
```bash
cd janus-engine
go get github.com/your-dependency
yaegi extract github.com/your-dependency  # 用于开发模式
```

## 📖 文档

详细的架构设计和实现方案请参考：
- [项目实现详细流程](doc/Janus项目实现详细流程_.md)

## 🤝 贡献

欢迎提交Issue和Pull Request来帮助改进Janus项目。

## 📄 许可证

本项目采用MIT许可证，详见LICENSE文件。

## 🎯 未来规划

- [ ] 完整的调试器实现
- [ ] 长时工作流的持久化支持
- [ ] 更多内置节点类型
- [ ] 性能监控和分析工具
- [ ] 工作流模板市场

---

**Janus - 让工作流开发既快又好！** 🚀 