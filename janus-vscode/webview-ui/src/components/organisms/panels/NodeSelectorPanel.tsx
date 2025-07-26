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
    const newNode = {
      id: 'node-' + Date.now(),
      type: definition.name,
      position: {
        x: mousePosition.x || 200,
        y: mousePosition.y || 200,
      },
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