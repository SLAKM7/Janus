import React, { useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';

interface NodeSelectorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  nodeDefinitions: any[];
}

export const NodeSelectorPanel: React.FC<NodeSelectorPanelProps> = ({
  isOpen,
  onClose,
  nodeDefinitions,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const addNode = useWorkflowStore((state) => state.addNode);
  const mousePosition = useUIStore((state) => state.mousePosition);

  if (!isOpen) return null;

  const filteredDefinitions = nodeDefinitions.filter(def =>
    def.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    def.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddNode = (definition: any) => {
    // 确保节点创建在工作区内 (500-4500 x 500-3500)
    const defaultX = 2500; // 工作区中心
    const defaultY = 2000;
    const nodeWidth = 200;
    const nodeHeight = 80;
    
    let x = mousePosition.x || defaultX;
    let y = mousePosition.y || defaultY;
    
    // 约束到工作区边界
    x = Math.max(500, Math.min(4500 - nodeWidth, x));
    y = Math.max(500, Math.min(3500 - nodeHeight, y));
    
    const newNode = {
      id: 'node-' + Date.now(),
      type: definition.name,
      position: { x, y },
      parameters: {
        name: definition.name,
        ...Object.fromEntries(
          Object.entries(definition.parameters || {}).map(([key, param]: [string, any]) => [
            key,
            param.default || param.value || ''
          ])
        )
      }
    };

    addNode(newNode);
    onClose();
  };

  const groupedByCategory = filteredDefinitions.reduce((acc, def) => {
    const category = def.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(def);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={e => e.stopPropagation()}>
        <div className="panel-header">
          <h2 className="panel-title">选择节点</h2>
          <button className="btn btn-ghost" onClick={onClose}>✕</button>
        </div>

        <div className="panel-content">
          <div className="form-group">
            <input
              type="text"
              placeholder="搜索节点..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input"
            />
          </div>

          <div className="node-categories">
            {Object.entries(groupedByCategory).map(([category, definitions]) => (
              <div key={category} className="category-section">
                <h3 className="category-title">{category}</h3>
                <div className="node-list">
                  {(definitions as any[]).map((def: any) => (
                    <div
                      key={def.name}
                      className="node-item"
                      onClick={() => handleAddNode(def)}
                    >
                      <div className="node-name">{def.name}</div>
                      <div className="node-description">{def.description || ''}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};