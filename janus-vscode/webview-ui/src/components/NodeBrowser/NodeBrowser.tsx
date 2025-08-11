import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { vscode } from '@/lib/vscode';
import './NodeBrowser.css';

interface NodeDefinition {
  name: string;
  category: string;
  description?: string;
  icon?: string;
  color?: string;
  inputs?: Array<{ 
    name: string; 
    dataType: string; 
    required?: boolean;
    default?: any;
    description?: string 
  }>;
  outputs?: Array<{ 
    name: string; 
    dataType: string; 
    description?: string 
  }>;
  filePath?: string;
}

interface NodeBrowserProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NodeBrowser: React.FC<NodeBrowserProps> = ({
  isOpen,
  onClose,
}) => {
  const [nodes, setNodes] = useState<NodeDefinition[]>([]);
  const [selectedNodes, setSelectedNodes] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'table'>('table');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Load node definitions when opened
  useEffect(() => {
    if (isOpen) {
      loadNodeDefinitions();
    }
  }, [isOpen]);

  // Listen for VSCode messages
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message = event.data;
      switch (message.command) {
        case 'nodeDefinitionsLoaded':
          setNodes(message.data || []);
          setLoading(false);
          break;
        case 'nodeExportSuccess':
          vscode.postMessage({ 
            command: 'showMessage', 
            type: 'info', 
            text: `成功导出 ${message.count} 个节点定义` 
          });
          break;
        case 'error':
          setError(message.data);
          setLoading(false);
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const loadNodeDefinitions = useCallback(() => {
    setLoading(true);
    setError('');
    vscode.postMessage({ command: 'loadAllNodeDefinitions' });
  }, []);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(nodes.map(n => n.category || 'uncategorized'));
    return ['all', ...Array.from(cats)];
  }, [nodes]);

  // Filter nodes
  const filteredNodes = useMemo(() => {
    let filtered = nodes;

    // Category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(n => (n.category || 'uncategorized') === filterCategory);
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(n => 
        n.name.toLowerCase().includes(query) ||
        n.category.toLowerCase().includes(query) ||
        n.description?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [nodes, filterCategory, searchQuery]);

  const handleSelectAll = useCallback(() => {
    if (selectedNodes.size === filteredNodes.length) {
      setSelectedNodes(new Set());
    } else {
      setSelectedNodes(new Set(filteredNodes.map(n => `${n.category}/${n.name}`)));
    }
  }, [selectedNodes, filteredNodes]);

  const handleSelectNode = useCallback((nodeId: string) => {
    const newSelected = new Set(selectedNodes);
    if (newSelected.has(nodeId)) {
      newSelected.delete(nodeId);
    } else {
      newSelected.add(nodeId);
    }
    setSelectedNodes(newSelected);
  }, [selectedNodes]);

  const handleImplementSelected = useCallback(() => {
    if (selectedNodes.size === 0) {
      vscode.postMessage({ 
        command: 'showMessage', 
        type: 'warning', 
        text: '请先选择要实现的节点' 
      });
      return;
    }

    const selectedNodeData = nodes.filter(node => 
      selectedNodes.has(`${node.category}/${node.name}`)
    );

    vscode.postMessage({ 
      command: 'implementNodeDefinitions',
      data: selectedNodeData
    });
  }, [selectedNodes, nodes]);

  const handleImplementAll = useCallback(() => {
    vscode.postMessage({ 
      command: 'implementNodeDefinitions',
      data: filteredNodes
    });
  }, [filteredNodes]);

  const handleEditNode = useCallback((node: NodeDefinition) => {
    vscode.postMessage({ 
      command: 'editNodeDefinition',
      data: node
    });
  }, []);

  if (!isOpen) return null;

  return (
    <div className="node-browser-page">
      <div className="node-browser">
        <div className="node-browser-header">
          <button className="back-button" onClick={onClose} title="返回">
            ←
          </button>
          <h2>节点定义浏览器</h2>
          <div className="header-actions">
            <button 
              className="btn btn-secondary"
              onClick={handleImplementSelected}
              disabled={selectedNodes.size === 0}
            >
              实现选中 ({selectedNodes.size})
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleImplementAll}
            >
              实现全部 ({filteredNodes.length})
            </button>
          </div>
        </div>

        <div className="node-browser-toolbar">
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="搜索节点（名称、类型、描述、标签）"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                className="search-clear"
                onClick={() => setSearchQuery('')}
              >
                ✕
              </button>
            )}
          </div>

          <select 
            className="category-filter"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? '所有类别' : cat}
              </option>
            ))}
          </select>

          <div className="view-mode-toggle">
            <button 
              className={`btn btn-ghost ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="表格视图"
            >
              ☰
            </button>
            <button 
              className={`btn btn-ghost ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="列表视图"
            >
              ☷
            </button>
            <button 
              className={`btn btn-ghost ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="网格视图"
            >
              ⊞
            </button>
          </div>

          <button 
            className="btn btn-ghost"
            onClick={loadNodeDefinitions}
            title="刷新"
          >
            🔄 刷新
          </button>
        </div>

        <div className="node-browser-content">
          {loading ? (
            <div className="loading">加载中...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : filteredNodes.length === 0 ? (
            <div className="empty">
              {searchQuery || filterCategory !== 'all' 
                ? '没有找到匹配的节点定义' 
                : '没有找到节点定义文件'}
            </div>
          ) : viewMode === 'table' ? (
            <table className="nodes-table">
              <thead>
                <tr>
                  <th>
                    <input 
                      type="checkbox"
                      checked={selectedNodes.size === filteredNodes.length && filteredNodes.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>名称</th>
                  <th>类别</th>
                  <th>描述</th>
                  <th>输入参数</th>
                  <th>输出参数</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredNodes.map(node => {
                  const nodeId = `${node.category}/${node.name}`;
                  return (
                    <tr key={nodeId} className={selectedNodes.has(nodeId) ? 'selected' : ''}>
                      <td>
                        <input 
                          type="checkbox"
                          checked={selectedNodes.has(nodeId)}
                          onChange={() => handleSelectNode(nodeId)}
                        />
                      </td>
                      <td className="node-name">
                        {node.icon && <span className="node-icon">{node.icon}</span>}
                        {node.name}
                      </td>
                      <td className="node-category">
                        <span className="category-badge" style={{backgroundColor: node.color || '#95a5a6'}}>
                          {node.category || 'uncategorized'}
                        </span>
                      </td>
                      <td className="node-description">{node.description || '-'}</td>
                      <td className="node-params-detail">
                        {node.inputs && node.inputs.length > 0 ? (
                          <div className="params-list">
                            {node.inputs.map((input, idx) => (
                              <div key={idx} className="param-item">
                                <span className="param-name">{input.name}</span>
                                <span className="param-type">{input.dataType}</span>
                                {input.required && <span className="param-required">*</span>}
                              </div>
                            ))}
                          </div>
                        ) : '-'}
                      </td>
                      <td className="node-params-detail">
                        {node.outputs && node.outputs.length > 0 ? (
                          <div className="params-list">
                            {node.outputs.map((output, idx) => (
                              <div key={idx} className="param-item">
                                <span className="param-name">{output.name}</span>
                                <span className="param-type">{output.dataType}</span>
                              </div>
                            ))}
                          </div>
                        ) : '-'}
                      </td>
                      <td className="node-actions">
                        <button 
                          className="btn-icon"
                          onClick={() => handleEditNode(node)}
                          title="修改"
                        >
                          ✏️
                        </button>
                        <button 
                          className="btn-icon"
                          onClick={() => handleImplementSelected()}
                          title="实现"
                        >
                          🛠️
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : viewMode === 'list' ? (
            <div className="nodes-list">
              {filteredNodes.map(node => {
                const nodeId = `${node.category}/${node.name}`;
                return (
                  <div 
                    key={nodeId} 
                    className={`node-list-item ${selectedNodes.has(nodeId) ? 'selected' : ''}`}
                    onClick={() => handleSelectNode(nodeId)}
                  >
                    <input 
                      type="checkbox"
                      checked={selectedNodes.has(nodeId)}
                      onChange={() => handleSelectNode(nodeId)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="node-list-content">
                      <div className="node-list-header">
                        {node.icon && <span className="node-icon">{node.icon}</span>}
                        <h3>{node.name}</h3>
                        <span className="category-badge" style={{backgroundColor: node.color || '#95a5a6'}}>
                          {node.category || 'uncategorized'}
                        </span>
                      </div>
                      <p className="node-list-description">{node.description || '无描述'}</p>
                      
                      {/* 输入参数详情 */}
                      {node.inputs && node.inputs.length > 0 && (
                        <div className="params-section">
                          <h4>输入参数:</h4>
                          <div className="params-list">
                            {node.inputs.map((input, idx) => (
                              <div key={idx} className="param-item">
                                <span className="param-name">{input.name}</span>
                                <span className="param-type">{input.dataType}</span>
                                {input.required && <span className="param-required">*必填</span>}
                                {input.description && <span className="param-desc">{input.description}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* 输出参数详情 */}
                      {node.outputs && node.outputs.length > 0 && (
                        <div className="params-section">
                          <h4>输出参数:</h4>
                          <div className="params-list">
                            {node.outputs.map((output, idx) => (
                              <div key={idx} className="param-item">
                                <span className="param-name">{output.name}</span>
                                <span className="param-type">{output.dataType}</span>
                                {output.description && <span className="param-desc">{output.description}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="node-list-actions">
                        <button className="btn btn-sm" onClick={(e) => { e.stopPropagation(); handleEditNode(node); }}>修改</button>
                        <button className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); handleImplementSelected(); }}>实现</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="nodes-grid">
              {filteredNodes.map(node => {
                const nodeId = `${node.category}/${node.name}`;
                return (
                  <div 
                    key={nodeId} 
                    className={`node-grid-item ${selectedNodes.has(nodeId) ? 'selected' : ''}`}
                    onClick={() => handleSelectNode(nodeId)}
                  >
                    <div className="node-grid-header">
                      <input 
                        type="checkbox"
                        checked={selectedNodes.has(nodeId)}
                        onChange={() => handleSelectNode(nodeId)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span className="category-badge" style={{backgroundColor: node.color || '#95a5a6'}}>
                        {node.category || 'uncategorized'}
                      </span>
                    </div>
                    <div className="node-grid-icon">
                      {node.icon || node.name[0].toUpperCase()}
                    </div>
                    <h3 className="node-grid-name">{node.name}</h3>
                    <p className="node-grid-description">{node.description || '无描述'}</p>
                    <div className="node-grid-stats">
                      <span title="输入">↓{node.inputs?.length || 0}</span>
                      <span title="输出">↑{node.outputs?.length || 0}</span>
                    </div>
                    <div className="node-grid-actions">
                      <button className="btn-icon" onClick={(e) => { e.stopPropagation(); handleEditNode(node); }} title="修改">✏️</button>
                      <button className="btn-icon" onClick={(e) => { e.stopPropagation(); handleImplementSelected(); }} title="实现">🛠️</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="node-browser-footer">
          <span>找到 {filteredNodes.length} 个节点定义</span>
          <span>{selectedNodes.size} 个已选中</span>
        </div>
      </div>
    </div>
  );
};