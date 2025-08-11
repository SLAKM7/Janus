import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/molecules/Modal/Modal';
import { FormField } from '@/components/molecules/FormField/FormField';
import { ButtonGroup } from '@/components/molecules/ButtonGroup/ButtonGroup';
import { Input } from '@/components/atoms/Input/Input';
import { Button } from '@/components/atoms/Button/Button';
import { Select } from '@/components/atoms/Select/Select';
import type { Node } from '@/types';
import './NodeDetailsPanel.css';

interface NodeDetailsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  node: Node | null;
  nodeDefinition: any | null;
  onSave: (updatedNode: Node) => void;
}

export const NodeDetailsPanel: React.FC<NodeDetailsPanelProps> = ({
  isOpen,
  onClose,
  node,
  nodeDefinition,
  onSave,
}) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (node) {
      setFormData({
        name: node.parameters?.name || node.type,
        ...node.parameters
      });
    }
  }, [node]);

  if (!isOpen || !node) {
    return null;
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Validate required fields from node definition
    if (nodeDefinition?.inputs) {
      nodeDefinition.inputs.forEach((input: any) => {
        if (input.required && !formData[input.name]) {
          newErrors[input.name] = `${input.label || input.name} 是必填项`;
        }
      });
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    const updatedNode: Node = {
      ...node,
      parameters: { ...formData }
    };
    
    onSave(updatedNode);
    onClose();
  };

  const renderParameterField = (param: any) => {
    const value = formData[param.name] || param.default || '';
    
    switch (param.type) {
      case 'select':
        return (
          <FormField
            key={param.name}
            label={param.label || param.name}
            required={param.required}
            hint={param.description}
            error={errors[param.name]}
          >
            <Select
              value={value}
              onChange={(e) => handleInputChange(param.name, e.target.value)}
            >
              <option value="">请选择</option>
              {param.options?.map((option: any) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
        );
      
      case 'number':
        return (
          <FormField
            key={param.name}
            label={param.label || param.name}
            required={param.required}
            hint={param.description}
            error={errors[param.name]}
          >
            <Input
              type="number"
              value={value}
              onChange={(e) => handleInputChange(param.name, parseFloat(e.target.value) || 0)}
              min={param.min}
              max={param.max}
              step={param.step}
            />
          </FormField>
        );
      
      case 'boolean':
        return (
          <FormField
            key={param.name}
            label={param.label || param.name}
            required={param.required}
            hint={param.description}
            error={errors[param.name]}
          >
            <Select
              value={value.toString()}
              onChange={(e) => handleInputChange(param.name, e.target.value === 'true')}
            >
              <option value="true">是</option>
              <option value="false">否</option>
            </Select>
          </FormField>
        );
      
      case 'textarea':
        return (
          <FormField
            key={param.name}
            label={param.label || param.name}
            required={param.required}
            hint={param.description}
            error={errors[param.name]}
          >
            <textarea
              className="form-textarea"
              value={value}
              onChange={(e) => handleInputChange(param.name, e.target.value)}
              rows={param.rows || 3}
              placeholder={param.placeholder}
            />
          </FormField>
        );
      
      default:
        return (
          <FormField
            key={param.name}
            label={param.label || param.name}
            required={param.required}
            hint={param.description}
            error={errors[param.name]}
          >
            <Input
              type="text"
              value={value}
              onChange={(e) => handleInputChange(param.name, e.target.value)}
              placeholder={param.placeholder}
            />
          </FormField>
        );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`编辑节点: ${node.parameters?.name || node.type}`}
      size="medium"
      className="node-details-panel"
    >
      <div className="node-details-panel__content">
        {/* 基本信息 */}
        <div className="node-details-panel__section">
          <h3 className="node-details-panel__section-title">基本信息</h3>
          
          <FormField label="节点ID" hint="节点的唯一标识符（只读）">
            <Input value={node.id} disabled />
          </FormField>
          
          <FormField label="节点类型" hint="节点的类型（只读）">
            <Input value={node.type} disabled />
          </FormField>
          
          <FormField 
            label="节点名称" 
            hint="节点的显示名称"
            error={errors.name}
          >
            <Input
              value={formData.name || ''}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="输入节点名称"
            />
          </FormField>
        </div>

        {/* 参数配置 */}
        {nodeDefinition?.inputs && nodeDefinition.inputs.length > 0 && (
          <div className="node-details-panel__section">
            <h3 className="node-details-panel__section-title">参数配置</h3>
            {nodeDefinition.inputs.map((param: any) => renderParameterField(param))}
          </div>
        )}

        {/* 如果没有定义，显示原始参数 */}
        {!nodeDefinition && Object.keys(node.parameters || {}).length > 0 && (
          <div className="node-details-panel__section">
            <h3 className="node-details-panel__section-title">参数</h3>
            {Object.entries(node.parameters || {}).map(([key, value]) => (
              <FormField key={key} label={key}>
                <Input
                  value={formData[key] || ''}
                  onChange={(e) => handleInputChange(key, e.target.value)}
                />
              </FormField>
            ))}
          </div>
        )}
      </div>

      <div className="node-details-panel__footer">
        <ButtonGroup align="space-between">
          <Button 
            variant="danger" 
            onClick={() => {
              if (confirm('确定要删除这个节点吗？')) {
                // Handle delete
                onClose();
              }
            }}
          >
            删除节点
          </Button>
          
          <ButtonGroup>
            <Button variant="secondary" onClick={onClose}>
              取消
            </Button>
            <Button variant="primary" onClick={handleSave}>
              保存更改
            </Button>
          </ButtonGroup>
        </ButtonGroup>
      </div>
    </Modal>
  );
};