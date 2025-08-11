import { NODE_TYPE_ICONS } from './icons';

export interface NodeTypeDefinition {
  id: string;
  label: string;
  category: string;
  icon: string;
  description: string;
  color: string;
  aliases?: string[];  // 搜索别名
  defaultData?: {
    inputs?: any[];
    outputs?: any[];
    [key: string]: any;
  };
  isPro?: boolean;  // 专业版功能
}

export const NODE_CATEGORIES = {
  BASIC: 'basic',
  LOGIC: 'logic',
  DATA: 'data',
  INTEGRATION: 'integration',
  CUSTOM: 'custom',
  TRIGGER: 'trigger',
  ACTION: 'action',
  TRANSFORM: 'transform',
} as const;

export type NodeCategory = typeof NODE_CATEGORIES[keyof typeof NODE_CATEGORIES];

// 节点类型定义
export const NODE_TYPES: NodeTypeDefinition[] = [
  // 基础节点
  {
    id: 'Start',
    label: '开始',
    category: NODE_CATEGORIES.BASIC,
    icon: NODE_TYPE_ICONS.Start || '▶️',
    description: '工作流起始节点',
    color: '#00b894',
    aliases: ['begin', 'init', '开始', '起点'],
    defaultData: {
      outputs: [{ name: 'output', type: 'any' }]
    }
  },
  {
    id: 'End',
    label: '结束',
    category: NODE_CATEGORIES.BASIC,
    icon: NODE_TYPE_ICONS.End || '🏁',
    description: '工作流结束节点',
    color: '#e17055',
    aliases: ['finish', 'complete', '结束', '终点'],
    defaultData: {
      inputs: [{ name: 'input', type: 'any' }]
    }
  },
  {
    id: 'Manual',
    label: '手动触发',
    category: NODE_CATEGORIES.TRIGGER,
    icon: NODE_TYPE_ICONS.trigger || '⚡',
    description: '手动触发工作流',
    color: '#f39c12',
    aliases: ['manual', 'trigger', '手动', '触发'],
  },
  
  // 触发器节点
  {
    id: 'Webhook',
    label: 'Webhook',
    category: NODE_CATEGORIES.TRIGGER,
    icon: NODE_TYPE_ICONS.http || '🌐',
    description: '接收HTTP请求触发',
    color: '#3498db',
    aliases: ['webhook', 'http trigger', 'api'],
    defaultData: {
      outputs: [
        { name: 'body', type: 'object' },
        { name: 'headers', type: 'object' },
      ]
    }
  },
  {
    id: 'Schedule',
    label: '定时触发',
    category: NODE_CATEGORIES.TRIGGER,
    icon: '⏰',
    description: '按计划定时触发',
    color: '#9b59b6',
    aliases: ['schedule', 'cron', 'timer', '定时', '计划'],
  },
  
  // 逻辑节点
  {
    id: 'Condition',
    label: '条件判断',
    category: NODE_CATEGORIES.LOGIC,
    icon: NODE_TYPE_ICONS.condition || '🔀',
    description: '条件分支节点',
    color: '#fdcb6e',
    aliases: ['if', 'condition', 'branch', '条件', '判断', '分支'],
    defaultData: {
      inputs: [{ name: 'input', type: 'any' }],
      outputs: [
        { name: 'true', type: 'any' },
        { name: 'false', type: 'any' },
      ]
    }
  },
  {
    id: 'Loop',
    label: '循环',
    category: NODE_CATEGORIES.LOGIC,
    icon: NODE_TYPE_ICONS.transform || '🔄',
    description: '循环执行节点',
    color: '#6c5ce7',
    aliases: ['loop', 'for', 'while', '循环', '遍历'],
    defaultData: {
      inputs: [{ name: 'items', type: 'array' }],
      outputs: [{ name: 'item', type: 'any' }]
    }
  },
  {
    id: 'Switch',
    label: '分支选择',
    category: NODE_CATEGORIES.LOGIC,
    icon: '🔀',
    description: '多分支选择',
    color: '#00cec9',
    aliases: ['switch', 'case', '分支', '选择'],
  },
  
  // 数据节点
  {
    id: 'Transform',
    label: '数据转换',
    category: NODE_CATEGORIES.DATA,
    icon: NODE_TYPE_ICONS.transform || '🔄',
    description: '数据格式转换',
    color: '#a29bfe',
    aliases: ['transform', 'map', 'convert', '转换', '映射'],
    defaultData: {
      inputs: [{ name: 'data', type: 'any' }],
      outputs: [{ name: 'result', type: 'any' }]
    }
  },
  {
    id: 'Database',
    label: '数据库',
    category: NODE_CATEGORIES.DATA,
    icon: NODE_TYPE_ICONS.database || '🗄️',
    description: '数据库操作',
    color: '#fab1a0',
    aliases: ['database', 'db', 'sql', '数据库', '查询'],
    defaultData: {
      inputs: [{ name: 'query', type: 'string' }],
      outputs: [{ name: 'rows', type: 'array' }]
    }
  },
  {
    id: 'ReadFile',
    label: '读取文件',
    category: NODE_CATEGORIES.DATA,
    icon: '📁',
    description: '从文件系统读取文件',
    color: '#fd79a8',
    aliases: ['read', 'file', 'load', '读取', '文件'],
  },
  {
    id: 'WriteFile',
    label: '写入文件',
    category: NODE_CATEGORIES.DATA,
    icon: '💾',
    description: '写入数据到文件',
    color: '#fdcb6e',
    aliases: ['write', 'save', 'export', '写入', '保存'],
  },
  
  // 动作节点
  {
    id: 'HttpRequest',
    label: 'HTTP请求',
    category: NODE_CATEGORIES.ACTION,
    icon: NODE_TYPE_ICONS.http || '🌐',
    description: 'HTTP/API调用',
    color: '#00cec9',
    aliases: ['http', 'api', 'request', 'fetch', '请求'],
    defaultData: {
      inputs: [
        { name: 'url', type: 'string' },
        { name: 'body', type: 'object' },
      ],
      outputs: [
        { name: 'response', type: 'object' },
        { name: 'status', type: 'number' },
      ]
    }
  },
  {
    id: 'SendMail',
    label: '发送邮件',
    category: NODE_CATEGORIES.ACTION,
    icon: NODE_TYPE_ICONS.SendMail || '📧',
    description: '邮件发送节点',
    color: '#0984e3',
    aliases: ['email', 'mail', 'send', '邮件', '发送'],
    defaultData: {
      inputs: [
        { name: 'to', type: 'string' },
        { name: 'subject', type: 'string' },
        { name: 'body', type: 'string' },
      ],
      outputs: [{ name: 'success', type: 'boolean' }]
    }
  },
  {
    id: 'Print',
    label: '打印输出',
    category: NODE_CATEGORIES.ACTION,
    icon: NODE_TYPE_ICONS.Print || '🖨️',
    description: '打印/日志输出',
    color: '#00b894',
    aliases: ['print', 'log', 'console', '打印', '输出'],
  },
  
  // AI节点
  {
    id: 'AI',
    label: 'AI处理',
    category: NODE_CATEGORIES.INTEGRATION,
    icon: NODE_TYPE_ICONS.ai || '🤖',
    description: 'AI模型处理',
    color: '#27ae60',
    aliases: ['ai', 'ml', 'llm', '人工智能'],
    isPro: true,
  },
];

// 根据类别获取节点
export const getNodesByCategory = (category: NodeCategory): NodeTypeDefinition[] => {
  return NODE_TYPES.filter(node => node.category === category);
};

// 获取所有类别
export const getCategories = (): NodeCategory[] => {
  return [...new Set(NODE_TYPES.map(node => node.category as NodeCategory))];
};

// 获取类别标签
export const getCategoryLabel = (category: string): string => {
  const labels: Record<string, string> = {
    [NODE_CATEGORIES.BASIC]: '基础节点',
    [NODE_CATEGORIES.TRIGGER]: '触发器',
    [NODE_CATEGORIES.LOGIC]: '逻辑控制',
    [NODE_CATEGORIES.DATA]: '数据处理',
    [NODE_CATEGORIES.ACTION]: '执行动作',
    [NODE_CATEGORIES.TRANSFORM]: '数据转换',
    [NODE_CATEGORIES.INTEGRATION]: '第三方集成',
    [NODE_CATEGORIES.CUSTOM]: '自定义节点',
  };
  return labels[category] || category;
};

// 根据ID获取节点定义
export const getNodeTypeById = (id: string): NodeTypeDefinition | undefined => {
  return NODE_TYPES.find(node => node.id === id);
};

// 搜索节点
export const searchNodeTypes = (query: string): NodeTypeDefinition[] => {
  const term = query.toLowerCase();
  return NODE_TYPES.filter(node => {
    return node.label.toLowerCase().includes(term) ||
           node.description.toLowerCase().includes(term) ||
           node.aliases?.some(alias => alias.toLowerCase().includes(term)) ||
           node.id.toLowerCase().includes(term);
  });
};