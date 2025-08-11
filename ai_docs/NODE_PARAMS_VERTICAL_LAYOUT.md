# 节点参数竖直排列布局实现

## 日期：2025-01-09

### 改动概述
将节点的输入输出参数从水平端口布局改为竖直列表布局，提供更清晰的参数展示和交互体验。

### 主要改动

#### 1. CanvasNode组件重构
**文件**: `janus-vscode/webview-ui/src/components/Canvas/layers/CanvasNode.tsx`

##### 布局变更
- **之前**: 输入输出端口以圆形节点形式分布在节点左右两侧
- **现在**: 参数以竖直列表形式展示在节点内部，包含参数名称和类型

##### 新增功能
1. **参数分区显示**
   - 输入参数区域：显示所有输入参数，带有蓝色端口标识
   - 输出参数区域：显示所有输出参数，带有绿色端口标识

2. **动态高度计算**
   ```javascript
   const calculateNodeHeight = () => {
     let height = 80; // 基础高度（header + description）
     if (inputPorts.length > 0 || node.data?.canAddInputs) {
       height += 40 + inputPorts.length * 20;
       if (node.data?.canAddInputs) height += 30;
     }
     if (outputPorts.length > 0 || node.data?.canAddOutputs) {
       height += 40 + outputPorts.length * 20;
       if (node.data?.canAddOutputs) height += 30;
     }
     return Math.max(height, 100);
   };
   ```

3. **添加参数按钮**
   - 支持动态添加输入参数（蓝色虚线按钮）
   - 支持动态添加输出参数（绿色虚线按钮）
   - 仅在节点配置允许时显示（`canAddInputs`/`canAddOutputs`）

#### 2. 样式优化
**文件**: `janus-vscode/webview-ui/src/components/Canvas/layers/CanvasNode.css`

新增样式类：
- `.node-params-section`: 参数区域容器
- `.node-params-list`: 参数列表容器，支持滚动
- `.node-param-item`: 单个参数项，带hover效果
- `.node-add-param-btn`: 添加参数按钮样式

### 视觉效果

#### 节点结构
```
┌─────────────────────────┐
│  🎯 节点名称            │ <- Header (带图标)
├─────────────────────────┤
│  节点描述               │ <- Description
├─────────────────────────┤
│  输入参数               │ <- Input Section
│  ● 参数1        string  │
│  ● 参数2        number  │
│  [+ 添加输入参数]      │
├─────────────────────────┤
│  输出参数               │ <- Output Section
│  ● 结果         object  │
│  [+ 添加输出参数]      │
└─────────────────────────┘
```

#### 特性
1. **端口标识**: 小圆点表示连接端口，保持可点击交互
2. **参数类型**: 右侧显示参数类型（如string、number等）
3. **hover效果**: 鼠标悬停时高亮显示
4. **滚动支持**: 参数过多时自动出现滚动条
5. **响应式高度**: 节点高度根据参数数量自动调整

### 交互功能

1. **连接创建**: 点击端口圆点可创建连接
2. **参数管理**: 点击添加按钮可动态添加新参数
3. **节点编辑**: 双击节点打开详细编辑面板
4. **拖拽移动**: 保持原有的拖拽功能

### 配置支持

节点数据结构扩展：
```typescript
node.data = {
  inputs: [
    { name: 'input1', label: '输入1', type: 'string' },
    // ...
  ],
  outputs: [
    { name: 'output1', label: '输出1', type: 'object' },
    // ...
  ],
  canAddInputs: true,  // 是否允许添加输入参数
  canAddOutputs: true, // 是否允许添加输出参数
  // ...
}
```

### 优势

1. **信息展示更清晰**: 参数名称和类型一目了然
2. **空间利用率更高**: 竖直排列节省横向空间
3. **扩展性更好**: 支持动态添加参数
4. **用户体验提升**: 更符合表单式的参数配置习惯

### 后续建议

1. 实现参数添加/删除的实际功能逻辑
2. 添加参数编辑功能（点击参数项进行编辑）
3. 支持参数拖拽排序
4. 添加参数验证提示
5. 支持参数分组显示