import React, { useState } from 'react';
import { useNodeManagementStore } from '@/store/nodeManagementStore';
import { NodeType, NodeCategory, JSONSchema } from '@/types/nodeTypes';
import { Modal } from '@/components/molecules/Modal/Modal';
import { Input } from '@/components/atoms/Input/Input';
import { Select } from '@/components/atoms/Select/Select';
import { Button } from '@/components/atoms/Button/Button';
import { ParameterEditor } from '@/components/organisms/ParameterEditor/ParameterEditor';
import { NodeTypeService } from '@/services/NodeTypeService';
import './NewNodeTypeModal.css';

interface FormData {
  name: string;
  category: NodeCategory;
  description: string;
  language: string;
  inputs: JSONSchema;
  outputs: JSONSchema;
}

export const NewNodeTypeModal: React.FC = () => {
  const { newNodeTypeModal, closeNewNodeTypeModal, addNodeType, openImplementPromptModal } = useNodeManagementStore();
  
  const [formData, setFormData] = useState<FormData>({
    name: '',
    category: 'action',
    description: '',
    language: 'go',
    inputs: { type: 'object', properties: {}, required: [] },
    outputs: { type: 'object', properties: {}, required: [] },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = '节点名称不能为空';
    }
    if (!formData.description.trim()) {
      newErrors.description = '节点描述不能为空';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      // Create node type
      const nodeType: NodeType = {
        id: NodeTypeService.generateNodeTypeId(),
        name: formData.name,
        category: formData.category,
        description: formData.description,
        implementation: {
          language: formData.language,
          path: NodeTypeService.generateImplementationPath(formData.name, formData.category, formData.language),
        },
        inputs: formData.inputs,
        outputs: formData.outputs,
      };

      // Save node type
      await NodeTypeService.saveNodeType(nodeType);
      addNodeType(nodeType);
      
      closeNewNodeTypeModal();
      
      // Reset form
      setFormData({
        name: '',
        category: 'action',
        description: '',
        language: 'go',
        inputs: { type: 'object', properties: {}, required: [] },
        outputs: { type: 'object', properties: {}, required: [] },
      });
      setErrors({});
      
      // Show implementation prompt
      openImplementPromptModal(nodeType.id);
      
    } catch (error) {
      console.error('Failed to create node type:', error);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleSchemaChange = (type: 'inputs' | 'outputs', schema: JSONSchema) => {
    setFormData(prev => ({ ...prev, [type]: schema }));
  };

  return (
    <Modal
      isOpen={newNodeTypeModal.isOpen}
      onClose={closeNewNodeTypeModal}
      title="创建新节点类型"
      className="new-node-type-modal"
    >
      <form onSubmit={handleSubmit} className="new-node-type-form">
        <div className="form-section">
          <h4>基本信息</h4>
          <div className="form-group">
            <label>节点名称 *</label>
            <Input
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="例如：发送邮件"
              error={errors.name}
            />
          </div>

          <div className="form-group">
            <label>节点类型 *</label>
            <Select
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value)}
            >
              <option value="action">动作 (Action)</option>
              <option value="condition">条件 (Condition)</option>
              <option value="decorator">装饰器 (Decorator)</option>
              <option value="trigger">触发器 (Trigger)</option>
            </Select>
          </div>

          <div className="form-group">
            <label>描述 *</label>
            <Input
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="节点功能的详细描述"
              error={errors.description}
            />
          </div>

          <div className="form-group">
            <label>实现语言</label>
            <Select
              value={formData.language}
              onChange={(e) => handleInputChange('language', e.target.value)}
            >
              <option value="go">Go</option>
              <option value="typescript">TypeScript</option>
            </Select>
          </div>
        </div>

        <div className="form-section">
          <h4>输入参数</h4>
          <ParameterEditor
            schema={formData.inputs}
            onChange={(schema) => handleSchemaChange('inputs', schema)}
          />
        </div>

        <div className="form-section">
          <h4>输出参数</h4>
          <ParameterEditor
            schema={formData.outputs}
            onChange={(schema) => handleSchemaChange('outputs', schema)}
          />
        </div>

        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={closeNewNodeTypeModal}>
            取消
          </Button>
          <Button type="submit" variant="primary">
            创建节点类型
          </Button>
        </div>
      </form>
    </Modal>
  );
};