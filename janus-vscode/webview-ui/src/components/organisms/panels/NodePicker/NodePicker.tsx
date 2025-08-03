import React, { useState } from 'react';
import { useNodeManagementStore } from '@/store/nodeManagementStore';
import { CanvasService } from '@/services/CanvasService';
import { NodeTypeService } from '@/services/NodeTypeService';
import { Input } from '@/components/atoms/Input/Input';
import { Icon } from '@/components/atoms/Icon/Icon';
import './NodePicker.css';

interface NodePickerProps {}

export const NodePicker: React.FC<NodePickerProps> = () => {
  const { nodeTypes, rightClickPosition } = useNodeManagementStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Filter node types by search term
  const filteredNodeTypes = nodeTypes.filter(nodeType =>
    nodeType.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    nodeType.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group node types by category
  const groupedNodeTypes = filteredNodeTypes.reduce((groups, nodeType) => {
    const category = nodeType.category;
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(nodeType);
    return groups;
  }, {} as Record<string, typeof nodeTypes>);

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const handleAddNode = async (nodeTypeId: string) => {
    try {
      // Check if implementation exists
      const nodeType = nodeTypes.find(nt => nt.id === nodeTypeId);
      if (!nodeType) return;

      const implementationExists = await NodeTypeService.checkImplementationExists(nodeType);
      const position = rightClickPosition || { x: 100, y: 100 }; // Default position if no right click

      await CanvasService.addNodeAtPosition(nodeTypeId, position.x, position.y, implementationExists);
      
    } catch (error) {
      console.error('Failed to add node:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'action': return '⚡';
      case 'condition': return '❓';
      case 'decorator': return '🎨';
      case 'trigger': return '🎯';
      default: return '📦';
    }
  };

  const getCategoryTitle = (category: string) => {
    switch (category) {
      case 'action': return '动作 (Actions)';
      case 'condition': return '条件 (Conditions)';
      case 'decorator': return '装饰器 (Decorators)';
      case 'trigger': return '触发器 (Triggers)';
      default: return category;
    }
  };

  return (
    <div className="node-picker">
      <div className="node-picker-header">
        <Input
          type="text"
          placeholder="搜索节点..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="node-picker-search"
        />
      </div>

      <div className="node-picker-content">
        {Object.entries(groupedNodeTypes).length === 0 ? (
          <div className="node-picker-empty">
            <Icon name="package" className="empty-icon" />
            <p>暂无节点类型</p>
            <p className="empty-subtitle">
              {searchTerm ? '没有找到匹配的节点' : '请先在右侧菜单创建新的节点类型'}
            </p>
          </div>
        ) : (
          <div className="node-categories">
            {Object.entries(groupedNodeTypes).map(([category, nodes]) => (
              <div key={category} className="node-category">
                <div 
                  className="category-header"
                  onClick={() => toggleCategory(category)}
                >
                  <Icon 
                    name={expandedCategories.has(category) ? 'chevron-down' : 'chevron-right'}
                    className="category-icon"
                  />
                  <span className="category-icon-emoji">{getCategoryIcon(category)}</span>
                  <span className="category-title">{getCategoryTitle(category)}</span>
                  <span className="category-count">({nodes.length})</span>
                </div>

                {expandedCategories.has(category) && (
                  <div className="category-nodes">
                    {nodes.map(nodeType => (
                      <div
                        key={nodeType.id}
                        className="node-item"
                        onClick={() => handleAddNode(nodeType.id)}
                      >
                        <div className="node-item-info">
                          <div className="node-item-name">{nodeType.name}</div>
                          <div className="node-item-description">
                            {nodeType.description}
                          </div>
                        </div>
                        <div className="node-item-status">
                          <NodeStatusIndicator nodeType={nodeType} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface NodeStatusIndicatorProps {
  nodeType: any;
}

const NodeStatusIndicator: React.FC<NodeStatusIndicatorProps> = ({ nodeType }) => {
  const [isImplemented, setIsImplemented] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const checkImplementation = async () => {
      try {
        const exists = await NodeTypeService.checkImplementationExists(nodeType);
        setIsImplemented(exists);
      } catch (error) {
        setIsImplemented(false);
      }
    };

    checkImplementation();
  }, [nodeType]);

  if (isImplemented === null) {
    return <Icon name="loader" size="sm" className="status-loading" />;
  }

  return (
    <div className={`status-indicator ${isImplemented ? 'implemented' : 'unimplemented'}`}>
      {isImplemented ? (
        <Icon name="check-circle" size="sm" />
      ) : (
        <Icon name="alert-circle" size="sm" />
      )}
    </div>
  );
};