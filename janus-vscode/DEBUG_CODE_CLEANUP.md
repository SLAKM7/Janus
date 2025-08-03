# 调试代码清理建议

## 🔍 发现的调试日志

### 可以考虑移除的调试日志

#### 1. useCanvasInteractionV2.ts
```typescript
// 第87行 - 画布初始化日志
console.log('🚀 Canvas initialized with centered workspace:', resetTransform);

// 第441行 - 节点右键点击日志  
console.log('🖱️ Node right-click:', {
  nodeId,
  screen: { x: screenX, y: screenY },
  canvas: canvasPosition,
  menuPosition: { x: e.clientX, y: e.clientY }
});

// 第473行 - 画布右键点击日志
console.log('🖱️ Canvas right-click:', {
  screen: { x: screenX, y: screenY },
  canvas: canvasPosition,
  menuPosition: { x: e.clientX, y: e.clientY }
});
```

#### 2. CanvasCoordinateService.ts
包含多个带有 🔧 emoji的调试日志，用于坐标变换调试

#### 3. workflowStore.ts  
包含节点位置调整的调试日志

#### 4. components/Canvas/layers/NodeLayerSimple.tsx
包含节点位置信息的调试日志

## 💡 清理建议

### 🟢 可以安全移除的调试代码

1. **右键点击日志** - 这些主要用于开发调试，生产环境不需要
2. **画布初始化日志** - 一次性调试信息，已经确认功能正常
3. **节点位置调整日志** - 迁移过程中的临时日志

### 🟡 建议保留的调试代码

1. **坐标变换日志** - 可能对后续调试有用，但可以改为开发模式才输出
2. **错误日志** - 任何 console.error 应该保留

### 🔄 优化建议

可以创建一个开发模式检查，只在开发时输出调试信息：

```typescript
const isDev = process.env.NODE_ENV === 'development';

if (isDev) {
  console.log('🔧 Debug info:', data);
}
```

## 📋 具体清理清单

### 立即可删除
- [ ] useCanvasInteractionV2.ts 中的右键点击日志
- [ ] useCanvasInteractionV2.ts 中的画布初始化日志  
- [ ] workflowStore.ts 中的节点位置调整日志
- [ ] NodeLayerSimple.tsx 中的节点位置调试日志

### 考虑条件化保留
- [ ] CanvasCoordinateService.ts 中的坐标变换日志
- [ ] 其他技术调试信息

你想让我开始清理这些调试日志吗？还是你希望保留某些特定的日志用于调试？