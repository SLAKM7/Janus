import React, { useState } from 'react';
import { JSONSchema, JSONSchemaProperty } from '@/types/nodeTypes';
import { Input } from '@/components/atoms/Input/Input';
import { Select } from '@/components/atoms/Select/Select';
import { Button } from '@/components/atoms/Button/Button';
import { Icon } from '@/components/atoms/Icon/Icon';
import './ParameterEditor.css';

interface ParameterEditorProps {
  schema: JSONSchema;
  onChange: (schema: JSONSchema) => void;
}

interface ParameterRow {
  id: string;
  name: string;
  type: string;
  required: boolean;
  description: string;
  parentId?: string;
  level: number;
}

export const ParameterEditor: React.FC<ParameterEditorProps> = ({ schema, onChange }) => {
  const [parameters, setParameters] = useState<ParameterRow[]>(() => {
    return convertSchemaToParameters(schema);
  });

  const addParameter = (parentId?: string) => {
    const newParam: ParameterRow = {
      id: `param-${Date.now()}`,
      name: '',
      type: 'string',
      required: false,
      description: '',
      parentId,
      level: parentId ? (parameters.find(p => p.id === parentId)?.level || 0) + 1 : 0,
    };
    
    setParameters(prev => [...prev, newParam]);
  };

  const updateParameter = (id: string, updates: Partial<ParameterRow>) => {
    setParameters(prev => 
      prev.map(param => param.id === id ? { ...param, ...updates } : param)
    );
  };

  const removeParameter = (id: string) => {
    setParameters(prev => {
      // Remove the parameter and all its children
      const toRemove = new Set([id]);
      const findChildren = (parentId: string) => {
        parameters.forEach(param => {
          if (param.parentId === parentId) {
            toRemove.add(param.id);
            findChildren(param.id);
          }
        });
      };
      findChildren(id);
      
      return prev.filter(param => !toRemove.has(param.id));
    });
  };

  const handleParameterChange = (id: string, field: keyof ParameterRow, value: any) => {
    updateParameter(id, { [field]: value });
  };

  const handleTypeChange = (id: string, type: string) => {
    const param = parameters.find(p => p.id === id);
    if (!param) return;

    updateParameter(id, { type });

    // If changing to object, add child parameter
    if (type === 'object') {
      addParameter(id);
    } else {
      // Remove children if changing from object
      const children = parameters.filter(p => p.parentId === id);
      children.forEach(child => removeParameter(child.id));
    }
  };

  const convertToSchema = (): JSONSchema => {
    const buildSchema = (parentId?: string): JSONSchema => {
      const children = parameters.filter(p => p.parentId === parentId);
      
      if (children.length === 0) {
        return { type: 'object' };
      }

      const properties: Record<string, JSONSchemaProperty> = {};
      const required: string[] = [];

      children.forEach(child => {
        const property: JSONSchemaProperty = {
          type: child.type,
          title: child.name,
          description: child.description,
        };

        if (child.type === 'object') {
          const childSchema = buildSchema(child.id);
          property.properties = childSchema.properties;
          property.required = childSchema.required;
        } else if (child.type === 'array') {
          property.items = { type: 'string' }; // Default array item type
        }

        properties[child.name || `param_${child.id}`] = property;
        
        if (child.required && child.name) {
          required.push(child.name);
        }
      });

      return {
        type: 'object',
        properties,
        required: required.length > 0 ? required : undefined,
      };
    };

    return buildSchema();
  };

  // Update schema when parameters change
  React.useEffect(() => {
    const newSchema = convertToSchema();
    onChange(newSchema);
  }, [parameters]);

  const renderParameter = (param: ParameterRow) => {
    const children = parameters.filter(p => p.parentId === param.id);
    const hasChildren = children.length > 0;

    return (
      <div key={param.id} className={`parameter-row level-${param.level}`}>
        <div className="parameter-controls">
          <Input
            value={param.name}
            onChange={(e) => handleParameterChange(param.id, 'name', e.target.value)}
            placeholder="参数名"
            className="parameter-name"
          />
          
          <Select
            value={param.type}
            onChange={(e) => handleTypeChange(param.id, e.target.value)}
            className="parameter-type"
          >
            <option value="string">字符串</option>
            <option value="number">数字</option>
            <option value="integer">整数</option>
            <option value="boolean">布尔值</option>
            <option value="array">数组</option>
            <option value="object">对象</option>
          </Select>
          
          <Input
            value={param.description}
            onChange={(e) => handleParameterChange(param.id, 'description', e.target.value)}
            placeholder="描述"
            className="parameter-description"
          />
          
          <div className="parameter-checkbox">
            <label>
              <input
                type="checkbox"
                checked={param.required}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleParameterChange(param.id, 'required', e.target.checked)}
              />
              必需
            </label>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => removeParameter(param.id)}
            className="parameter-remove"
          >
            <Icon name="trash" />
          </Button>
        </div>
        
        {param.type === 'object' && (
          <div className="parameter-children">
            {children.map(child => renderParameter(child))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => addParameter(param.id)}
              className="add-child-button"
            >
              <Icon name="plus" size="sm" /> 添加子属性
            </Button>
          </div>
        )}
      </div>
    );
  };

  const rootParameters = parameters.filter(p => !p.parentId);

  return (
    <div className="parameter-editor">
      <div className="parameters-list">
        {rootParameters.map(renderParameter)}
      </div>
      
      <Button
        variant="secondary"
        size="sm"
        onClick={() => addParameter()}
        className="add-parameter-button"
      >
        <Icon name="plus" size="md" /> 添加参数
      </Button>
    </div>
  );
};

function convertSchemaToParameters(schema: JSONSchema, parentId?: string, level = 0): ParameterRow[] {
  const parameters: ParameterRow[] = [];
  
  if (schema.properties) {
    Object.entries(schema.properties).forEach(([name, prop]) => {
      const id = `param-${Date.now()}-${Math.random()}`;
      const param: ParameterRow = {
        id,
        name,
        type: prop.type || 'string',
        required: schema.required?.includes(name) || false,
        description: prop.description || '',
        parentId,
        level,
      };
      
      parameters.push(param);
      
      if (prop.type === 'object' && prop.properties) {
        const childSchema: JSONSchema = {
          type: 'object',
          properties: prop.properties,
          required: prop.required,
        };
        const children = convertSchemaToParameters(childSchema, id, level + 1);
        parameters.push(...children);
      }
    });
  }
  
  return parameters;
}