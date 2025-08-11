/**
 * 节点端口规则配置
 */

import { NodeCategory, NodePortRules, PortDefinition } from '@/types/port';

// 触发器节点规则
export const triggerNodeRules: NodePortRules = {
  category: NodeCategory.TRIGGER,
  constraints: {
    minInputs: 0,
    maxInputs: 0,        // 触发器不能有输入
    minOutputs: 1,
    maxOutputs: null,    // 可以有多个输出（并行触发）
    allowDynamicPorts: true,
  },
  defaultPorts: {
    inputs: [],          // 无输入端口
    outputs: [
      {
        name: 'output',
        label: '触发输出',
        dataType: 'any',
        description: '触发事件数据'
      }
    ]
  }
};

// 动作节点规则
export const actionNodeRules: NodePortRules = {
  category: NodeCategory.ACTION,
  constraints: {
    minInputs: 1,        // 至少一个输入
    maxInputs: null,     // 可以有多个输入
    minOutputs: 1,       // 至少一个输出
    maxOutputs: null,    // 可以有多个输出（并行后续）
    allowDynamicPorts: true,
  },
  defaultPorts: {
    inputs: [
      {
        name: 'input',
        label: '输入',
        dataType: 'any',
        required: true
      }
    ],
    outputs: [
      {
        name: 'output',
        label: '输出',
        dataType: 'any'
      }
    ]
  }
};

// 条件节点规则
export const conditionNodeRules: NodePortRules = {
  category: NodeCategory.CONDITION,
  constraints: {
    minInputs: 1,
    maxInputs: null,
    minOutputs: 2,       // 至少两个输出（true/false）
    maxOutputs: null,    // 可以有多个分支
    allowDynamicPorts: true,
  },
  defaultPorts: {
    inputs: [
      {
        name: 'input',
        label: '输入数据',
        dataType: 'any',
        required: true
      }
    ],
    outputs: [
      {
        name: 'true',
        label: '条件为真',
        dataType: 'any'
      },
      {
        name: 'false',
        label: '条件为假',
        dataType: 'any'
      }
    ]
  }
};

// 终止器节点规则
export const terminatorNodeRules: NodePortRules = {
  category: NodeCategory.TERMINATOR,
  constraints: {
    minInputs: 1,
    maxInputs: null,     // 可以接收多个输入
    minOutputs: 0,
    maxOutputs: 0,       // 终止器不能有输出
    allowDynamicPorts: false,
  },
  defaultPorts: {
    inputs: [
      {
        name: 'input',
        label: '输入',
        dataType: 'any',
        required: true
      }
    ],
    outputs: []          // 无输出端口
  }
};

// 聚合器节点规则
export const aggregatorNodeRules: NodePortRules = {
  category: NodeCategory.AGGREGATOR,
  constraints: {
    minInputs: 2,        // 至少两个输入
    maxInputs: null,     // 可以有多个输入
    minOutputs: 1,
    maxOutputs: 1,       // 通常只有一个输出
    allowDynamicPorts: true,
  },
  defaultPorts: {
    inputs: [
      { name: 'input1', label: '输入1', dataType: 'any' },
      { name: 'input2', label: '输入2', dataType: 'any' }
    ],
    outputs: [
      { name: 'output', label: '聚合结果', dataType: 'any' }
    ]
  }
};

// 节点类型到规则的映射
export const nodeTypeRules: Record<string, NodePortRules> = {
  // 触发器节点
  'Start': triggerNodeRules,
  'Schedule': triggerNodeRules,
  'Webhook': triggerNodeRules,
  'Manual': triggerNodeRules,
  'FileWatcher': triggerNodeRules,
  
  // 动作节点
  'HttpRequest': actionNodeRules,
  'Database': actionNodeRules,
  'Transform': actionNodeRules,
  'ReadFile': actionNodeRules,
  'WriteFile': actionNodeRules,
  'SendMail': actionNodeRules,
  'Print': actionNodeRules,
  
  // 条件节点
  'Condition': conditionNodeRules,
  'If': conditionNodeRules,
  'Switch': conditionNodeRules,
  
  // 终止器节点
  'End': terminatorNodeRules,
  'SendResponse': terminatorNodeRules,
  
  // 聚合器节点
  'Merge': aggregatorNodeRules,
  'Join': aggregatorNodeRules,
  
  // 中文节点名称映射
  '开始': triggerNodeRules,
};

// 具体节点的端口配置
export const nodePortConfigs: Record<string, { inputs: PortDefinition[], outputs: PortDefinition[] }> = {
  'Start': {
    inputs: [],
    outputs: [
      { name: 'output', label: '开始信号', dataType: 'signal' }
    ]
  },
  
  'Schedule': {
    inputs: [],
    outputs: [
      { name: 'trigger', label: '触发信号', dataType: 'signal' },
      { name: 'timestamp', label: '触发时间', dataType: 'string' }
    ]
  },
  
  'Webhook': {
    inputs: [],
    outputs: [
      { name: 'body', label: '请求体', dataType: 'object' },
      { name: 'headers', label: '请求头', dataType: 'object' },
      { name: 'params', label: '请求参数', dataType: 'object' }
    ]
  },
  
  'HttpRequest': {
    inputs: [
      { name: 'url', label: 'URL', dataType: 'string', required: true },
      { name: 'headers', label: '请求头', dataType: 'object' },
      { name: 'body', label: '请求体', dataType: 'any' }
    ],
    outputs: [
      { name: 'response', label: '响应数据', dataType: 'object' },
      { name: 'status', label: '状态码', dataType: 'number' },
      { name: 'error', label: '错误信息', dataType: 'string' }
    ]
  },
  
  'Database': {
    inputs: [
      { name: 'query', label: 'SQL查询', dataType: 'string', required: true },
      { name: 'params', label: '查询参数', dataType: 'array' }
    ],
    outputs: [
      { name: 'rows', label: '查询结果', dataType: 'array' },
      { name: 'count', label: '记录数', dataType: 'number' },
      { name: 'metadata', label: '元数据', dataType: 'object' }
    ]
  },
  
  'Transform': {
    inputs: [
      { name: 'data', label: '输入数据', dataType: 'any', required: true }
    ],
    outputs: [
      { name: 'result', label: '转换结果', dataType: 'any' }
    ]
  },
  
  'Condition': {
    inputs: [
      { name: 'data', label: '数据', dataType: 'any', required: true },
      { name: 'condition', label: '条件', dataType: 'string', required: true }
    ],
    outputs: [
      { name: 'true', label: '满足条件', dataType: 'any' },
      { name: 'false', label: '不满足条件', dataType: 'any' }
    ]
  },
  
  'Loop': {
    inputs: [
      { name: 'items', label: '数组数据', dataType: 'array', required: true }
    ],
    outputs: [
      { name: 'item', label: '单项数据', dataType: 'any' },
      { name: 'index', label: '索引', dataType: 'number' }
    ]
  },
  
  'End': {
    inputs: [
      { name: 'result', label: '结果', dataType: 'any' }
    ],
    outputs: []
  },
  
  'SendMail': {
    inputs: [
      { name: 'to', label: '收件人', dataType: 'string', required: true },
      { name: 'subject', label: '主题', dataType: 'string', required: true },
      { name: 'body', label: '内容', dataType: 'string', required: true },
      { name: 'attachments', label: '附件', dataType: 'array' }
    ],
    outputs: [
      { name: 'success', label: '发送成功', dataType: 'boolean' },
      { name: 'messageId', label: '消息ID', dataType: 'string' }
    ]
  },
  
  'Merge': {
    inputs: [
      { name: 'input1', label: '输入1', dataType: 'any' },
      { name: 'input2', label: '输入2', dataType: 'any' },
      { name: 'input3', label: '输入3', dataType: 'any' }
    ],
    outputs: [
      { name: 'merged', label: '合并结果', dataType: 'array' }
    ]
  },
  
  // 中文节点名称映射
  '开始': {
    inputs: [],
    outputs: [
      { name: 'output', label: '开始信号', dataType: 'signal' }
    ]
  },
  
  'Manual': {
    inputs: [],
    outputs: [
      { name: 'trigger', label: '手动触发', dataType: 'signal' }
    ]
  },
  
  'Print': {
    inputs: [
      { name: 'message', label: '消息', dataType: 'string', required: true }
    ],
    outputs: [
      { name: 'output', label: '输出', dataType: 'string' }
    ]
  }
};

// 获取节点类别
export function getNodeCategory(nodeType: string): NodeCategory {
  const rules = nodeTypeRules[nodeType];
  return rules ? rules.category : NodeCategory.ACTION;
}

// 获取节点端口规则
export function getNodePortRules(nodeType: string): NodePortRules {
  return nodeTypeRules[nodeType] || actionNodeRules;
}

// 获取节点端口配置
export function getNodePortConfig(nodeType: string) {
  return nodePortConfigs[nodeType] || {
    inputs: [{ name: 'input', label: '输入', dataType: 'any' }],
    outputs: [{ name: 'output', label: '输出', dataType: 'any' }]
  };
}

// 端口UI配置
export const PortUIConfig = {
  // 触发器节点 - 只显示右侧输出端口
  [NodeCategory.TRIGGER]: {
    showInputPorts: false,
    showOutputPorts: true,
    outputPortPosition: 'right' as const,
    allowAddOutput: true,
    maxVisiblePorts: 5,
  },
  
  // 终止器节点 - 只显示左侧输入端口
  [NodeCategory.TERMINATOR]: {
    showInputPorts: true,
    showOutputPorts: false,
    inputPortPosition: 'left' as const,
    allowAddInput: true,
    maxVisiblePorts: 3,
  },
  
  // 条件节点 - 输入在左，多个输出在右
  [NodeCategory.CONDITION]: {
    showInputPorts: true,
    showOutputPorts: true,
    inputPortPosition: 'left' as const,
    outputPortPosition: 'right' as const,
    outputPortLayout: 'vertical',
    highlightActiveOutput: true,
  },
  
  // 聚合器节点 - 多输入在左，单输出在右
  [NodeCategory.AGGREGATOR]: {
    showInputPorts: true,
    showOutputPorts: true,
    inputPortPosition: 'left' as const,
    outputPortPosition: 'right' as const,
    inputPortLayout: 'vertical',
    allowAddInput: true,
    showInputLabels: true,
  },
  
  // 动作节点 - 标准配置
  [NodeCategory.ACTION]: {
    showInputPorts: true,
    showOutputPorts: true,
    inputPortPosition: 'left' as const,
    outputPortPosition: 'right' as const,
    inputPortLayout: 'vertical',
    outputPortLayout: 'vertical',
    allowAddInput: false,
    allowAddOutput: true,
  },
  
  // 转换节点
  [NodeCategory.TRANSFORM]: {
    showInputPorts: true,
    showOutputPorts: true,
    inputPortPosition: 'left' as const,
    outputPortPosition: 'right' as const,
    inputPortLayout: 'vertical',
    outputPortLayout: 'vertical',
  },
  
  // 分割器节点 - 单输入，多输出
  [NodeCategory.SPLITTER]: {
    showInputPorts: true,
    showOutputPorts: true,
    inputPortPosition: 'left' as const,
    outputPortPosition: 'right' as const,
    inputPortLayout: 'single',
    outputPortLayout: 'vertical',
    allowAddOutput: true,
    maxVisiblePorts: 5,
  },
};