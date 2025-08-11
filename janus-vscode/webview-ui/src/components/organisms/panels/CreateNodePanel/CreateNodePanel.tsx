import React, { useState, useEffect, useCallback } from 'react';
import { vscode } from '@/lib/vscode';
import { ThemedModal } from '@/components/molecules/Modal/ThemedModal';
import { FormField } from '@/components/molecules/FormField/FormField';
import { Input } from '@/components/atoms/Input/Input';
import { Select } from '@/components/atoms/Select/Select';
import { Button } from '@/components/atoms/Button/Button';
import { Icon, NodeIcon, ParamTypeIcon } from '@/components/atoms/Icon/Icon';
import { NODE_TYPE_ICONS, PARAM_TYPE_ICONS, UI_ICONS, PANEL_ICONS } from '@/constants/icons';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import type { Parameter } from '@/types';
import './CreateNodePanel.css';

interface CreateNodePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NodeTypeOption {
  value: string;
  label: string;
  icon: string;
  description: string;
  color: string;
}

const NODE_TYPES: NodeTypeOption[] = [
  {
    value: 'trigger',
    label: '触发节点',
    icon: NODE_TYPE_ICONS.trigger,
    description: '启动和触发工作流',
    color: '#00b894'
  },
  {
    value: 'action',
    label: '行为节点',
    icon: NODE_TYPE_ICONS.action,
    description: '执行具体操作和任务',
    color: '#0984e3'
  },
  {
    value: 'transform',
    label: '转换节点',
    icon: NODE_TYPE_ICONS.data,
    description: '数据处理和转换',
    color: '#6c5ce7'
  },
  {
    value: 'condition',
    label: '条件节点',
    icon: NODE_TYPE_ICONS.logic,
    description: '条件判断和分支逻辑',
    color: '#fdcb6e'
  },
  {
    value: 'terminator',
    label: '终止节点',
    icon: NODE_TYPE_ICONS.decorator,
    description: '结束工作流执行',
    color: '#e17055'
  },
  {
    value: 'custom',
    label: '自定义节点',
    icon: NODE_TYPE_ICONS.integration,
    description: '自定义功能节点',
    color: '#95a5a6'
  }
];

// 预定义的图标选项
const NODE_ICONS = [
  '▶️', '⏸️', '⏹️', '⏰', '🔄', '🔀', '🔁',
  '📧', '📨', '📤', '📥', '📁', '📂', '💾',
  '🌐', '🔗', '🔌', '🔑', '🔒', '🔓', '⚙️',
  '🛠️', '🔧', '⚡', '💡', '🎯', '📊', '📈',
  '✅', '❌', '⚠️', '❓', '❗', '🏁', '🚀',
  '🗄️', '📝', '🔍', '🔎', '📌', '🎨', '🖊️'
];

// 预定义的颜色选项
const NODE_COLORS = [
  '#00b894', '#00cec9', '#0984e3', '#74b9ff',
  '#6c5ce7', '#a29bfe', '#fd79a8', '#e17055',
  '#fdcb6e', '#ffeaa7', '#55a3ff', '#48dbfb',
  '#ff6b9d', '#c44569', '#f9ca24', '#f0932b',
  '#eb4d4b', '#6ab04c', '#95a5a6', '#535c68'
];

interface NodeParameter {
  name: string;
  dataType: string;
  required?: boolean;
  default?: any;
  description?: string;
}

interface ParameterCardProps {
  parameter: NodeParameter;
  index: number;
  onChange: (field: keyof NodeParameter, value: any) => void;
  onRemove: () => void;
  canRemove: boolean;
}

const ParameterCard: React.FC<ParameterCardProps> = ({ parameter, index, onChange, onRemove, canRemove }) => {
  const parameterTypes = [
    { value: 'string', label: '字符串', icon: PARAM_TYPE_ICONS.string, color: '#74b9ff' },
    { value: 'number', label: '数字', icon: PARAM_TYPE_ICONS.number, color: '#00b894' },
    { value: 'boolean', label: '布尔值', icon: PARAM_TYPE_ICONS.boolean, color: '#fdcb6e' },
    { value: 'object', label: '对象', icon: PARAM_TYPE_ICONS.object, color: '#e17055' },
    { value: 'array', label: '数组', icon: PARAM_TYPE_ICONS.array, color: '#a29bfe' },
    { value: 'any', label: '任意类型', icon: PARAM_TYPE_ICONS.any, color: '#636e72' }
  ];

  // 验证参数名称（只允许字母、数字、下划线，且不能以数字开头）
  const validateParameterName = (value: string) => {
    // 移除非法字符
    const cleaned = value.replace(/[^a-zA-Z0-9_]/g, '');
    // 如果以数字开头，移除开头的数字
    const final = cleaned.replace(/^[0-9]+/, '');
    return final;
  };

  return (
    <div className="parameter-card-compact">
      <div className="parameter-card-compact__content">
        <div className="parameter-index-compact">#{index + 1}</div>
        
        <div className="parameter-field parameter-name-field">
          <div className="modern-input-group">
            <Input
              value={parameter.name}
              onChange={(e) => {
                const validatedName = validateParameterName(e.target.value);
                onChange('name', validatedName);
              }}
              placeholder="参数名称"
              className="modern-input compact"
              title="只能包含字母、数字和下划线，不能以数字开头"
            />
            <Icon name="tag" size="sm" className="input-icon" />
          </div>
        </div>


        <div className="parameter-field parameter-type-field">
          <div className="type-selector-compact">
            <Select
              value={parameter.dataType}
              onChange={(e) => onChange('dataType', e.target.value)}
              className="modern-select compact"
            >
              {parameterTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="parameter-field parameter-required-field">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={parameter.required || false}
              onChange={(e) => onChange('required', e.target.checked)}
            />
            <span>必填</span>
          </label>
        </div>

        <div className="parameter-field parameter-desc-field">
          <div className="modern-input-group">
            <Input
              value={parameter.description || ''}
              onChange={(e) => onChange('description', e.target.value)}
              placeholder="参数描述"
              className="modern-input compact"
            />
            <Icon name="edit" size="sm" className="input-icon" />
          </div>
        </div>

        {canRemove && (
          <button className="parameter-remove-compact" onClick={onRemove}>
            <Icon name="remove" size="sm" />
          </button>
        )}
      </div>
    </div>
  );
};

const initialParameter: NodeParameter = { name: '', dataType: 'string', required: false, description: '' };

export const CreateNodePanel: React.FC<CreateNodePanelProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nodeType, setNodeType] = useState('');
  const [nodeIcon, setNodeIcon] = useState('');
  const [nodeColor, setNodeColor] = useState('#0984e3');
  const [inputs, setInputs] = useState<NodeParameter[]>([{ ...initialParameter }]);
  const [outputs, setOutputs] = useState<NodeParameter[]>([{ ...initialParameter }]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const { confirm } = useConfirmationDialog();

  // Track changes to detect unsaved modifications
  const checkForChanges = useCallback(() => {
    const hasChanges = !!(
      name.trim() || 
      description.trim() || 
      nodeType.trim() ||
      inputs.some(input => input.name.trim() || input.description?.trim()) ||
      outputs.some(output => output.name.trim() || output.description?.trim())
    );
    setHasUnsavedChanges(hasChanges);
  }, [name, description, nodeType, inputs, outputs]);

  useEffect(() => {
    checkForChanges();
  }, [checkForChanges]);

  const handleCloseWithConfirmation = async () => {
    if (hasUnsavedChanges) {
      const shouldClose = await confirm({
        title: '未保存的更改',
        message: '您有未保存的更改。确定要关闭而不保存吗？',
        confirmText: '放弃更改',
        cancelText: '继续编辑',
        type: 'warning'
      });
      
      if (shouldClose) {
        resetForm();
        onClose();
      }
    } else {
      onClose();
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setNodeType('');
    setNodeIcon('');
    setNodeColor('#0984e3');
    setInputs([{...initialParameter}]);
    setOutputs([{...initialParameter}]);
    setErrors({});
    setHasUnsavedChanges(false);
  };

  const validateNodeName = (value: string): string | null => {
    if (!value || value.length === 0) {
      return '节点名称不能为空';
    }
    
    if (/^\d/.test(value)) {
      return '节点名称不能以数字开头';
    }
    
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) {
      return '节点名称只能包含字母、数字和下划线';
    }
    
    if (value.length > 50) {
      return '节点名称不能超过50个字符';
    }
    
    // 检查保留名称
    const RESERVED_NAMES = [
      'node', 'Node', 'edge', 'Edge', 'connection', 'Connection',
      'workflow', 'Workflow', 'graph', 'Graph',
      'input', 'output', 'Input', 'Output',
      'true', 'false', 'null', 'undefined',
      'if', 'else', 'for', 'while', 'switch', 'case',
      'function', 'return', 'var', 'let', 'const',
      'class', 'interface', 'type', 'enum'
    ];
    
    if (RESERVED_NAMES.includes(value)) {
      return `"${value}" 是保留名称，不能使用`;
    }
    
    return null;
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    const nameError = validateNodeName(name);
    if (nameError) {
      newErrors.name = nameError;
    }
    
    if (!nodeType.trim()) {
      newErrors.nodeType = '节点类型必须选择';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleParameterChange = (
    listType: 'inputs' | 'outputs',
    index: number,
    field: keyof NodeParameter,
    value: any
  ) => {
    const updater = listType === 'inputs' ? setInputs : setOutputs;
    updater(prev => {
      const newList = [...prev];
      newList[index] = { ...newList[index], [field]: value };
      return newList;
    });
  };

  const addParameter = (listType: 'inputs' | 'outputs') => {
    const updater = listType === 'inputs' ? setInputs : setOutputs;
    updater(prev => [...prev, { ...initialParameter }]);
  };

  const removeParameter = (listType: 'inputs' | 'outputs', index: number) => {
    const updater = listType === 'inputs' ? setInputs : setOutputs;
    updater(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    const nodeDefinition = {
      name,
      description,
      category: nodeType,
      icon: nodeIcon || undefined,
      color: nodeColor || undefined,
      inputs: inputs.filter(p => p.name.trim() !== '').map(input => ({
        name: input.name,
        dataType: input.dataType,
        required: input.required || false,
        default: input.default,
        description: input.description
      })),
      outputs: outputs.filter(p => p.name.trim() !== '').map(output => ({
        name: output.name,
        dataType: output.dataType,
        description: output.description
      })),
    };

    vscode.postMessage({
      command: 'createNodeDefinition',
      data: nodeDefinition,
    });

    // Template generation is now handled automatically in createNodeDefinition
    // No need to send a separate generateNodeTemplates message

    // Reset form
    resetForm();
    onClose();
  };

  const renderParameterSection = (listType: 'inputs' | 'outputs') => {
    const list = listType === 'inputs' ? inputs : outputs;
    const config = {
      inputs: {
        title: '输入参数',
        icon: PANEL_ICONS.import,
        color: '#74b9ff',
        description: '定义节点执行时需要的输入数据'
      },
      outputs: {
        title: '输出参数',
        icon: PANEL_ICONS.export,
        color: '#00b894',
        description: '定义节点执行后产生的输出数据'
      }
    }[listType];

    return (
      <div className="parameter-section-modern">
        <div className="parameter-section__header-modern">
          <div className="parameter-section__info">
            <div 
              className="parameter-section__icon-modern" 
              style={{ '--section-color': config.color } as React.CSSProperties}
            >
              {config.icon}
            </div>
            <div>
              <h3 className="parameter-section__title-modern">{config.title}</h3>
              <p className="parameter-section__description-modern">{config.description}</p>
            </div>
          </div>
          <div className="parameter-section__stats">
            <span className="parameter-count">{list.length} 个参数</span>
          </div>
        </div>

        <div className="parameter-list-modern">
          <div className="parameter-list-header">
            <div className="header-field header-index">#</div>
            <div className="header-field header-name">参数名称</div>
            <div className="header-field header-type">数据类型</div>
            <div className="header-field header-desc">描述</div>
            <div className="header-field header-actions">操作</div>
          </div>
          
          {list.map((param, index) => (
            <ParameterCard
              key={index}
              parameter={param}
              index={index}
              onChange={(field, value) => handleParameterChange(listType, index, field, value)}
              onRemove={() => removeParameter(listType, index)}
              canRemove={list.length > 1}
            />
          ))}
          
          <div className="add-parameter-card-compact" onClick={() => addParameter(listType)}>
            <div className="add-parameter-content-compact">
              <Icon name="add" size="sm" className="add-parameter-icon-compact" />
              <span className="add-parameter-text-compact">添加{config.title.replace('参数', '')}参数</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <ThemedModal
      isOpen={isOpen}
      onClose={handleCloseWithConfirmation}
      title="创建新节点类型"
      size="extraLarge"
      className="create-node-panel-modern"
    >
      <div className="create-node-wrapper">
        <div className="create-node-content">
          {/* 基本信息区域 */}
          <div className="node-info-section">
            <div className="section-header">
              <div className="section-icon">
                <Icon name="settings" size="xl" />
              </div>
              <div className="section-info">
                <h2 className="section-title">节点基本信息</h2>
                <p className="section-description">设置节点的名称、类型和描述</p>
              </div>
            </div>

            <div className="node-info-grid">
              <FormField label="节点名称" required error={errors.name}>
                <div className="modern-input-group">
                  <Input
                    value={name}
                    onChange={(e) => {
                      const value = e.target.value;
                      // 只允许输入字母、数字和下划线
                      const filtered = value.replace(/[^a-zA-Z0-9_]/g, '');
                      setName(filtered);
                      
                      // 实时验证
                      const error = validateNodeName(filtered);
                      if (error) {
                        setErrors({ ...errors, name: error });
                      } else if (errors.name) {
                        setErrors({ ...errors, name: '' });
                      }
                    }}
                    placeholder="例如: SendEmail, DataProcessor"
                    className="modern-input"
                  />
                  <Icon name="tag" size="sm" className="input-icon" />
                </div>
                <div className="field-hint">只能包含字母、数字和下划线，且不能以数字开头</div>
              </FormField>

              <FormField label="节点描述">
                <div className="modern-input-group">
                  <Input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="描述这个节点的功能和用途"
                    className="modern-input"
                  />
                  <Icon name="edit" size="sm" className="input-icon" />
                </div>
              </FormField>
            </div>

            {/* 节点类型选择 */}
            <FormField label="节点类型" required error={errors.nodeType}>
              <div className="node-type-grid">
                {NODE_TYPES.map(type => (
                  <div
                    key={type.value}
                    className={`node-type-card ${nodeType === type.value ? 'active' : ''}`}
                    onClick={() => {
                      setNodeType(type.value);
                      setNodeColor(type.color); // 自动设置对应的颜色
                      if (errors.nodeType) setErrors({ ...errors, nodeType: '' });
                    }}
                    style={{ '--type-color': type.color } as React.CSSProperties}
                  >
                    <div className="node-type-icon">{type.icon}</div>
                    <div className="node-type-info">
                      <h4 className="node-type-name">{type.label}</h4>
                      <p className="node-type-description">{type.description}</p>
                    </div>
                    {nodeType === type.value && (
                      <div className="node-type-check">
                        <Icon name="check" size="sm" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </FormField>

            {/* 图标和颜色选择 */}
            <div className="node-customization-section">
              <FormField label="节点图标（可选）">
                <div className="icon-selector-grid">
                  <div 
                    className={`icon-option ${!nodeIcon ? 'selected' : ''}`}
                    onClick={() => setNodeIcon('')}
                    title="不使用图标"
                  >
                    <span className="icon-none">无</span>
                  </div>
                  {NODE_ICONS.map(icon => (
                    <div
                      key={icon}
                      className={`icon-option ${nodeIcon === icon ? 'selected' : ''}`}
                      onClick={() => setNodeIcon(icon)}
                      title={icon}
                    >
                      <span className="icon-emoji">{icon}</span>
                    </div>
                  ))}
                </div>
                <Input
                  value={nodeIcon}
                  onChange={(e) => setNodeIcon(e.target.value)}
                  placeholder="或输入自定义emoji/图标"
                  className="modern-input icon-custom-input"
                />
              </FormField>

              <FormField label="节点颜色">
                <div className="color-selector-grid">
                  {NODE_COLORS.map(color => (
                    <div
                      key={color}
                      className={`color-option ${nodeColor === color ? 'selected' : ''}`}
                      onClick={() => setNodeColor(color)}
                      style={{ backgroundColor: color }}
                      title={color}
                    >
                      {nodeColor === color && <Icon name="check" size="sm" />}
                    </div>
                  ))}
                </div>
                <div className="color-custom-input-group">
                  <input
                    type="color"
                    value={nodeColor}
                    onChange={(e) => setNodeColor(e.target.value)}
                    className="color-picker"
                  />
                  <Input
                    value={nodeColor}
                    onChange={(e) => setNodeColor(e.target.value)}
                    placeholder="#000000"
                    className="modern-input color-hex-input"
                  />
                  <div 
                    className="color-preview"
                    style={{ backgroundColor: nodeColor }}
                  />
                </div>
              </FormField>
            </div>
          </div>

          {/* 参数配置区域 */}
          <div className="parameters-section">
            <div className="section-header">
              <div className="section-icon">
                <Icon name="settings" size="xl" />
              </div>
              <div className="section-info">
                <h2 className="section-title">参数配置</h2>
                <p className="section-description">定义节点的输入和输出参数</p>
              </div>
            </div>

            <div className="parameters-vertical">
              {renderParameterSection('inputs')}
              {renderParameterSection('outputs')}
            </div>
          </div>
        </div>

        <div className="create-node-footer">
          <div className="footer-actions">
            <Button 
              variant="primary" 
              onClick={handleSave} 
              className="action-button primary"
              disabled={!hasUnsavedChanges || !name.trim() || !nodeType.trim()}
            >
              <Icon name="star" size="sm" className="button-icon" />
              创建节点
            </Button>
          </div>
        </div>
      </div>
    </ThemedModal>
  );
};