# Webview UI 工程化目录结构

本项目是 Janus 工作流设计器的前端界面，基于 React 和 TypeScript 构建。为了保证代码的可维护性、可读性和可扩展性，我们遵循标准的前端工程化目录结构。

## 目录结构概览

```
webview-ui/
├── public/
│   └── index.html         # 公共 HTML 模板
├── src/
│   ├── components/        # 可复用的 UI 组件
│   │   └── App/
│   │       ├── App.tsx
│   │       └── App.css
│   ├── hooks/             # 自定义 React Hooks
│   ├── lib/               # 存放核心库、工具函数等
│   │   ├── icons.tsx      # 图标库
│   │   └── vscode.ts      # VS Code API 封装
│   ├── types/             # TypeScript 类型定义
│   │   └── index.ts
│   └── index.tsx          # React 应用入口文件
├── README.md              # 就是本文件
├── package.json
├── tsconfig.json
└── webpack.config.js
```

## 各目录/文件职责说明

### `public/`

存放静态资源，例如 `index.html` 模板。这些文件不会被 Webpack 处理，而是会被直接复制到构建输出目录中。

### `src/`

存放我们所有的源代码。

- **`src/index.tsx`**: React 应用的入口文件。它负责将根组件（通常是 `App`）渲染到 `public/index.html` 的 DOM 节点中。

- **`src/components/`**: 存放所有的 React 组件。推荐每个组件（及其关联的 CSS、测试文件等）都放在一个独立的子目录中。
  - `App/`: 工作流设计器的主应用组件。

- **`src/hooks/`**: 存放所有自定义的 React Hooks。通过将复杂的状态逻辑或副作用从组件中抽离出来，Hooks 可以让我们在不同组件间复用这些逻辑。

- **`src/lib/`**: 存放与第三方库的交互、工具函数或不属于任何特定组件的核心逻辑。
  - `vscode.ts`: 封装了与 VS Code 扩展宿主通信的 `acquireVsCodeApi`，提供了一个简洁、安全的接口。
  - `icons.tsx`: 提供了在工作流节点中使用的 SVG 图标。

- **`src/types/`**: 存放项目共享的 TypeScript 类型定义。将类型集中管理可以方便复用和维护。
  - `index.ts`: 定义了如 `Node`, `Edge`, `Workflow` 等核心数据结构的接口。

### 根目录文件

- **`webpack.config.js`**: Webpack 的配置文件，定义了如何编译、打包和优化我们的代码。
- **`tsconfig.json`**: TypeScript 的配置文件，指定了编译器的选项。
- **`package.json`**: 项目的元数据和依赖管理文件。

---

遵循此结构可以帮助新成员快速理解项目代码，并使团队能够高效地协作开发。 