import React, { useState, useEffect } from 'react';
import type { NodeDefinition } from '@/types';
import './NodeSidebar.css';

interface NodeCategory {
  name: string;
  icon: string;
  nodes: NodeDefinition[];
}

interface NodeSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectNode: (definition: NodeDefinition) => void;
  nodeDefinitions: NodeDefinition[];
}

const defaultCategories = [
  { name: '触发器', icon: '⚡', filter: ['trigger', 'start'] },
  { name: '条件', icon: '🔀', filter: ['condition', 'if', 'switch'] },
  { name: '行为', icon: '🎯', filter: ['action', 'http', 'request', 'api'] },
  { name: '数据', icon: '📊', filter: ['data', 'transform', 'filter'] },
  { name: '逻辑', icon: '🧮', filter: ['logic', 'code', 'function'] },
  { name: '其他', icon: '📦', filter: [] }
];

export const NodeSidebar: React.FC<NodeSidebarProps> = ({
  isOpen,
  onClose,
  onSelectNode,
  nodeDefinitions,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filteredNodes, setFilteredNodes] = useState<NodeDefinition[]>([]);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (searchTerm) {
      const filtered = nodeDefinitions.filter(node =>
        node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredNodes(filtered);
    } else if (selectedCategory) {
      const category = defaultCategories.find(cat => cat.name === selectedCategory);
      if (category) {
        if (category.filter.length === 0) {
          // "其他" 类别显示不属于其他类别的节点
          const usedNodes = new Set();
          defaultCategories.forEach(cat => {
            if (cat.filter.length > 0) {
              nodeDefinitions.forEach(node => {
                if (cat.filter.some(keyword => 
                  node.name.toLowerCase().includes(keyword) || 
                  node.type.toLowerCase().includes(keyword)
                )) {
                  usedNodes.add(node.name);
                }
              });
            }
          });
          setFilteredNodes(nodeDefinitions.filter(node => !usedNodes.has(node.name)));
        } else {
          const filtered = nodeDefinitions.filter(node =>
            category.filter.some(keyword =>
              node.name.toLowerCase().includes(keyword) ||
              node.type.toLowerCase().includes(keyword)
            )
          );
          setFilteredNodes(filtered);
        }
      }
    } else {
      setFilteredNodes([]);
    }
  }, [searchTerm, selectedCategory, nodeDefinitions]);

  const handleNodeSelect = (node: NodeDefinition) => {
    onSelectNode(node);
    handleClose();
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setSelectedCategory(null);
      setSearchTerm('');
      onClose();
    }, 250); // Match animation duration
  };

  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setSearchTerm('');
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setSearchTerm('');
  };

  // Reset state when sidebar opens
  useEffect(() => {
    if (isOpen && !isClosing) {
      setSelectedCategory(null);
      setSearchTerm('');
    }
  }, [isOpen, isClosing]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="node-sidebar-overlay" onClick={handleClose}>
      <div className={`node-sidebar ${isClosing ? 'closing' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="node-sidebar-header">
          <h3>添加节点</h3>
          <button className="close-button" onClick={handleClose}>×</button>
        </div>

        <div className="node-sidebar-search">
          <input
            type="text"
            placeholder="搜索节点..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="node-sidebar-content">
          {searchTerm ? (
            // 搜索结果
            <div className="search-results">
              <div className="section-header">
                <span>搜索结果 ({filteredNodes.length})</span>
              </div>
              {filteredNodes.length > 0 ? (
                filteredNodes.map(node => (
                  <div
                    key={node.name}
                    className="node-item"
                    onClick={() => handleNodeSelect(node)}
                  >
                    <div className="node-item-icon">📦</div>
                    <div className="node-item-content">
                      <div className="node-item-name">{node.name}</div>
                      <div className="node-item-description">{node.description}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-results">未找到匹配的节点</div>
              )}
            </div>
          ) : selectedCategory ? (
            // 分类节点列表
            <div className="category-nodes">
              <div className="section-header">
                <button className="back-button" onClick={handleBackToCategories}>
                  ← 返回
                </button>
                <span>{selectedCategory}</span>
              </div>
              {filteredNodes.map(node => (
                <div
                  key={node.name}
                  className="node-item"
                  onClick={() => handleNodeSelect(node)}
                >
                  <div className="node-item-icon">📦</div>
                  <div className="node-item-content">
                    <div className="node-item-name">{node.name}</div>
                    <div className="node-item-description">{node.description}</div>
                  </div>
                </div>
              ))}
              {filteredNodes.length === 0 && (
                <div className="no-results">此分类下暂无节点</div>
              )}
            </div>
          ) : (
            // 分类列表
            <div className="categories">
              <div className="section-header">
                <span>选择分类</span>
              </div>
              {defaultCategories.map(category => {
                let nodeCount = 0;
                if (category.filter.length === 0) {
                  // 计算"其他"分类的节点数量
                  const usedNodes = new Set();
                  defaultCategories.forEach(cat => {
                    if (cat.filter.length > 0) {
                      nodeDefinitions.forEach(node => {
                        if (cat.filter.some(keyword => 
                          node.name.toLowerCase().includes(keyword) || 
                          node.type.toLowerCase().includes(keyword)
                        )) {
                          usedNodes.add(node.name);
                        }
                      });
                    }
                  });
                  nodeCount = nodeDefinitions.filter(node => !usedNodes.has(node.name)).length;
                } else {
                  nodeCount = nodeDefinitions.filter(node =>
                    category.filter.some(keyword =>
                      node.name.toLowerCase().includes(keyword) ||
                      node.type.toLowerCase().includes(keyword)
                    )
                  ).length;
                }

                return (
                  <div
                    key={category.name}
                    className="category-item"
                    onClick={() => handleCategorySelect(category.name)}
                  >
                    <div className="category-icon">{category.icon}</div>
                    <div className="category-content">
                      <div className="category-name">{category.name}</div>
                      <div className="category-count">{nodeCount} 个节点</div>
                    </div>
                    <div className="category-arrow">→</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};