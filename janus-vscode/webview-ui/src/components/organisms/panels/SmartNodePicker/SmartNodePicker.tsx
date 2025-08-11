import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Icon } from '@/components/atoms/Icon/Icon';
import { NodeIcon } from '@/components/atoms/NodeIcon/NodeIcon';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { NODE_TYPES, NodeTypeDefinition, getCategoryLabel } from '@/constants/nodeTypes';
import { getNodeRecommendations, getRecentNodes, getStarterNodes } from '@/services/NodeRecommendationService';
import './SmartNodePicker.css';

interface SmartNodePickerProps {
  x: number;
  y: number;
  sourceNodeId?: string;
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
  const [hoveredIndex, setHoveredIndex] = useState<number>(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const nodes = useWorkflowStore((state) => state.nodes);
  const recentNodeTypes = useUIStore((state) => state.recentNodeTypes || []);
  
  // Calculate dynamic max height based on viewport
  const maxHeight = Math.min(600, window.innerHeight - y - 20);
  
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
    return getStarterNodes();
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
      const allVisibleNodes = searchTerm ? searchResults : 
        [...recommendedNodes.slice(0, 4), ...recentNodes];
      
      switch(e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowDown':
          e.preventDefault();
          setHoveredIndex(prev => 
            prev < allVisibleNodes.length - 1 ? prev + 1 : 0
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHoveredIndex(prev => 
            prev > 0 ? prev - 1 : allVisibleNodes.length - 1
          );
          break;
        case 'Enter':
          e.preventDefault();
          if (hoveredIndex >= 0 && hoveredIndex < allVisibleNodes.length) {
            handleNodeSelect(allVisibleNodes[hoveredIndex].id);
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, searchTerm, searchResults, recommendedNodes, recentNodes, hoveredIndex]);

  const handleNodeSelect = (nodeType: string) => {
    // 记录使用历史
    useUIStore.getState().addRecentNodeType?.(nodeType);
    onSelect(nodeType);
    onClose();
  };

  const renderNodeCard = (node: NodeTypeDefinition, isCompact = false, index?: number) => (
    <div
      key={node.id}
      className={`node-card ${isCompact ? 'compact' : ''} ${index === hoveredIndex ? 'hovered' : ''}`}
      onClick={() => handleNodeSelect(node.id)}
      onMouseEnter={() => index !== undefined && setHoveredIndex(index)}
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
      ref={pickerRef}
      className="smart-node-picker"
      style={{ 
        left: x, 
        top: y,
        maxHeight: `${maxHeight}px`
      }}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onWheel={(e) => {
        // 阻止滚轮事件冒泡到画布，避免触发缩放
        e.stopPropagation();
      }}
      onMouseDown={(e) => {
        // 阻止鼠标事件冒泡，避免触发画布拖拽
        e.stopPropagation();
      }}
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
              {searchResults.map((node, index) => renderNodeCard(node, false, index))}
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
                  {recommendedNodes.slice(0, 4).map((node, index) => renderNodeCard(node, true, index))}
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
                  {recentNodes.map((node, index) => 
                    renderNodeCard(node, true, recommendedNodes.length + index)
                  )}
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
  nodes: NodeTypeDefinition[];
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
    }, {} as Record<string, { nodes: NodeTypeDefinition[]; count: number }>);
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