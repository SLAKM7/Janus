import React, { useState, useEffect } from 'react';
import type { Node, NodeDefinition, Parameter } from '@/types';
import { vscode } from '@/lib/vscode';
import { useWorkflowStore } from '@/store/workflowStore';
import './NodeDetailsPanel.css';

interface NodeDetailsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  node: Node | null;
  nodeDefinition: NodeDefinition | null;
  onSave: (updatedNode: Node) => void;
}

export const NodeDetailsPanel: React.FC<NodeDetailsPanelProps> = ({
  isOpen,
  onClose,
  node,
  nodeDefinition,
  onSave,
}) => {
  const [nodeData, setNodeData] = useState<Node | null>(null);
  const [previousNodeData, setPreviousNodeData] = useState<any>(null);

  useEffect(() => {
    if (node) {
      setNodeData({ ...node });
      // 请求上一个节点的数据
      vscode.postMessage({
        command: 'getPreviousNodeData',
        data: { nodeId: node.id }
      });
    }
  }, [node, isOpen]);

  useEffect(() => {
    const handleMessage = (message: any) => {
      if (message.command === 'previousNodeDataResponse') {
        setPreviousNodeData(message.data);
      }
    };

    const removeListener = vscode.addMessageListener(handleMessage);
    return removeListener;
  }, []);

  if (!isOpen || !node || !nodeDefinition || !nodeData) {
    return null;
  }

  const handleSave = () => {
    if (nodeData) {
      onSave(nodeData);
      onClose();
    }
  };

  const handleParameterChange = (paramName: string, value: any) => {
    setNodeData(prev => prev ? {
      ...prev,
      parameters: {
        ...prev.parameters,
        [paramName]: value
      }
    } : null);
  };

  const handleTestPreviousNode = () => {
    vscode.postMessage({
      command: 'executePreviousNode',
      data: { nodeId: node.id }
    });
  };

  const handleExportNode = () => {
    if (!nodeDefinition) return;
    
    vscode.postMessage({
      command: 'exportNodeTemplate',
      data: {
        nodeDefinition: nodeDefinition,
        node: nodeData
      }
    });
  };

  const renderParameterInput = (param: Parameter, value: any) => {
    const commonStyle = {
      width: '100%',
      padding: 'var(--janus-space-s)',
      borderRadius: 'var(--janus-radius-m)',
      border: '1px solid var(--janus-color-border-default)',
      backgroundColor: 'var(--janus-color-background-input)',
      color: 'var(--janus-color-text-primary)',
    };

    switch (param.type) {
      case 'string':
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            placeholder={param.description}
            style={commonStyle}
          />
        );
      case 'number':
        return (
          <input
            type="number"
            value={value || ''}
            onChange={(e) => handleParameterChange(param.name, parseFloat(e.target.value) || 0)}
            placeholder={param.description}
            style={commonStyle}
          />
        );
      case 'boolean':
        return (
          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--janus-space-s)' }}>
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => handleParameterChange(param.name, e.target.checked)}
            />
            {param.description}
          </label>
        );
      case 'select':
        return (
          <select
            value={value || ''}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            style={commonStyle}
          >
            <option value="">请选择...</option>
            {/* TODO: 从参数定义中获取选项 */}
          </select>
        );
      case 'textarea':
        return (
          <textarea
            value={value || ''}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            placeholder={param.description}
            rows={4}
            style={{...commonStyle, resize: 'vertical'}}
          />
        );
      default:
        return (
          <input
            type="text"
            value={JSON.stringify(value) || ''}
            onChange={(e) => {
              try {
                const parsedValue = JSON.parse(e.target.value);
                handleParameterChange(param.name, parsedValue);
              } catch {
                handleParameterChange(param.name, e.target.value);
              }
            }}
            placeholder={param.description}
            style={commonStyle}
          />
        );
    }
  };

  return (
    <div className="panel-overlay" onClick={onClose}>
      <div 
        className="panel" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: '800px', 
          maxHeight: '90vh', 
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <h2>{nodeData.parameters.name || nodeData.type} - 节点详情</h2>
        
        <div style={{ display: 'flex', gap: 'var(--janus-space-l)', flex: 1 }}>
          {/* 左侧：参数配置 */}
          <div style={{ flex: 1 }}>
            <h3>参数配置</h3>
            
            <div className="form-group">
              <label htmlFor="nodeName">节点名称</label>
              <input
                type="text"
                id="nodeName"
                value={nodeData.parameters.name || ''}
                onChange={(e) => handleParameterChange('name', e.target.value)}
                placeholder="节点显示名称"
                style={{
                  width: '100%',
                  padding: 'var(--janus-space-s)',
                  borderRadius: 'var(--janus-radius-m)',
                  border: '1px solid var(--janus-color-border-default)',
                  backgroundColor: 'var(--janus-color-background-input)',
                  color: 'var(--janus-color-text-primary)',
                }}
              />
            </div>

            {nodeDefinition.inputs.map(input => (
              <div key={input.name} className="form-group">
                <label htmlFor={input.name}>
                  {input.description}
                  {input.name === 'required' && <span style={{ color: 'var(--janus-color-functional-danger)' }}>*</span>}
                </label>
                {renderParameterInput(input, nodeData.parameters[input.name])}
              </div>
            ))}
          </div>

          {/* 右侧：上一节点数据预览 */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--janus-space-m)' }}>
              <h3>上一节点数据</h3>
              <button
                onClick={handleTestPreviousNode}
                style={{
                  background: 'var(--janus-color-accent-primary)',
                  border: 'none',
                  padding: 'var(--janus-space-s)',
                  borderRadius: 'var(--janus-radius-m)',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                执行上一节点
              </button>
            </div>
            
            <div 
              style={{
                background: 'var(--janus-color-background-canvas)',
                border: '1px solid var(--janus-color-border-default)',
                borderRadius: 'var(--janus-radius-m)',
                padding: 'var(--janus-space-m)',
                maxHeight: '400px',
                overflowY: 'auto',
                fontFamily: 'var(--janus-font-family-mono, monospace)',
                fontSize: '12px'
              }}
            >
              {previousNodeData ? (
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  {JSON.stringify(previousNodeData, null, 2)}
                </pre>
              ) : (
                <div style={{ 
                  color: 'var(--janus-color-text-secondary)',
                  fontStyle: 'italic',
                  textAlign: 'center',
                  padding: 'var(--janus-space-xl)'
                }}>
                  暂无数据，点击"执行上一节点"获取数据
                </div>
              )}
            </div>

            {/* 输出预览 */}
            <h4 style={{ marginTop: 'var(--janus-space-l)', marginBottom: 'var(--janus-space-m)' }}>预期输出</h4>
            <div style={{ fontSize: '12px', color: 'var(--janus-color-text-secondary)' }}>
              {nodeDefinition.outputs.map(output => (
                <div key={output.name} style={{ marginBottom: 'var(--janus-space-s)' }}>
                  <strong>{output.name}</strong> ({output.type}): {output.description}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel-buttons" style={{ marginTop: 'var(--janus-space-l)' }}>
          <button onClick={onClose} className="secondary">取消</button>
          <button 
            onClick={handleExportNode}
            style={{
              background: 'var(--janus-color-accent-secondary, #6366f1)',
              border: 'none',
              padding: 'var(--janus-space-s) var(--janus-space-l)',
              borderRadius: 'var(--janus-radius-m)',
              color: 'white',
              cursor: 'pointer',
              fontSize: 'var(--janus-font-size-m)',
              fontWeight: 'var(--janus-font-weight-medium)'
            }}
          >
            导出模板
          </button>
          <button onClick={handleSave} className="primary">保存更改</button>
        </div>
      </div>
    </div>
  );
};