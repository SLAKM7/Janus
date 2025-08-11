/**
 * 端点类型定义
 */

// 端点类型
export type PortType = 'input' | 'output';

// 数据类型
export type DataType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'any' | 'signal';

// 节点类别
export enum NodeCategory {
  TRIGGER = 'trigger',      // 触发器 - 无输入，有输出
  ACTION = 'action',        // 动作 - 有输入，有输出
  CONDITION = 'condition',  // 条件 - 有输入，多输出（分支）
  TRANSFORM = 'transform',  // 转换 - 有输入，有输出
  TERMINATOR = 'terminator', // 终止器 - 有输入，无输出
  AGGREGATOR = 'aggregator', // 聚合器 - 多输入，单输出
  SPLITTER = 'splitter',    // 分割器 - 单输入，多输出
}

// 端口定义
export interface Port {
  id: string;                    // 端点唯一标识
  nodeId: string;                 // 所属节点ID
  type: PortType;                 // 端点类型（输入/输出）
  dataType: DataType;             // 数据类型
  name: string;                   // 端点名称
  label?: string;                 // 显示标签
  required?: boolean;             // 是否必需（仅输入端点）
  multiple?: boolean;             // 是否支持多个连接
  position?: 'left' | 'right' | 'top' | 'bottom'; // 端点位置
  index?: number;                 // 端点顺序索引
  color?: string;                 // 端点颜色
  description?: string;           // 端点描述
}

// 端口定义（用于配置）
export interface PortDefinition {
  id?: string;
  name: string;
  label: string;
  dataType: DataType;
  required?: boolean;
  multiple?: boolean;
  description?: string;
}

// 节点端点配置
export interface NodePorts {
  inputs: Port[];
  outputs: Port[];
}

// 节点端口规则定义
export interface NodePortRules {
  category: NodeCategory;
  constraints: {
    minInputs: number;
    maxInputs: number | null;  // null表示无限制
    minOutputs: number;
    maxOutputs: number | null;
    allowDynamicPorts?: boolean; // 是否允许动态添加端口
  };
  defaultPorts: {
    inputs: PortDefinition[];
    outputs: PortDefinition[];
  };
}

// 连接定义
export interface Connection {
  id: string;                     // 连接唯一标识
  source: {
    nodeId: string;               // 源节点ID
    portId: string;               // 源端点ID
  };
  target: {
    nodeId: string;               // 目标节点ID
    portId: string;               // 目标端点ID
  };
  data?: any;                     // 连接携带的数据
  style?: ConnectionStyle;        // 连接样式
  validated?: boolean;            // 是否已验证
  error?: string;                 // 错误信息
}

// 连接样式
export interface ConnectionStyle {
  stroke?: string;                // 线条颜色
  strokeWidth?: number;           // 线条宽度
  strokeDasharray?: string;       // 虚线样式
  animated?: boolean;             // 是否动画
  curvature?: number;             // 曲线弯曲度
  arrowSize?: number;             // 箭头大小
}

// 验证结果
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

// 执行模型
export interface ExecutionModel {
  nodeId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime?: Date;
  endTime?: Date;
  
  // 并行执行追踪
  parallelExecutions?: {
    outputPortId: string;
    targetNodeId: string;
    status: string;
  }[];
}

// 获取数据类型对应的颜色
export function getDataTypeColor(dataType: DataType): string {
  const colors: Record<DataType, string> = {
    string: '#a8e6cf',
    number: '#ffd3b6',
    boolean: '#ffaaa5',
    object: '#ff8b94',
    array: '#b4a7d6',
    signal: '#ffd700',
    any: '#d7d7d7',
  };
  return colors[dataType] || colors.any;
}