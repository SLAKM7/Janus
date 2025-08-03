# 背景网格和边界限制修复方案

## 问题分析（基于bug.png）

1. **白色区域问题**：右侧和底部出现大片白色区域
2. **网格缺失**：Canvas工作区没有显示网格点阵图案  
3. **边界限制失效**：用户可以拖拽到工作区外

## 解决方案

### 1. 修复边界限制算法

**问题**：原始算法在小缩放时会产生负的边界值，导致白色区域可见

**修复**：区分工作区大小与容器的关系
```typescript
// 修复后的边界计算
if (scaledWorkspaceWidth <= containerSize.width) {
  // 工作区小于容器时居中显示
  const centerOffset = (containerSize.width - scaledWorkspaceWidth) / 2;
  minX = maxX = centerOffset;
} else {
  // 工作区大于容器时限制边界
  minX = containerSize.width - scaledWorkspaceWidth;
  maxX = 0;
}
```

### 2. 全屏背景覆盖

**添加全屏背景层**：确保任何情况下都不会看到白色
```typescript
{/* 全屏背景填充 */}
<div style={{
  position: 'absolute',
  top: 0, left: 0, right: 0, bottom: 0,
  background: 'var(--janus-color-background-canvas, #1e1e1e)',
  zIndex: -10,
}} />
```

### 3. 增强网格可见性

**多层网格图案**：点阵 + 线条，提高可见性
```typescript
backgroundImage: `
  radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.15) 1px, transparent 0),
  linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
  linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
`,
```

### 4. 统一背景色配置

**所有层级使用一致的背景色**：
- `workflow-designer`: Canvas背景色
- `layered-canvas-container`: Canvas背景色  
- `BackgroundLayer`: 全屏 + 工作区背景

### 5. 缩放边界限制

**缩放时也应用边界限制**：
```typescript
zoomToPoint(point: Position, scaleFactor: number, containerSize: Size) {
  // 计算缩放位置
  const newX = this.transform.x - zoomOriginX * (deltaScale / this.transform.scale);
  const newY = this.transform.y - zoomOriginY * (deltaScale / this.transform.scale);
  
  // 应用边界限制
  const tempTransform = { x: newX, y: newY, scale: newScale };
  this.setTransform(tempTransform);
  return this.pan(0, 0, containerSize);
}
```

## 技术改进

### 边界限制逻辑
- **小缩放**：工作区居中显示，不允许拖拽
- **大缩放**：限制在工作区边界内，防止看到外部区域
- **缩放操作**：缩放后自动应用位置约束

### 背景层架构
- **Layer 1**: 全屏深色背景（防白色露出）
- **Layer 2**: 工作区网格背景（带边框提示）
- **Layer 3**: 节点和其他内容层

### 网格视觉效果
- **点阵网格**：主要网格点，透明度0.15
- **线条网格**：辅助网格线，透明度0.03  
- **边框提示**：工作区边界，透明度0.05

## 文件修改清单

- ✅ `CanvasCoordinateService.ts` - 边界限制算法优化
- ✅ `BackgroundLayer.tsx` - 全屏背景 + 增强网格
- ✅ `LayeredCanvas.css` - 容器背景色统一
- ✅ `App.css` - 主容器背景色统一
- ✅ `useCanvasInteractionV2.ts` - 传递容器尺寸参数

## 预期效果

- ❌ 不再看到白色区域
- ✅ 清晰可见的网格点阵
- ✅ 平滑的边界限制体验
- ✅ 缩放时自动位置约束
- ✅ 统一的深色主题背景

现在Canvas应该具有完整的背景覆盖和正确的边界限制！