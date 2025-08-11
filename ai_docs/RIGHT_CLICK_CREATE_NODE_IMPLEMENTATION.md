# 右键菜单创建已有节点类型功能实现文档

## 日期：2025-01-09

## 1. 功能概述

### 需求描述
在画布上右键点击时，菜单中应提供直接创建已有节点类型的选项，无需打开创建节点面板，实现快速添加节点的功能。

### 功能特点
- 右键菜单中显示所有可用的节点类型
- 支持节点类型分类显示
- 一键创建节点到鼠标位置
- 支持搜索过滤（可选）

## 2. 技术架构

### 相关文件
```
janus-vscode/webview-ui/src/
├── components/
│   ├── Canvas/
│   │   ├── CanvasContextMenu.tsx        # 右键菜单组件
│   │   └── CanvasContextMenu.css        # 右键菜单样式
│   └── organisms/
│       └── panels/
│           └── NodeTypePicker/           # 新建-节点类型选择器
│               ├── NodeTypePicker.tsx
│               └── NodeTypePicker.css
├── store/
│   └── workflowStore.ts                 # 工作流状态管理
└── constants/
    └── nodeTypes.ts                      # 节点类型定义
```

## 3. 实现方案

### 3.1 创建节点类型常量文件

**文件**: `src/constants/nodeTypes.ts`
```typescript
import { NODE_TYPE_ICONS } from './icons';

export interface NodeTypeDefinition {
  id: string;
  label: string;
  category: string;
  icon: string;
  description: string;
  color: string;
  defaultData?: any;
}

export const NODE_CATEGORIES = {
  BASIC: 'basic',
  LOGIC: 'logic',
  DATA: 'data',
  INTEGRATION: 'integration',
  CUSTOM: 'custom',
} as const;

export const NODE_TYPES: NodeTypeDefinition[] = [
  // 基础节点
  {
    id: 'Start',
    label: '开始',
    category: NODE_CATEGORIES.BASIC,
    icon: NODE_TYPE_ICONS.Start,
    description: '工作流起始节点',
    color: '#00b894',
  },
  {
    id: 'End',
    label: '结束',
    category: NODE_CATEGORIES.BASIC,
    icon: NODE_TYPE_ICONS.End,
    description: '工作流结束节点',
    color: '#e17055',
  },
  
  // 逻辑节点
  {
    id: 'Condition',
    label: '条件判断',
    category: NODE_CATEGORIES.LOGIC,
    icon: NODE_TYPE_ICONS.condition,
    description: '条件分支节点',
    color: '#fdcb6e',
  },
  {
    id: 'Loop',
    label: '循环',
    category: NODE_CATEGORIES.LOGIC,
    icon: NODE_TYPE_ICONS.transform,
    description: '循环执行节点',
    color: '#6c5ce7',
  },
  
  // 数据节点
  {
    id: 'Transform',
    label: '数据转换',
    category: NODE_CATEGORIES.DATA,
    icon: NODE_TYPE_ICONS.transform,
    description: '数据格式转换',
    color: '#a29bfe',
  },
  {
    id: 'Database',
    label: '数据库',
    category: NODE_CATEGORIES.DATA,
    icon: NODE_TYPE_ICONS.database,
    description: '数据库操作',
    color: '#fab1a0',
  },
  
  // 集成节点
  {
    id: 'HttpRequest',
    label: 'HTTP请求',
    category: NODE_CATEGORIES.INTEGRATION,
    icon: NODE_TYPE_ICONS.http,
    description: 'HTTP/API调用',
    color: '#00cec9',
  },
  {
    id: 'SendMail',
    label: '发送邮件',
    category: NODE_CATEGORIES.INTEGRATION,
    icon: NODE_TYPE_ICONS.SendMail,
    description: '邮件发送节点',
    color: '#0984e3',
  },
];

// 根据类别获取节点
export const getNodesByCategory = (category: string): NodeTypeDefinition[] => {
  return NODE_TYPES.filter(node => node.category === category);
};

// 获取所有类别
export const getCategories = (): string[] => {
  return [...new Set(NODE_TYPES.map(node => node.category))];
};
```

### 3.2 创建节点类型选择器组件

**文件**: `src/components/organisms/panels/NodeTypePicker/NodeTypePicker.tsx`
```typescript
import React, { useState, useEffect, useRef } from 'react';
import { Icon, NodeIcon } from '@/components/atoms/Icon/Icon';
import { NODE_TYPES, NODE_CATEGORIES, getCategories } from '@/constants/nodeTypes';
import './NodeTypePicker.css';

interface NodeTypePickerProps {
  x: number;
  y: number;
  onSelect: (nodeType: string) => void;
  onClose: () => void;
}

export const NodeTypePicker: React.FC<NodeTypePickerProps> = ({
  x,
  y,
  onSelect,
  onClose,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 自动聚焦搜索框
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // 过滤节点
  const filteredNodes = NODE_TYPES.filter(node => {
    const matchesSearch = searchTerm === '' || 
      node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !selectedCategory || node.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // 分组显示
  const groupedNodes = filteredNodes.reduce((acc, node) => {
    if (!acc[node.category]) {
      acc[node.category] = [];
    }
    acc[node.category].push(node);
    return acc;
  }, {} as Record<string, typeof NODE_TYPES>);

  const handleNodeSelect = (nodeType: string) => {
    onSelect(nodeType);
    onClose();
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      [NODE_CATEGORIES.BASIC]: '基础节点',
      [NODE_CATEGORIES.LOGIC]: '逻辑节点',
      [NODE_CATEGORIES.DATA]: '数据节点',
      [NODE_CATEGORIES.INTEGRATION]: '集成节点',
      [NODE_CATEGORIES.CUSTOM]: '自定义节点',
    };
    return labels[category] || category;
  };

  return (
    <div 
      ref={pickerRef}
      className="node-type-picker"
      style={{ left: x, top: y }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="node-type-picker-header">
        <div className="node-type-picker-search">
          <Icon name="search" size="sm" className="search-icon" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="搜索节点类型..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="node-type-picker-search-input"
          />
        </div>
      </div>

      <div className="node-type-picker-categories">
        <button
          className={`category-tab ${!selectedCategory ? 'active' : ''}`}
          onClick={() => setSelectedCategory(null)}
        >
          全部
        </button>
        {getCategories().map(category => (
          <button
            key={category}
            className={`category-tab ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {getCategoryLabel(category)}
          </button>
        ))}
      </div>

      <div className="node-type-picker-content">
        {Object.entries(groupedNodes).map(([category, nodes]) => (
          <div key={category} className="node-type-group">
            {!selectedCategory && (
              <div className="node-type-group-header">
                {getCategoryLabel(category)}
              </div>
            )}
            <div className="node-type-list">
              {nodes.map(node => (
                <div
                  key={node.id}
                  className="node-type-item"
                  onClick={() => handleNodeSelect(node.id)}
                  style={{ '--node-color': node.color } as React.CSSProperties}
                >
                  <div className="node-type-item-icon">
                    <NodeIcon type={node.id} size="md" />
                  </div>
                  <div className="node-type-item-info">
                    <div className="node-type-item-label">{node.label}</div>
                    <div className="node-type-item-description">{node.description}</div>
                  </div>
                  <Icon name="add" size="sm" className="node-type-item-add" />
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {filteredNodes.length === 0 && (
          <div className="node-type-picker-empty">
            <Icon name="search" size="lg" />
            <p>没有找到匹配的节点类型</p>
          </div>
        )}
      </div>
    </div>
  );
};
```

### 3.3 修改右键菜单组件

**文件**: `src/components/Canvas/CanvasContextMenu.tsx`
```typescript
import React, { useCallback, useState } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import { NodeTypePicker } from '@/components/organisms/panels/NodeTypePicker/NodeTypePicker';
import { Icon } from '@/components/atoms/Icon/Icon';
import './CanvasContextMenu.css';

export const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({
  x,
  y,
  canvasX,
  canvasY,
  nodeId,
  onClose,
}) => {
  const [showNodePicker, setShowNodePicker] = useState(false);
  const addNode = useWorkflowStore((state) => state.addNode);
  // ... 其他状态

  const handleAddNode = useCallback(() => {
    setShowNodePicker(true);
  }, []);

  const handleNodeTypeSelect = useCallback((nodeType: string) => {
    const newNode = {
      id: `${nodeType}_${Date.now()}`,
      type: nodeType,
      position: {
        x: canvasX,
        y: canvasY,
      },
      data: {
        label: nodeType,
        inputs: [],
        outputs: [],
      },
      parameters: {},
    };
    
    addNode(newNode);
    setShowNodePicker(false);
    onClose();
  }, [canvasX, canvasY, addNode, onClose]);

  if (showNodePicker) {
    return (
      <NodeTypePicker
        x={x}
        y={y}
        onSelect={handleNodeTypeSelect}
        onClose={() => {
          setShowNodePicker(false);
          onClose();
        }}
      />
    );
  }

  return (
    <div 
      className="canvas-context-menu"
      style={{ left: x, top: y }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {nodeId ? (
        // ... 节点操作菜单项
      ) : (
        <>
          <div className="context-menu-item" onClick={handleAddNode}>
            <Icon name="add" size="sm" className="menu-icon" />
            <span>添加节点</span>
            <Icon name="chevronRight" size="xs" className="menu-arrow" />
          </div>
          <div className="context-menu-item" onClick={handleCreateNode}>
            <Icon name="star" size="sm" className="menu-icon" />
            <span>创建新节点类型</span>
            <span className="menu-shortcut">Tab</span>
          </div>
          // ... 其他菜单项
        </>
      )}
    </div>
  );
};
```

### 3.4 样式文件

**文件**: `src/components/organisms/panels/NodeTypePicker/NodeTypePicker.css`
```css
.node-type-picker {
  position: fixed;
  background: var(--janus-color-background-panel);
  border: 1px solid var(--janus-color-border-default);
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  width: 320px;
  max-height: 480px;
  display: flex;
  flex-direction: column;
  z-index: 10001;
  animation: slideIn 0.2s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.node-type-picker-header {
  padding: 12px;
  border-bottom: 1px solid var(--janus-color-border-default);
}

.node-type-picker-search {
  position: relative;
  display: flex;
  align-items: center;
}

.node-type-picker-search .search-icon {
  position: absolute;
  left: 10px;
  color: var(--janus-color-text-secondary);
  pointer-events: none;
}

.node-type-picker-search-input {
  width: 100%;
  padding: 8px 8px 8px 32px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--janus-color-border-default);
  border-radius: 6px;
  color: var(--janus-color-text-primary);
  font-size: 13px;
  transition: all 0.2s;
}

.node-type-picker-search-input:focus {
  outline: none;
  border-color: var(--janus-color-primary);
  background: rgba(0, 0, 0, 0.3);
}

.node-type-picker-categories {
  display: flex;
  gap: 4px;
  padding: 8px;
  border-bottom: 1px solid var(--janus-color-border-default);
  overflow-x: auto;
}

.category-tab {
  padding: 4px 12px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  color: var(--janus-color-text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.category-tab:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

.category-tab.active {
  background: var(--janus-color-primary);
  border-color: var(--janus-color-primary);
  color: white;
}

.node-type-picker-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.node-type-group {
  margin-bottom: 12px;
}

.node-type-group-header {
  padding: 4px 8px;
  font-size: 11px;
  font-weight: 600;
  color: var(--janus-color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.7;
}

.node-type-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.node-type-item {
  display: flex;
  align-items: center;
  padding: 8px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.node-type-item:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: var(--node-color, var(--janus-color-primary));
  transform: translateX(2px);
}

.node-type-item-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--node-color, #7b68ee) 0%, transparent 100%);
  border-radius: 6px;
  margin-right: 12px;
}

.node-type-item-info {
  flex: 1;
}

.node-type-item-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--janus-color-text-primary);
  margin-bottom: 2px;
}

.node-type-item-description {
  font-size: 11px;
  color: var(--janus-color-text-secondary);
  opacity: 0.8;
}

.node-type-item-add {
  opacity: 0;
  transition: opacity 0.2s;
}

.node-type-item:hover .node-type-item-add {
  opacity: 0.6;
}

.node-type-picker-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: var(--janus-color-text-secondary);
  text-align: center;
}

.node-type-picker-empty p {
  margin: 12px 0 0;
  font-size: 13px;
}

/* 滚动条样式 */
.node-type-picker-content::-webkit-scrollbar,
.node-type-picker-categories::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.node-type-picker-content::-webkit-scrollbar-track,
.node-type-picker-categories::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 3px;
}

.node-type-picker-content::-webkit-scrollbar-thumb,
.node-type-picker-categories::-webkit-scrollbar-thumb {
  background: rgba(123, 104, 238, 0.3);
  border-radius: 3px;
}
```

## 4. 功能特性

### 4.1 交互设计
1. **快速访问**: 右键即可看到"添加节点"选项
2. **二级菜单**: 点击后展开节点类型选择器
3. **搜索过滤**: 支持快速搜索节点
4. **分类展示**: 按类别组织节点，便于查找
5. **键盘支持**: ESC关闭，Enter确认选择

### 4.2 视觉设计
1. **悬浮面板**: 浮动在右键菜单位置
2. **动画效果**: 平滑的展开动画
3. **颜色标识**: 每个节点类型有独特颜色
4. **图标系统**: 使用统一的图标库
5. **响应式**: 自适应内容高度

### 4.3 性能优化
1. **懒加载**: 只在需要时加载节点选择器
2. **虚拟滚动**: 大量节点时使用虚拟滚动（可选）
3. **缓存**: 缓存节点定义避免重复获取
4. **防抖搜索**: 搜索输入防抖处理

## 5. 使用流程

```mermaid
graph LR
    A[右键点击画布] --> B[显示右键菜单]
    B --> C[点击"添加节点"]
    C --> D[显示节点类型选择器]
    D --> E[搜索/筛选节点]
    E --> F[选择节点类型]
    F --> G[创建节点到鼠标位置]
    G --> H[关闭菜单]
```

## 6. 扩展功能

### 6.1 最近使用
记录最近使用的节点类型，优先显示：
```typescript
const recentNodes = useUIStore((state) => state.recentNodeTypes);
```

### 6.2 收藏节点
支持收藏常用节点类型：
```typescript
const favoriteNodes = useUIStore((state) => state.favoriteNodeTypes);
```

### 6.3 快捷键
支持数字快捷键快速选择：
- `1-9`: 选择对应位置的节点
- `Enter`: 确认选择
- `ESC`: 取消选择

### 6.4 预览
鼠标悬停时预览节点详细信息：
- 输入输出参数
- 节点说明
- 使用示例

## 7. 配置选项

在设置中可配置：
```typescript
interface NodePickerSettings {
  showSearch: boolean;          // 显示搜索框
  showCategories: boolean;      // 显示分类标签
  groupByCategory: boolean;     // 按类别分组
  showRecentNodes: boolean;     // 显示最近使用
  recentNodesCount: number;     // 最近使用数量
  defaultCategory: string;      // 默认类别
}
```

## 8. 测试要点

1. **功能测试**
   - 右键菜单正确显示
   - 节点类型选择器正常打开
   - 搜索过滤功能正常
   - 节点创建到正确位置

2. **交互测试**
   - ESC键关闭
   - 点击外部关闭
   - 快捷键支持
   - 动画流畅

3. **兼容性测试**
   - 不同主题下显示正常
   - 边界位置自动调整
   - 大量节点时性能正常

## 9. 注意事项

1. **位置计算**: 确保菜单不超出视口
2. **坐标转换**: 正确转换屏幕坐标到画布坐标
3. **状态同步**: 新建节点后更新store
4. **内存管理**: 组件卸载时清理事件监听器
5. **国际化**: 支持多语言节点名称和描述

## 10. 总结

通过实现右键菜单快速创建节点功能，可以显著提升用户的工作效率。该功能设计灵活、扩展性强，可以根据实际需求进行定制和优化。