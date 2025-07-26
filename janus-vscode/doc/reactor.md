代码逻辑混乱需要重构
1、首先针对画布部分，我们需要先定义好屏幕位置与画布位置，针对所有的坐标都都需要能够获取屏幕位置或者画布位置
2、针对所有的节点，节点信息需要统一管理，有个工厂类统一创建，节点 ID 通过写入配置自增实现，每次读取工作流的时候会读取所有节点信息，如果发现有节点id冲突的则自增，最后将下一次的节点ID写入配置中，节点的长度、宽度信息可能根据节点的信息不同会发生变化，所以需要统一管理
3、记录坐标的时候需要标注！！！leftTop、center、rightDown，便于维护
4、所有的UI的设计严格参考 atomic_ui.md 进行实现，不允许使用杂乱的代码进行实现

设计令牌系统 (Design Tokens)

我们已有的 semantic.css 和 themes/ 目录是很好的基础，现在我们需要将其贯彻到底。

令牌定义 (src/styles/semantic.css): 这是 唯一 定义令牌名称的地方。它描述“用途”，而非“值”。

主题实现 (src/styles/themes/): 每个主题文件只负责为 semantic.css 中定义的令牌赋予具体的值。

原子化CSS工具类 (src/styles/utilities.css - <span style="color:red">需新建</span>):

目标：解决 .panel-buttons .primary 这种样式与结构强绑定的问题。

实现：创建基于设计令牌的、可随处使用的工具类。

CSS

/* src/styles/utilities.css */
.btn {
    padding: var(--janus-space-s) var(--janus-space-l);
    border-radius: var(--janus-radius-m);
    cursor: pointer;
    font-weight: var(--janus-font-weight-bold);
    transition: all var(--janus-transition-fast);
}

.btn-primary {
    background: var(--janus-color-accent-gradient);
    color: var(--janus-color-text-primary);
    border: none;
}
.btn-primary:hover {
    filter: brightness(1.2);
    box-shadow: var(--janus-color-accent-glow);
}

.panel {
    background-color: var(--janus-color-background-panel);
    padding: var(--janus-space-xl);
    border-radius: var(--janus-radius-xl);
    box-shadow: var(--janus-shadow-panel);
    border: 1px solid var(--janus-color-border-default);
}
应用: 在 CreateNodePanel.tsx 中，可以直接这样使用：<div className="panel"><button className="btn btn-primary">保存</button></div>。这使得按钮样式不再依赖于其父容器，实现了真正的复用。

3.2. 原子化组件架构
这是本次重构的核心。我们需要重新规划 src/components 目录。

新的目录结构提议:

src/
├── components/
│   ├── atoms/          # 原子组件 (只关心UI和Props)
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Icon.tsx
│   ├── molecules/      # 分子组件
│   │   └── ParameterEditor.tsx
│   └── organisms/      # 有机体 (可能包含自己的状态逻辑)
│       ├── panels/
│       │   ├── SettingsPanel.tsx
│       │   ├── NodeDetailsPanel.tsx
│       │   └── CreateNodePanel.tsx
│       ├── sidebars/
│       │   └── NodeSidebar.tsx
│       └── controls/
│           ├── CanvasControls.tsx
│           └── Minimap.tsx
├── features/           # ✨ 新增：功能特性目录
│   └── canvas/
│       ├── components/ # 画布相关的UI组件
│       │   ├── Canvas.tsx
│       │   ├── Node.tsx
│       │   ├── Edge.tsx
│       │   └── ContextMenu.tsx
│       └── hooks/      # 画布相关的Hooks
│           ├── useCanvasInteraction.ts  # 核心：封装所有拖拽、缩放、选择逻辑
│           └── useContextMenu.ts      # 封装右键菜单逻辑
└── store/              # ✨ 新增：全局状态管理
    ├── workflowStore.ts
    └── uiStore.ts
重构步骤详解:

创建 features/canvas 目录:

hooks/useCanvasInteraction.ts: 这是最重要的第一步。将 App.tsx 中所有与画布交互相关的 handle...MouseDown, handle...MouseMove, handle...MouseUp, handle...Wheel 等函数逻辑，以及与之关联的 useState (如 isPanning, multiSelectBox 等)，全部迁移到这个新的自定义Hook中。这个Hook将返回画布的 transform 状态以及需要在DOM上绑定的事件处理器。

components/Canvas.tsx: 创建一个纯粹的画布组件。它接收 nodes 和 edges 数据进行渲染，并使用 useCanvasInteraction Hook来获取事件处理器并应用到根div上。

components/Node.tsx 和 components/ContextMenu.tsx: 将节点和右键菜单的渲染逻辑从 App.tsx 的JSX中拆分出来，成为独立的组件。

创建 store 目录:

引入 Zustand: 这是一个轻量级的全局状态管理库。

store/workflowStore.ts: 创建一个Store来管理核心业务状态，并集成 useUndoRedo 的逻辑。

TypeScript

import create from 'zustand';
import { undoMiddleware, UndoState } from './undoMiddleware'; // 需要自己实现一个简单的undo中间件

interface WorkflowState {
    nodes: Node[];
    edges: Edge[];
    setNodes: (nodes: Node[]) => void;
    // ...其他actions
}

export const useWorkflowStore = create<WorkflowState & UndoState>(undoMiddleware((set) => ({
    nodes: [],
    edges: [],
    setNodes: (nodes) => set({ nodes }),
    // ...
})));
store/uiStore.ts: 创建另一个Store来管理UI状态，如哪个面板是打开的、当前主题是什么等。

TypeScript

import create from 'zustand';

interface UIState {
    theme: string;
    activePanel: 'settings' | 'details' | null;
    setTheme: (theme: string) => void;
    openPanel: (panel: 'settings' | 'details') => void;
}

export const useUIStore = create<UIState>((set) => ({
    theme: 'nebula',
    activePanel: null,
    setTheme: (theme) => set({ theme }),
    openPanel: (panel) => set({ activePanel: panel }),
}));
重构 App.tsx:

经过以上步骤，App.tsx 将变得极为简洁。它不再包含任何复杂的事件处理或状态逻辑。

它的主要职责将是：

从 uiStore 获取当前主题并应用到根 div。

组合页面布局，渲染 Canvas 组件和各个 Panel 组件。

处理顶层的消息监听和初始化逻辑。

重构后的 App.tsx (概念示例):

TypeScript

import React from 'react';
import { useUIStore } from '@/store/uiStore';
import { Canvas } from '@/features/canvas/components/Canvas';
import { SettingsPanel } from '@/components/organisms/panels/SettingsPanel';
// ...其他组件

const App: React.FC = () => {
    // 从全局Store中获取状态，而不是在组件内维护
    const theme = useUIStore((state) => state.theme);
    const activePanel = useUIStore((state) => state.activePanel);
    
    // 初始化逻辑 (如监听vscode消息) 可以保留在useEffect中

    return (
        <div className="workflow-designer" data-theme={theme}>
            {/* 画布现在是一个独立的、自包含的特性 */}
            <Canvas />
            
            {/* UI控件直接从Store获取状态和更新函数，不再需要App中转 */}
            <CanvasControls />
            <Minimap />
            
            {/* 面板根据全局UI状态决定是否显示 */}
            <SettingsPanel isOpen={activePanel === 'settings'} />
            <NodeDetailsPanel isOpen={activePanel === 'details'} />
            
            {/* 右键菜单逻辑已经封装在Canvas特性内部 */}
        </div>
    );
};

export default App;
4. 执行建议
第一步：状态管理先行。首先引入 Zustand 并创建 workflowStore 和 uiStore。将 App.tsx 中的状态和更新函数迁移到Store中。

第二步：拆分画布逻辑。创建 features/canvas 目录，将所有画布交互逻辑从 App.tsx 中剥离到 useCanvasInteraction Hook中。

第三步：原子化重构。逐步将组件的内联或局部CSS，替换为基于设计令牌的全局工具类。