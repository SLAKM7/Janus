import React from 'react';
import type { NodeDefinition } from '@/types';
import './CreateNodePanel.css'; // Reusing styles for now

interface NodeSelectorPanelProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectNode: (nodeDefinition: NodeDefinition) => void;
    nodeDefinitions: NodeDefinition[];
}

export const NodeSelectorPanel: React.FC<NodeSelectorPanelProps> = ({
    isOpen,
    onClose,
    onSelectNode,
    nodeDefinitions,
}) => {
    if (!isOpen) {
        return null;
    }

    const handleSelect = (definition: NodeDefinition) => {
        onSelectNode(definition);
        onClose();
    };

    return (
        <div className="panel-overlay" onClick={onClose}>
            <div className="panel" onClick={(e) => e.stopPropagation()}>
                <h2>添加节点</h2>
                <div className="node-list">
                    {nodeDefinitions.length === 0 ? (
                        <p>没有可用的节点定义。</p>
                    ) : (
                        <ul>
                            {nodeDefinitions.map((def) => (
                                <li key={def.name} className="node-list-item" onClick={() => handleSelect(def)}>
                                    <div className="node-list-item-name">{def.name}</div>
                                    <div className="node-list-item-desc">{def.description}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <div className="panel-buttons">
                    <button onClick={onClose} className="secondary">取消</button>
                </div>
            </div>
        </div>
    );
}; 