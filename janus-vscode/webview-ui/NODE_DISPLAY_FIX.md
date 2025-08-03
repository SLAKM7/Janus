# LayeredCanvas节点显示问题修复方案

## 问题分析

使用LayeredCanvas多层架构后，节点信息没有正确显示，主要原因：

1. **坐标系统问题**: 视口边界计算可能导致节点被错误过滤
2. **样式应用问题**: 层级样式可能阻止了节点的正确渲染
3. **事件处理问题**: pointer-events设置可能影响节点交互

## 修复方案

### 1. 创建调试版本 (NodeLayerDebug.tsx)
- 添加调试信息显示
- 简化逻辑，渲染所有节点
- 添加可视化边框便于调试

### 2. 创建修复版本 (NodeLayerFixed.tsx)
- 修复视口边界计算的容错处理
- 增加渲染容差避免节点被错误过滤
- 保持与原始Canvas相同的变换逻辑

### 3. 创建简化版本 (NodeLayerSimple.tsx)
- 完全复制原始Canvas.tsx的节点渲染逻辑
- 移除视窗优化，确保所有节点都能显示
- 添加详细的调试日志

### 4. 修复Node组件样式
```typescript
const baseStyle = {
  transform: `translate(${node.position.x}px, ${node.position.y}px)`,
  width: CANVAS_CONFIG.NODE.WIDTH,
  height: CANVAS_CONFIG.NODE.HEIGHT,
  // 修复: 确保节点有基本的可见性
  minWidth: '180px',
  display: 'flex',
  alignItems: 'center',
  position: 'absolute' as const,
};
```

### 5. 更新LayeredCanvas CSS
```css
.canvas-node-layer .canvas-workspace {
  pointer-events: auto; /* 确保工作区内的节点可以交互 */
}

.canvas-node-layer .node {
  pointer-events: auto; /* 确保节点本身可以交互 */
}
```

## 实施步骤

1. ✅ 分析问题根源 - 坐标系统和样式应用
2. ✅ 创建多个版本的NodeLayer进行测试
3. ✅ 修复Node组件的样式定义
4. ✅ 更新CSS确保正确的事件处理
5. 🔄 当前使用NodeLayerSimple - 最简化的实现

## 测试验证

使用NodeLayerSimple版本，该版本：
- 完全复制原始Canvas.tsx的逻辑
- 添加控制台日志便于调试
- 不做视窗优化，确保所有节点都显示
- 保持完全相同的变换和样式逻辑

## 下一步优化

如果简化版本工作正常，可以逐步：
1. 恢复视窗优化功能
2. 完善错误处理机制
3. 清理调试代码
4. 性能优化

## 文件清单

- `NodeLayerDebug.tsx` - 调试版本，包含调试信息
- `NodeLayerFixed.tsx` - 修复版本，改进视口计算
- `NodeLayerSimple.tsx` - 简化版本，复制原始逻辑 ⭐ (当前使用)
- `Node.tsx` - 更新节点组件样式
- `LayeredCanvas.css` - 更新CSS事件处理