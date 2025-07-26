import React, { useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { vscode } from '@/lib/vscode';

interface CreateNodePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateNodePanel: React.FC<CreateNodePanelProps> = ({
  isOpen,
  onClose,
}) => {
  const [nodeName, setNodeName] = useState('');
  const [nodeType, setNodeType] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');

  if (!isOpen) return null;

  const handleCreate = () => {
    if (!nodeName.trim() || !nodeType.trim()) return;

    vscode.postMessage({
      command: 'createNodeType',
      data: {
        name: nodeName.trim(),
        type: nodeType.trim(),
        description: description.trim(),
        category: category.trim() || 'Custom',
      }
    });

    setNodeName('');
    setNodeType('');
    setDescription('');
    setCategory('');
    onClose();
  };

  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={e => e.stopPropagation()}>
        <div className="panel-header">
          <h2 className="panel-title">创建节点类型</h2>
          <button className="btn btn-ghost" onClick={onClose}>✕</button>
        </div>

        <div className="panel-content">
          <div className="form-group">
            <label>节点名称</label>
            <input
              type="text"
              value={nodeName}
              onChange={(e) => setNodeName(e.target.value)}
              placeholder="例如: MyCustomNode"
              className="input"
            />
          </div>

          <div className="form-group">
            <label>节点类型</label>
            <input
              type="text"
              value={nodeType}
              onChange={(e) => setNodeType(e.target.value)}
              placeholder="例如: custom_node"
              className="input"
            />
          </div>

          <div className="form-group">
            <label>描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="节点功能描述"
              className="input"
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>分类</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="例如: Utilities"
              className="input"
            />
          </div>
        </div>

        <div className="panel-footer">
          <button onClick={onClose} className="btn btn-secondary">取消</button>
          <button 
            onClick={handleCreate} 
            className="btn btn-primary"
            disabled={!nodeName.trim() || !nodeType.trim()}
          >
            创建
          </button>
        </div>
      </div>
    </div>
  );
};