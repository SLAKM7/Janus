import type { Position } from './index';

export interface NodeType {
  id: string;
  name: string;
  category: NodeCategory;
  description: string;
  implementation: {
    language: string;
    path: string;
  };
  inputs: JSONSchema;
  outputs: JSONSchema;
}

export type NodeCategory = 'action' | 'condition' | 'decorator' | 'trigger';

export interface JSONSchema {
  type: string;
  properties?: Record<string, JSONSchemaProperty>;
  required?: string[];
  title?: string;
  description?: string;
  format?: string;
  items?: JSONSchema;
}

export interface JSONSchemaProperty {
  type: string;
  title?: string;
  description?: string;
  format?: string;
  required?: string[];
  properties?: Record<string, JSONSchemaProperty>;
  items?: JSONSchemaProperty;
}

export interface CanvasNode {
  instanceId: string;
  nodeTypeId: string;
  position: Position;
  data: {
    inputs: Record<string, any>;
    outputs?: Record<string, any>;
  };
  status: 'idle' | 'running' | 'success' | 'error' | 'unimplemented';
}

// 重用通用的Position类型，避免重复定义
export type { Position as RightClickPosition } from './index';