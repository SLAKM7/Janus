import React, { useState, useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';

interface NodeDetailsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  node: any;
  nodeDefinition: any;
}

export const NodeDetailsPanel: React.FC<NodeDetailsPanelProps> = ({
  isOpen,
  onClose,
  node,
  nodeDefinition,
}) => {
  const [parameters, setParameters] = useState<any>({});
  const updateNode = useWorkflowStore((state) => state.updateNode);

  useEffect(() => {
    if (node) {
      setParameters(node.parameters || {});
    }
  }, [node]);

  if (!isOpen || !node) return null;

  const handleParameterChange = (key: string, value: any) => {
    setParameters((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    updateNode({
      id: node.id,
      parameters: {
        ...node.parameters,
        ...parameters
      }
    });
    onClose();
  };

  const renderParameterInput = (key: string, param: any, value: any) => {
    const commonProps = {
      value: value || '',
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => 
        handleParameterChange(key, e.target.value),
      className: 'input',
      placeholder: param.description || key,
    };

    switch (param.type) {
      case 'number':
        return (
          <input
            type="number"
            {...commonProps}
            value={Number(value) || 0}
            onChange={(e) => handleParameterChange(key, Number(e.target.value))}
          />
        );
      case 'boolean':
        return (
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => handleParameterChange(key, e.target.checked)}
          />
        );
      case 'select':
        return (
          <select
            value={value || ''}
            onChange={(e) => handleParameterChange(key, e.target.value)}
            className="input"
          >
            {param.options?.map((option: string) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      default:
        return <input type="text" {...commonProps} />;
    }
  };

  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={e => e.stopPropagation()}>
        <div className="panel-header">
          <h2 className="panel-title">节点详情: {node.type}</h2>
          <button className="btn btn-ghost" onClick={onClose}>✕</button>
        </div>

        <div className="panel-content">
          <div className="form-group">
            <label>节点名称</label>
            <input
              type="text"
              value={parameters.name || ''}
              onChange={(e) => handleParameterChange('name', e.target.value)}
              className="input"
            />
          </div>

          {nodeDefinition?.parameters && (
            <div className="parameters-section">
              <h3>参数设置</h3>
              {Object.entries(nodeDefinition.parameters).map(([key, param]: [string, any]) => (
                <div key={key} className="form-group">
                  <label>{param.displayName || key}</label>
                  {renderParameterInput(key, param, parameters[key])}
                  {param.description && (
                    <small className="input-helper-text">{param.description}</small>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel-footer">
          <button onClick={onClose} className="btn btn-secondary">取消</button>
          <button onClick={handleSave} className="btn btn-primary">保存</button>
        </div>
      </div>
    </div>
  );
};