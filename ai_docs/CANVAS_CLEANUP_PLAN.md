# Canvas组件清理计划

## 当前引用关系分析

### 主要使用路径
1. **App.tsx** → `@/components/Canvas/CanvasV2` (实际使用)
2. **App.tsx** → `@/features/canvas/components/ContextMenu` (需要保留)
3. **NodeLayer.tsx** → `@/features/canvas/components/Node` (需要保留)

### 组件依赖关系
```
components/Canvas/CanvasV2.tsx (主入口)
├── layers/CanvasBackground.tsx
├── layers/CanvasConnections.tsx  
├── layers/CanvasNodes.tsx
├── layers/CanvasControls.tsx
├── layers/CanvasSelection.tsx
├── layers/CanvasMinimap.tsx
├── CanvasContextMenu.tsx
└── hooks/
    ├── useCanvasEngine.ts
    ├── useCanvasKeyboard.ts
    └── useCanvasGestures.ts
```

## 可以安全删除的文件

### 1. features/canvas/components/ 目录
- ✅ **Canvas.tsx** - 旧版本，未被使用
- ❌ **CanvasV2.tsx** - 只是LayeredCanvas的包装器，但features版本未被使用，可删除
- ❌ **ContextMenu.tsx** - 被App.tsx引用，需要保留
- ❌ **Node.tsx** - 被NodeLayer.tsx引用，需要保留

### 2. components/Canvas/ 目录
- ✅ **LayeredCanvas.tsx** - 被features/CanvasV2引用，但features/CanvasV2未被使用
- ✅ **LayeredCanvas.css** - 配套样式文件
- ✅ **layers/BackgroundLayer.tsx** - 旧版层，被CanvasBackground替代
- ✅ **layers/ConnectionLayer.tsx** - 旧版层，被CanvasConnections替代
- ✅ **layers/InteractionLayer.tsx** - 旧版层，功能被hooks替代
- ✅ **layers/NodeLayer.tsx** - 旧版层，被CanvasNodes替代
- ✅ **layers/UILayer.tsx** - 旧版层，被CanvasControls替代

### 3. hooks目录
- ✅ **useCanvasInteractionV2.ts** - 只被LayeredCanvas使用
- ✅ **useCanvasCache.ts** - 只被useCanvasInteractionV2使用

### 4. features/canvas/hooks/ 目录
- ✅ **useCanvasInteraction.ts** - 只被旧版Canvas.tsx使用
- ✅ **useContextMenu.ts** - 未被使用

### 5. 重复的控制组件
- ✅ **components/organisms/panels/CanvasControls/** - 与Canvas/layers/CanvasControls重复
- ✅ **components/organisms/controls/CanvasControls.tsx** - 重复实现
- ✅ **components/organisms/canvas/CanvasContextMenu/** - 与Canvas/CanvasContextMenu重复

## 需要迁移的组件

1. **features/canvas/components/ContextMenu.tsx** → 移动到 components/Canvas/ContextMenu/
2. **features/canvas/components/Node.tsx** → 移动到 components/Canvas/components/

## 清理后的结构

```
components/
├── Canvas/
│   ├── CanvasV2.tsx (主入口)
│   ├── Canvas.css
│   ├── components/
│   │   ├── Node.tsx (从features迁移)
│   │   └── Node.css
│   ├── ContextMenu/
│   │   ├── ContextMenu.tsx (从features迁移)
│   │   └── CanvasContextMenu.tsx (现有)
│   ├── layers/
│   │   ├── CanvasBackground.tsx
│   │   ├── CanvasConnections.tsx
│   │   ├── CanvasNodes.tsx
│   │   ├── CanvasControls.tsx
│   │   ├── CanvasSelection.tsx
│   │   └── CanvasMinimap.tsx
│   ├── hooks/
│   │   ├── useCanvasEngine.ts
│   │   ├── useCanvasKeyboard.ts
│   │   └── useCanvasGestures.ts
│   └── types.ts
└── (删除features/canvas目录)
```

## 执行步骤

1. 迁移必要的组件
2. 更新import路径
3. 删除冗余文件
4. 测试功能完整性

## 风险评估

- **低风险**: 删除未被引用的文件
- **中风险**: 迁移被引用的组件（需要更新import路径）
- **需要验证**: 确保所有Canvas功能正常工作