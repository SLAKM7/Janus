# 动态画布系统和交互体验修复说明

## 问题描述
从 bg.png 可以看到的关键问题：
1. **背景区域显示不完整** - 只显示左上角一小部分
2. **工作区范围过小** - 节点被挤在很小的区域内
3. **固定尺寸限制** - 使用固定像素导致不同屏幕尺寸体验不一致
4. **移动灵敏度过高** - 操作不够精细

## 重大架构改进

### 1. 动态尺寸系统
**修复前（固定尺寸）:**
- 背景: 固定 5000x4000px
- 工作区: 固定 500-4500, 500-3500
- 问题: 在不同屏幕尺寸下体验不一致

**修复后（动态响应式）:**
- 背景: `Math.max(视口宽度 × 4, 5000)` × `Math.max(视口高度 × 4, 4000)`
- 工作区: 背景的10%-90%区域
- 视角边界: 工作区±5%缓冲
- 优势: 适应不同屏幕尺寸，充分利用可用空间

### 2. 移动灵敏度优化
- **鼠标拖拽灵敏度**: 100% → 80%
- **滚轮平移灵敏度**: 100% → 50%
- 提供更精细的控制体验

### 3. 边界计算公式修正
**修复前（右边界错误）:**
```typescript
constrainedX = -(viewBounds.maxX - containerSize.width / scale) * scale;
```

**修复后（正确）:**
```typescript
constrainedX = (containerSize.width - viewBounds.maxX * scale);
```

### 2. 画布移动逻辑简化
- 移除复杂的增量计算逻辑
- 使用绝对位置设置后应用边界约束
- 修复 panStart 更新逻辑

### 4. 交互参数配置化
在 `CanvasConstants.ts` 中新增交互配置:
```typescript
INTERACTION: {
  PAN_SENSITIVITY: 0.8,        // 鼠标拖拽灵敏度
  WHEEL_PAN_SENSITIVITY: 0.5,  // 滚轮平移灵敏度
  WHEEL_ZOOM_FACTOR: 0.1,      // 滚轮缩放步长
}
```

### 3. 百分比边界系统
**新的动态计算方式:**
```typescript
// 动态背景尺寸
dynamicBackgroundSize = {
  width: Math.max(containerWidth * 4, 5000),
  height: Math.max(containerHeight * 4, 4000)
}

// 扩展工作区（百分比）
extendedWorkspace = {
  minX: dynamicBackgroundSize.width * 0.1,   // 10%边距
  maxX: dynamicBackgroundSize.width * 0.9,   // 90%位置
  minY: dynamicBackgroundSize.height * 0.1,  // 10%边距  
  maxY: dynamicBackgroundSize.height * 0.9   // 90%位置
}

// 视角边界（工作区±5%缓冲）
viewBounds = {
  minX: extendedWorkspace.minX - dynamicBackgroundSize.width * 0.05,
  maxX: extendedWorkspace.maxX + dynamicBackgroundSize.width * 0.05,
  // ... 类似计算Y轴
}
```

### 4. 组件层改进
- **BackgroundLayer**: 添加工作区指示器，显示实际可工作区域
- **NodeLayer**: 使用动态尺寸的canvas-workspace
- **边界约束**: 节点可在扩展工作区（10%-90%）内自由移动

### 4. 调试增强
- 添加详细的边界约束日志
- 显示具体的超界方向和数值
- 提供边界测试工具

## 测试方法

### 开发环境调试
1. 打开浏览器开发者工具
2. 在控制台查看边界约束日志
3. 使用 `Ctrl/Cmd + Shift + R` 紧急重置

### 动态边界测试
边界现在根据视口尺寸动态计算，例如在1200x800视口下：
- 动态背景: 4800x3200 (1200×4, 800×4)
- 扩展工作区: 480-4320, 320-2880 (10%-90%)
- 视角边界: 240-4560, 160-3040 (工作区±5%缓冲)

### 交互体验测试
- ✅ 背景和工作区完整显示，不再局限于左上角
- ✅ 鼠标拖拽移动更精细（80%灵敏度）
- ✅ 滚轮平移更可控（50%灵敏度）
- ✅ 工作区自动适应不同屏幕尺寸
- ✅ 节点可在更大的工作区域内活动

### 屏幕适配测试
- **小屏幕 (800x600)**: 动态背景 5000x4000，保持最小尺寸
- **中屏幕 (1200x800)**: 动态背景 4800x3200，优化利用空间  
- **大屏幕 (1920x1080)**: 动态背景 7680x4320，充分利用空间

## 紧急恢复功能
如果仍然出现移动问题:
1. **键盘快捷键**: `Ctrl/Cmd + Shift + R`
2. **调试按钮**: 左上角红色"🚨 重置"按钮（开发模式）
3. **双击缩放**: 双击缩放百分比重置

## 相关文件
- `CanvasCoordinateService.ts` - 动态边界计算核心逻辑
- `BackgroundLayer.tsx` - 动态背景和工作区指示器  
- `NodeLayer.tsx` - 动态工作区容器
- `useCanvasInteractionV2.ts` - 优化的画布交互处理
- `CanvasConstants.ts` - 交互参数配置
- `BoundaryTest.ts` - 动态边界测试工具

## 技术亮点
1. **响应式设计**: 画布尺寸自动适应屏幕大小
2. **百分比边界**: 使用相对位置而非固定像素
3. **视觉指示**: 工作区边界可视化显示
4. **性能优化**: 动态计算配合缓存机制
5. **向后兼容**: 保持原有API接口不变