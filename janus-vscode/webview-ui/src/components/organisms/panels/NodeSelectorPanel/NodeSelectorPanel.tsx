import React, { useState, useMemo } from 'react';
import { Modal } from '@/components/molecules/Modal/Modal';
import { SearchInput } from '@/components/molecules/SearchInput/SearchInput';
import { Button } from '@/components/atoms/Button/Button';
import { Icon } from '@/components/atoms/Icon/Icon';
import { useWorkflowStore } from '@/store/workflowStore';
import './NodeSelectorPanel.css';

interface NodeSelectorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectNode: (nodeType: string) => void;
  position?: { x: number; y: number };
}

const NODE_CATEGORIES = {
  trigger: { name: '触发器', icon: 'bolt', color: '#00b894' },
  action: { name: '动作执行', icon: 'play', color: '#0984e3' },
  transform: { name: '数据转换', icon: 'transform', color: '#6c5ce7' },
  condition: { name: '条件判断', icon: 'filter', color: '#fdcb6e' },
  terminator: { name: '终止器', icon: 'stop', color: '#e17055' },
  aggregator: { name: '聚合器', icon: 'merge', color: '#a29bfe' },
  splitter: { name: '分割器', icon: 'split', color: '#00cec9' },
  logic: { name: '逻辑控制', icon: 'branch', color: '#4CAF50' },
  decorator: { name: '装饰器', icon: 'decorator', color: '#00BCD4' },
  custom: { name: '自定义', icon: 'settings', color: '#95a5a6' },
};

export const NodeSelectorPanel: React.FC<NodeSelectorPanelProps> = ({
  isOpen,
  onClose,
  onSelectNode,
  position,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const nodeDefinitions = useWorkflowStore((state) => state.nodeDefinitions);

  // 获取所有可用的节点类型
  const availableNodeTypes = useMemo(() => {
    // 如果有从服务端加载的节点定义，优先使用
    if (nodeDefinitions && nodeDefinitions.length > 0) {
      return nodeDefinitions.map(def => ({
        type: def.type || def.name, // 使用type或name作为节点类型
        name: def.name,
        category: def.category || def.type || 'custom', // 使用category字段
        description: def.description || '',
        icon: def.icon,
        color: def.color,
      }));
    }
    
    // 如果没有加载到节点定义，使用默认的节点类型（向后兼容）
    const defaultTypes = [
      { type: 'Start', name: '开始', category: 'trigger', description: '工作流的起始点', icon: '▶️', color: '#00b894' },
      { type: 'End', name: '结束', category: 'terminator', description: '工作流的结束点', icon: '🏁', color: '#e17055' },
      { type: 'Manual', name: '手动触发', category: 'trigger', description: '手动触发工作流', icon: '👆', color: '#00b894' },
      { type: 'Schedule', name: '定时触发', category: 'trigger', description: '按计划定时触发', icon: '⏰', color: '#00b894' },
      { type: 'Webhook', name: 'Webhook', category: 'trigger', description: '接收HTTP请求触发', icon: '🌐', color: '#00b894' },
      { type: 'HttpRequest', name: 'HTTP请求', category: 'action', description: '发送HTTP请求', icon: '🌐', color: '#0984e3' },
      { type: 'Database', name: '数据库', category: 'action', description: '执行数据库操作', icon: '🗄️', color: '#0984e3' },
      { type: 'Transform', name: '数据转换', category: 'transform', description: '转换数据格式', icon: '🔄', color: '#6c5ce7' },
      { type: 'Condition', name: '条件判断', category: 'condition', description: '根据条件分支', icon: '❓', color: '#fdcb6e' },
      { type: 'SendMail', name: '发送邮件', category: 'action', description: '发送电子邮件', icon: '📧', color: '#0984e3' },
    ];

    return defaultTypes;
  }, [nodeDefinitions]);

  // 过滤节点
  const filteredNodes = useMemo(() => {
    let filtered = availableNodeTypes;

    // 按类别过滤
    if (selectedCategory) {
      filtered = filtered.filter(node => node.category === selectedCategory);
    }

    // 按搜索词过滤
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(node =>
        node.name.toLowerCase().includes(term) ||
        node.description.toLowerCase().includes(term) ||
        node.type.toLowerCase().includes(term)
      );
    }

    return filtered;
  }, [availableNodeTypes, selectedCategory, searchTerm]);

  // 按类别分组
  const groupedNodes = useMemo(() => {
    const groups: Record<string, typeof filteredNodes> = {};
    
    filteredNodes.forEach(node => {
      const category = node.category || 'other';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(node);
    });

    return groups;
  }, [filteredNodes]);

  const handleNodeSelect = (nodeType: string) => {
    onSelectNode(nodeType);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="选择节点类型"
      size="large"
      className="node-selector-panel"
    >
      <div className="node-selector-panel__header">
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="搜索节点..."
          className="node-selector-panel__search"
        />
        
        <div className="node-selector-panel__categories">
          <Button
            variant={selectedCategory === null ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            全部
          </Button>
          {Object.entries(NODE_CATEGORIES).map(([key, category]) => (
            <Button
              key={key}
              variant={selectedCategory === key ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setSelectedCategory(key)}
              style={{ '--category-color': category.color } as React.CSSProperties}
            >
              <Icon name={category.icon} size="sm" />
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="node-selector-panel__content">
        {Object.entries(groupedNodes).map(([category, nodes]) => (
          <div key={category} className="node-selector-panel__group">
            <h3 className="node-selector-panel__group-title">
              {NODE_CATEGORIES[category as keyof typeof NODE_CATEGORIES]?.name || '其他'}
              <span className="node-selector-panel__group-count">({nodes.length})</span>
            </h3>
            
            <div className="node-selector-panel__nodes">
              {nodes.map(node => (
                <div
                  key={node.type}
                  className="node-selector-panel__node"
                  onClick={() => handleNodeSelect(node.type)}
                  style={{
                    '--category-color': node.color || NODE_CATEGORIES[category as keyof typeof NODE_CATEGORIES]?.color || '#666'
                  } as React.CSSProperties}
                >
                  <div className="node-selector-panel__node-icon">
                    {node.icon ? (
                      <span className="node-emoji-icon">{node.icon}</span>
                    ) : (
                      <Icon 
                        name={NODE_CATEGORIES[category as keyof typeof NODE_CATEGORIES]?.icon || 'node'} 
                        size="lg"
                      />
                    )}
                  </div>
                  <div className="node-selector-panel__node-info">
                    <h4 className="node-selector-panel__node-name">{node.name}</h4>
                    <p className="node-selector-panel__node-description">{node.description}</p>
                  </div>
                  <div className="node-selector-panel__node-type">{node.type}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {filteredNodes.length === 0 && (
          <div className="node-selector-panel__empty">
            <Icon name="search" size="xl" />
            <p>没有找到匹配的节点类型</p>
            {searchTerm && (
              <Button variant="ghost" size="sm" onClick={() => setSearchTerm('')}>
                清除搜索
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="node-selector-panel__footer">
        <div className="node-selector-panel__stats">
          显示 {filteredNodes.length} / {availableNodeTypes.length} 个节点
        </div>
        <Button variant="secondary" onClick={onClose}>
          取消
        </Button>
      </div>
    </Modal>
  );
};