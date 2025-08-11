# 右键菜单创建已有节点类型功能实现文档 V2

## 日期：2025-01-09

## 1. 功能概述

### 需求描述
在画布上右键点击时，菜单中应提供直接创建已有节点类型的选项，无需打开创建节点面板，实现快速添加节点的功能。

### 功能特点
- 右键菜单中显示所有可用的节点类型
- 支持节点类型分类显示
- 一键创建节点到鼠标位置
- 支持搜索过滤
- 智能推荐相关节点

## 2. n8n 实现参考

### 2.1 n8n 的节点添加方式

n8n 作为领先的工作流自动化工具，其节点添加机制值得借鉴：

#### 触发方式
1. **Tab键快捷方式**: 在画布上按Tab键打开节点选择面板
2. **拖拽连接线**: 从节点端口拖出连接线到空白处释放
3. **点击"+"按钮**: 节点之间的连接线上的"+"按钮
4. **右键菜单**: 空白处右键 -> Add Node
5. **侧边栏拖拽**: 从节点列表拖拽到画布

#### 节点选择面板特性
```typescript
interface N8nNodePanel {
  // 搜索功能
  searchBar: {
    placeholder: "Search nodes...",
    autoFocus: true,
    fuzzySearch: true,  // 模糊搜索
    shortcuts: true,     // 支持快捷键搜索
  };
  
  // 分类系统
  categories: {
    recommended: boolean;    // 推荐节点
    recent: boolean;        // 最近使用
    regular: boolean;       // 常规节点
    trigger: boolean;       // 触发器节点
    action: boolean;        // 动作节点
    transform: boolean;     // 转换节点
  };
  
  // 智能推荐
  suggestions: {
    basedOnContext: boolean;     // 基于上下文
    basedOnFrequency: boolean;   // 基于使用频率
    basedOnWorkflow: boolean;    // 基于工作流类型
  };
}
```

### 2.2 n8n 风格的节点分类

```typescript
export const N8N_STYLE_CATEGORIES = {
  CORE: {
    id: 'core',
    label: 'Core Nodes',
    icon: '🔧',
    description: '核心功能节点',
    color: '#ff6d5a',
  },
  TRIGGERS: {
    id: 'triggers',
    label: 'Triggers',
    icon: '⚡',
    description: '触发器节点',
    color: '#7a68e8',
  },
  ACTIONS: {
    id: 'actions', 
    label: 'Actions',
    icon: '🎯',
    description: '执行动作',
    color: '#13ce66',
  },
  FLOW: {
    id: 'flow',
    label: 'Flow',
    icon: '🔀',
    description: '流程控制',
    color: '#ff9500',
  },
  DATA: {
    id: 'data',
    label: 'Data & Storage',
    icon: '💾',
    description: '数据处理与存储',
    color: '#009eeb',
  },
  COMMUNICATION: {
    id: 'communication',
    label: 'Communication',
    icon: '💬',
    description: '通信与消息',
    color: '#dd2476',
  },
  UTILITY: {
    id: 'utility',
    label: 'Utility',
    icon: '🛠️',
    description: '工具节点',
    color: '#8e44ad',
  },
  AI: {
    id: 'ai',
    label: 'AI & ML',
    icon: '🤖',
    description: '人工智能与机器学习',
    color: '#27ae60',
  }
};
```

### 2.3 n8n 风格的交互设计

#### 节点面板布局
```
┌─────────────────────────────────────┐
│  🔍 Type to search nodes...         │ <- 自动聚焦搜索框
├─────────────────────────────────────┤
│  RECOMMENDED FOR YOU                │ <- 智能推荐区
│  ┌─────────┐ ┌─────────┐           │
│  │ HTTP    │ │ Webhook │           │
│  └─────────┘ └─────────┘           │
├─────────────────────────────────────┤
│  RECENTLY USED                      │ <- 最近使用
│  ┌─────────┐ ┌─────────┐           │
│  │ MySQL   │ │ Email   │           │
│  └─────────┘ └─────────┘           │
├─────────────────────────────────────┤
│  ALL NODES                          │ <- 所有节点
│  > Triggers (12)                    │
│  > Actions (45)                     │
│  > Flow Control (8)                 │
│  > Data & Storage (23)              │
└─────────────────────────────────────┘
```

## 3. 增强版实现方案

### 3.1 创建智能节点选择器组件

**文件**: `src/components/organisms/panels/SmartNodePicker/SmartNodePicker.tsx`

```typescript
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Icon, NodeIcon } from '@/components/atoms/Icon/Icon';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { NODE_TYPES } from '@/constants/nodeTypes';
import { getNodeRecommendations, getRecentNodes } from '@/services/NodeRecommendationService';
import './SmartNodePicker.css';

interface SmartNodePickerProps {
  x: number;
  y: number;
  sourceNodeId?: string;      // 如果是从节点拖出的连接
  connectionType?: 'input' | 'output';
  onSelect: (nodeType: string) => void;
  onClose: () => void;
}

export const SmartNodePicker: React.FC<SmartNodePickerProps> = ({
  x,
  y,
  sourceNodeId,
  connectionType,
  onSelect,
  onClose,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSection, setSelectedSection] = useState<'recommended' | 'recent' | 'all'>('recommended');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const nodes = useWorkflowStore((state) => state.nodes);
  const recentNodeTypes = useUIStore((state) => state.recentNodeTypes);
  
  // 自动聚焦并选中文本（n8n风格）
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
      searchInputRef.current.select();
    }
  }, []);

  // 获取推荐节点（基于上下文）
  const recommendedNodes = useMemo(() => {
    if (sourceNodeId) {
      const sourceNode = nodes.find(n => n.id === sourceNodeId);
      if (sourceNode) {
        return getNodeRecommendations(sourceNode.type, connectionType);
      }
    }
    // 如果没有源节点，返回常用起始节点
    return NODE_TYPES.filter(node => 
      ['Start', 'Webhook', 'Schedule', 'Manual'].includes(node.id)
    );
  }, [sourceNodeId, nodes, connectionType]);

  // 获取最近使用的节点
  const recentNodes = useMemo(() => {
    return getRecentNodes(recentNodeTypes, 6);
  }, [recentNodeTypes]);

  // 模糊搜索（n8n风格）
  const searchResults = useMemo(() => {
    if (!searchTerm) return [];
    
    const term = searchTerm.toLowerCase();
    return NODE_TYPES.filter(node => {
      // 搜索节点名称、描述、别名
      return node.label.toLowerCase().includes(term) ||
             node.description.toLowerCase().includes(term) ||
             node.aliases?.some(alias => alias.toLowerCase().includes(term));
    }).sort((a, b) => {
      // 优先显示名称匹配的
      const aNameMatch = a.label.toLowerCase().startsWith(term);
      const bNameMatch = b.label.toLowerCase().startsWith(term);
      if (aNameMatch && !bNameMatch) return -1;
      if (!aNameMatch && bNameMatch) return 1;
      return 0;
    });
  }, [searchTerm]);

  // 键盘导航（n8n风格）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch(e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowDown':
          e.preventDefault();
          // 导航到下一个节点
          break;
        case 'ArrowUp':
          e.preventDefault();
          // 导航到上一个节点
          break;
        case 'Enter':
          e.preventDefault();
          // 选择当前高亮的节点
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleNodeSelect = (nodeType: string) => {
    // 记录使用历史
    useUIStore.getState().addRecentNodeType(nodeType);
    onSelect(nodeType);
    onClose();
  };

  const renderNodeCard = (node: typeof NODE_TYPES[0], isCompact = false) => (
    <div
      key={node.id}
      className={`node-card ${isCompact ? 'compact' : ''}`}
      onClick={() => handleNodeSelect(node.id)}
      tabIndex={0}
    >
      <div className="node-card-icon" style={{ backgroundColor: node.color + '20' }}>
        <NodeIcon type={node.id} size="lg" />
      </div>
      <div className="node-card-content">
        <div className="node-card-title">{node.label}</div>
        {!isCompact && (
          <div className="node-card-description">{node.description}</div>
        )}
      </div>
      {node.isPro && (
        <span className="node-card-badge">PRO</span>
      )}
    </div>
  );

  return (
    <div 
      className="smart-node-picker"
      style={{ left: x, top: y }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* 搜索栏 - n8n风格 */}
      <div className="picker-header">
        <div className="picker-search">
          <Icon name="search" size="sm" className="search-icon" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Type to search nodes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="picker-search-input"
          />
          {searchTerm && (
            <button 
              className="search-clear"
              onClick={() => setSearchTerm('')}
            >
              <Icon name="close" size="xs" />
            </button>
          )}
        </div>
      </div>

      <div className="picker-body">
        {searchTerm ? (
          // 搜索结果
          <div className="picker-section">
            <div className="section-header">
              <span className="section-title">
                Search Results ({searchResults.length})
              </span>
            </div>
            <div className="node-grid">
              {searchResults.map(node => renderNodeCard(node))}
            </div>
            {searchResults.length === 0 && (
              <div className="empty-state">
                <Icon name="search" size="xl" />
                <p>No nodes found for "{searchTerm}"</p>
                <span>Try searching with different keywords</span>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 推荐节点 - n8n风格 */}
            {recommendedNodes.length > 0 && (
              <div className="picker-section">
                <div className="section-header">
                  <span className="section-title">
                    <Icon name="star" size="sm" /> 
                    RECOMMENDED FOR YOU
                  </span>
                </div>
                <div className="node-grid compact">
                  {recommendedNodes.slice(0, 4).map(node => renderNodeCard(node, true))}
                </div>
              </div>
            )}

            {/* 最近使用 - n8n风格 */}
            {recentNodes.length > 0 && (
              <div className="picker-section">
                <div className="section-header">
                  <span className="section-title">
                    <Icon name="clock" size="sm" />
                    RECENTLY USED
                  </span>
                </div>
                <div className="node-grid compact">
                  {recentNodes.map(node => renderNodeCard(node, true))}
                </div>
              </div>
            )}

            {/* 所有节点 - n8n风格的手风琴 */}
            <div className="picker-section">
              <div className="section-header">
                <span className="section-title">ALL NODES</span>
              </div>
              <NodeAccordion 
                nodes={NODE_TYPES}
                onSelect={handleNodeSelect}
              />
            </div>
          </>
        )}
      </div>

      {/* 快捷提示 - n8n风格 */}
      <div className="picker-footer">
        <div className="footer-hints">
          <span><kbd>↑↓</kbd> Navigate</span>
          <span><kbd>Enter</kbd> Select</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
};

// n8n风格的手风琴组件
const NodeAccordion: React.FC<{
  nodes: typeof NODE_TYPES;
  onSelect: (nodeType: string) => void;
}> = ({ nodes, onSelect }) => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  
  // 按类别分组
  const groupedNodes = useMemo(() => {
    return nodes.reduce((acc, node) => {
      const category = node.category;
      if (!acc[category]) {
        acc[category] = {
          nodes: [],
          count: 0,
        };
      }
      acc[category].nodes.push(node);
      acc[category].count++;
      return acc;
    }, {} as Record<string, { nodes: typeof NODE_TYPES; count: number }>);
  }, [nodes]);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <div className="node-accordion">
      {Object.entries(groupedNodes).map(([category, { nodes, count }]) => (
        <div key={category} className="accordion-item">
          <button
            className="accordion-header"
            onClick={() => toggleCategory(category)}
          >
            <Icon 
              name={expandedCategories.has(category) ? 'chevronDown' : 'chevronRight'} 
              size="xs" 
            />
            <span className="category-name">{getCategoryLabel(category)}</span>
            <span className="category-count">{count}</span>
          </button>
          {expandedCategories.has(category) && (
            <div className="accordion-content">
              {nodes.map(node => (
                <div
                  key={node.id}
                  className="accordion-node"
                  onClick={() => onSelect(node.id)}
                >
                  <NodeIcon type={node.id} size="sm" />
                  <span>{node.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
```

### 3.2 节点推荐服务

**文件**: `src/services/NodeRecommendationService.ts`

```typescript
import { NODE_TYPES, NodeTypeDefinition } from '@/constants/nodeTypes';

// n8n风格的智能推荐逻辑
export class NodeRecommendationService {
  // 基于前置节点推荐后续节点
  static getRecommendations(
    sourceNodeType: string, 
    connectionType?: 'input' | 'output'
  ): NodeTypeDefinition[] {
    const recommendations: Map<string, string[]> = new Map([
      // HTTP请求后推荐的节点
      ['HttpRequest', ['Transform', 'Condition', 'Database', 'SendMail']],
      // 数据库查询后推荐的节点
      ['Database', ['Transform', 'Loop', 'Export', 'SendMail']],
      // 条件判断后推荐的节点
      ['Condition', ['Action', 'SendMail', 'Database', 'End']],
      // 开始节点后推荐的节点
      ['Start', ['HttpRequest', 'Database', 'ReadFile', 'Manual']],
      // Webhook后推荐的节点
      ['Webhook', ['Transform', 'Validate', 'Database', 'Condition']],
    ]);

    const recommended = recommendations.get(sourceNodeType) || [];
    return NODE_TYPES.filter(node => recommended.includes(node.id));
  }

  // 获取最近使用的节点
  static getRecentNodes(recentIds: string[], limit = 6): NodeTypeDefinition[] {
    return recentIds
      .slice(0, limit)
      .map(id => NODE_TYPES.find(node => node.id === id))
      .filter(Boolean) as NodeTypeDefinition[];
  }

  // 基于工作流类型推荐节点
  static getWorkflowTypeRecommendations(workflowType: string): NodeTypeDefinition[] {
    const typeRecommendations: Map<string, string[]> = new Map([
      ['data-processing', ['Database', 'Transform', 'Export', 'Loop']],
      ['api-integration', ['HttpRequest', 'Webhook', 'Transform', 'Response']],
      ['automation', ['Schedule', 'Condition', 'Action', 'Notification']],
      ['etl', ['ReadFile', 'Transform', 'Database', 'Export']],
    ]);

    const recommended = typeRecommendations.get(workflowType) || [];
    return NODE_TYPES.filter(node => recommended.includes(node.id));
  }

  // 基于使用频率推荐
  static getFrequentlyUsedNodes(usageStats: Map<string, number>): NodeTypeDefinition[] {
    return Array.from(usageStats.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([id]) => NODE_TYPES.find(node => node.id === id))
      .filter(Boolean) as NodeTypeDefinition[];
  }
}

// 导出便捷函数
export const getNodeRecommendations = NodeRecommendationService.getRecommendations;
export const getRecentNodes = NodeRecommendationService.getRecentNodes;
```

### 3.3 n8n风格的样式

**文件**: `src/components/organisms/panels/SmartNodePicker/SmartNodePicker.css`

```css
/* n8n风格的节点选择器 */
.smart-node-picker {
  position: fixed;
  width: 420px;
  max-height: 600px;
  background: var(--janus-color-background-panel);
  border: 1px solid var(--janus-color-border);
  border-radius: 8px;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  z-index: 10001;
  animation: slideUp 0.2s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 搜索栏 - n8n风格 */
.picker-header {
  padding: 16px;
  border-bottom: 1px solid var(--janus-color-border);
  background: rgba(255, 255, 255, 0.02);
}

.picker-search {
  position: relative;
}

.picker-search-input {
  width: 100%;
  height: 40px;
  padding: 0 40px;
  background: var(--janus-color-background-input);
  border: 2px solid transparent;
  border-radius: 20px;
  color: var(--janus-color-text);
  font-size: 14px;
  transition: all 0.2s;
}

.picker-search-input:focus {
  outline: none;
  border-color: var(--janus-color-primary);
  background: var(--janus-color-background-input-focus);
}

.picker-search .search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--janus-color-text-secondary);
}

.search-clear {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--janus-color-text-secondary);
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  transition: all 0.2s;
}

.search-clear:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* 主体内容 */
.picker-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

/* 节点区块 */
.picker-section {
  margin-bottom: 16px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  margin-bottom: 8px;
}

.section-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--janus-color-text-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 节点网格 - n8n风格 */
.node-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.node-grid.compact {
  grid-template-columns: repeat(2, 1fr);
}

/* 节点卡片 - n8n风格 */
.node-card {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
  position: relative;
}

.node-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: var(--janus-color-primary);
  transform: translateY(-1px);
}

.node-card:focus {
  outline: none;
  border-color: var(--janus-color-primary);
  box-shadow: 0 0 0 3px rgba(var(--janus-color-primary-rgb), 0.1);
}

.node-card.compact {
  padding: 8px;
}

.node-card-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  margin-right: 12px;
  flex-shrink: 0;
}

.node-card.compact .node-card-icon {
  width: 32px;
  height: 32px;
  margin-right: 8px;
}

.node-card-content {
  flex: 1;
  min-width: 0;
}

.node-card-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--janus-color-text);
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-card-description {
  font-size: 11px;
  color: var(--janus-color-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-card-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 6px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 9px;
  font-weight: 700;
  border-radius: 4px;
  text-transform: uppercase;
}

/* 手风琴 - n8n风格 */
.node-accordion {
  border: 1px solid var(--janus-color-border);
  border-radius: 6px;
  overflow: hidden;
}

.accordion-item {
  border-bottom: 1px solid var(--janus-color-border);
}

.accordion-item:last-child {
  border-bottom: none;
}

.accordion-header {
  width: 100%;
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: transparent;
  border: none;
  color: var(--janus-color-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.accordion-header:hover {
  background: rgba(255, 255, 255, 0.03);
}

.category-name {
  flex: 1;
  text-align: left;
  margin-left: 8px;
}

.category-count {
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.accordion-content {
  padding: 4px 8px 8px;
  background: rgba(0, 0, 0, 0.1);
}

.accordion-node {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
  gap: 10px;
  font-size: 13px;
}

.accordion-node:hover {
  background: rgba(255, 255, 255, 0.05);
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
  color: var(--janus-color-text-secondary);
}

.empty-state p {
  margin: 16px 0 8px;
  font-size: 14px;
  font-weight: 600;
}

.empty-state span {
  font-size: 12px;
  opacity: 0.7;
}

/* 页脚提示 - n8n风格 */
.picker-footer {
  padding: 12px 16px;
  border-top: 1px solid var(--janus-color-border);
  background: rgba(255, 255, 255, 0.02);
}

.footer-hints {
  display: flex;
  gap: 16px;
  font-size: 11px;
  color: var(--janus-color-text-secondary);
}

.footer-hints kbd {
  padding: 2px 6px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  font-family: monospace;
  font-size: 10px;
}

/* 滚动条样式 */
.picker-body::-webkit-scrollbar {
  width: 6px;
}

.picker-body::-webkit-scrollbar-track {
  background: transparent;
}

.picker-body::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.picker-body::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}
```

## 4. n8n风格的交互特性

### 4.1 快捷键系统
```typescript
const KEYBOARD_SHORTCUTS = {
  'Tab': '打开节点选择器',
  '/': '聚焦搜索',
  '↑↓': '导航节点',
  'Enter': '选择节点',
  'Esc': '关闭面板',
  '1-9': '快速选择推荐节点',
  'Ctrl+K': '命令面板',
};
```

### 4.2 拖拽创建节点
```typescript
// 从节点端口拖出连接线到空白处
interface DragToCreateNode {
  onConnectionDragEnd: (event: MouseEvent) => {
    if (!targetNode) {
      // 显示节点选择器
      showSmartNodePicker({
        position: { x: event.clientX, y: event.clientY },
        sourceNode: draggedFromNode,
        connectionType: draggedFromPort.type,
      });
    }
  };
}
```

### 4.3 连接线上的"+"按钮
```typescript
// n8n风格的连接线中间添加节点
interface ConnectionPlusButton {
  position: 'middle', // 连接线中点
  onClick: () => {
    showSmartNodePicker({
      insertBetween: {
        source: connection.source,
        target: connection.target,
      },
    });
  },
}
```

## 5. 使用流程对比

### 传统方式
```
右键 → 添加节点 → 选择类型 → 配置参数 → 创建
```

### n8n方式
```
Tab键 → 输入搜索/选择推荐 → Enter创建
或
拖拽端口 → 释放 → 选择推荐节点 → 创建并连接
```

## 6. 性能优化

### 6.1 虚拟滚动
对于大量节点（>100个），使用虚拟滚动：
```typescript
import { FixedSizeList } from 'react-window';
```

### 6.2 搜索优化
- Debounce搜索输入（150ms）
- 缓存搜索结果
- 使用Web Worker进行复杂搜索

### 6.3 预加载
- 预加载常用节点图标
- 缓存节点定义
- 懒加载节点详情

## 7. 数据追踪

### 7.1 使用分析
```typescript
interface NodeUsageAnalytics {
  trackNodeCreation: (nodeType: string, method: string) => void;
  trackSearchQuery: (query: string) => void;
  trackRecommendationClick: (nodeType: string) => void;
  getPopularNodes: () => string[];
  getSearchPatterns: () => Map<string, number>;
}
```

### 7.2 智能学习
基于用户行为优化推荐：
- 记录节点组合模式
- 分析工作流结构
- 个性化推荐算法

## 8. 总结

通过借鉴n8n的实现方式，我们的节点创建功能具备了：

1. **更快的创建速度**: Tab键快速访问，智能推荐减少选择时间
2. **更好的用户体验**: 自动聚焦搜索，键盘导航，拖拽创建
3. **更智能的推荐**: 基于上下文、使用频率、工作流类型的推荐
4. **更现代的设计**: 清晰的分类，紧凑的布局，流畅的动画

这种实现方式不仅提高了效率，还让整个工作流设计过程更加流畅和直观。