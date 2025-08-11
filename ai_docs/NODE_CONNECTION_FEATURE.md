# 节点添加与连线功能实现文档

## 功能概述

我已经为Janus VSCode扩展实现了完整的节点添加和连线功能，包括：
- 多种方式添加节点到画布
- 智能节点连线与验证
- 节点对齐和分布工具
- 批量操作支持

## 核心组件

### 1. useNodeManagement Hook
位置：`components/Canvas/hooks/useNodeManagement.ts`

**主要功能：**
- `handleAddNode` - 添加节点到指定位置
- `startAddingNode` - 开始添加节点模式
- `duplicateNode/duplicateNodes` - 复制节点
- `alignNodes` - 对齐选中的节点
- `distributeNodes` - 均匀分布节点

### 2. useConnectionManagement Hook
位置：`components/Canvas/hooks/useConnectionManagement.ts`

**主要功能：**
- `startConnection` - 开始创建连接
- `completeConnection` - 完成连接（带验证）
- `deleteConnection` - 删除连接
- `autoConnect` - 自动连接节点
- `rewireConnections` - 重新布线

### 3. NodeSelectorPanel 组件
位置：`components/organisms/panels/NodeSelectorPanel/`

**特性：**
- 分类展示所有可用节点
- 搜索和过滤功能
- 支持自定义节点类型
- 美观的卡片式UI

### 4. ConnectionValidationService
位置：`services/ConnectionValidationService.ts`

**验证规则：**
- 防止自连接
- 防止重复连接
- 循环依赖检测（DFS算法）
- 类型兼容性检查

## 使用方法

### 添加节点

#### 方法1：双击画布
```javascript
// 双击画布任意位置会打开节点选择器
// 选择节点类型后自动添加到双击位置
```

#### 方法2：右键菜单
```javascript
// 右键点击画布 -> "添加节点"
// 打开节点选择器或创建节点面板
```

#### 方法3：快捷键
- `Ctrl/Cmd + Shift + A` - 打开节点选择器
- `Ctrl/Cmd + D` - 复制选中的节点

#### 方法4：通过代码
```javascript
const { handleAddNode } = useNodeManagement({ transform });

// 添加单个节点
const newNode = handleAddNode('http', { x: 100, y: 100 });

// 批量添加节点
const nodes = addMultipleNodes(['start', 'http', 'end']);
```

### 创建连线

#### 方法1：拖拽连接
1. 从源节点的输出端口开始拖拽
2. 拖拽到目标节点的输入端口
3. 松开鼠标完成连接

#### 方法2：自动连接
- 选中多个节点
- 按 `Ctrl/Cmd + L` 自动连接
- 系统会根据位置智能连接

#### 方法3：通过代码
```javascript
const { completeConnection } = useConnectionManagement({ transform });

// 创建连接
const result = completeConnection('node1', 'node2');
if (result) {
  console.log('连接创建成功', result.connection);
}
```

### 节点对齐

选中多个节点后使用快捷键：
- `Alt + ←` - 左对齐
- `Alt + →` - 右对齐
- `Alt + ↑` - 顶部对齐
- `Alt + ↓` - 底部对齐

### 节点分布

选中3个或更多节点：
- `Shift + H` - 水平均匀分布
- `Shift + V` - 垂直均匀分布

## 连线验证规则

### 基础验证
```javascript
// 不能连接到自己
if (sourceNode.id === targetNode.id) {
  return { isValid: false, reason: '不能连接到自己' };
}

// 检查重复连接
if (existingConnection) {
  return { isValid: false, reason: '连接已存在' };
}
```

### 循环检测
使用深度优先搜索（DFS）算法检测循环：
```javascript
// 构建邻接表并进行DFS
const wouldCreateCycle = (sourceId, targetId, edges) => {
  // DFS implementation
  return hasCycle;
};
```

## 节点类型定义

### 默认节点类型
```javascript
const DEFAULT_NODE_TYPES = [
  // 触发器类
  { type: 'start', category: 'trigger' },
  { type: 'end', category: 'trigger' },
  
  // 逻辑控制类
  { type: 'condition', category: 'condition' },
  { type: 'loop', category: 'logic' },
  { type: 'parallel', category: 'logic' },
  
  // 动作执行类
  { type: 'http', category: 'action' },
  { type: 'database', category: 'action' },
  
  // 数据转换类
  { type: 'transform', category: 'transform' },
  { type: 'filter', category: 'transform' },
  
  // 装饰器类
  { type: 'logger', category: 'decorator' },
  { type: 'retry', category: 'decorator' },
];
```

### 自定义节点
通过NodeDefinition接口定义：
```typescript
interface NodeDefinition {
  name: string;
  type: string;
  description: string;
  inputs: Parameter[];
  outputs: Parameter[];
}
```

## 性能优化

### 批量操作
- 使用事务式更新减少重渲染
- 防抖保存减少IO操作

### 渲染优化
- 虚拟化长列表
- React.memo优化组件
- RAF节流鼠标事件

### 验证缓存
- 缓存验证结果
- 增量验证更新

## 扩展功能

### 智能布局
未来可以添加自动布局算法：
- 层次布局（Hierarchical）
- 力导向布局（Force-directed）
- 正交布局（Orthogonal）

### 高级连线
- 曲线连接
- 智能路径规划
- 连线动画效果

### 节点模板
- 保存常用节点组合
- 一键导入模板
- 共享模板库

## 测试建议

### 功能测试
1. 测试各种添加节点方式
2. 测试连线创建和删除
3. 测试循环检测
4. 测试节点对齐和分布
5. 测试批量操作

### 边界测试
- 大量节点性能（100+节点）
- 复杂连线关系
- 极端缩放级别
- 并发操作

### 用户体验测试
- 响应速度
- 视觉反馈
- 错误提示
- 操作流畅度

## 已知限制

1. 当前仅支持单向连接
2. 不支持多输入/输出端口
3. 连线样式固定
4. 暂无撤销/重做

## 后续改进

1. **增强连线**
   - 支持不同连线样式
   - 添加连线标签
   - 支持条件连线

2. **智能辅助**
   - 节点推荐
   - 自动完成工作流
   - 错误检测和修复

3. **协作功能**
   - 实时协作编辑
   - 版本控制
   - 评论和标注

## 总结

本次实现提供了完整的节点添加和连线功能，支持多种操作方式和智能验证。系统设计模块化，易于扩展和维护。建议先进行基础功能测试，确保稳定后再添加高级特性。