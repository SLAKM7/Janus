# 节点端点规则与模式设计文档

## 日期：2025-01-09

## 1. 核心设计原则

### 1.1 基本规则
- **每个节点可以有多个输出端点** - 多个输出代表并行执行
- **触发类节点没有输入端点** - 作为工作流的起点
- **结束类节点没有输出端点** - 作为工作流的终点
- **中间处理节点有输入和输出** - 承担数据处理和传递

### 1.2 执行语义
- **多输出 = 并行执行**: 当一个节点有多个输出连接时，所有下游节点并行执行
- **多输入 = 等待汇聚**: 当一个节点有多个输入时，等待所有输入就绪才执行
- **单输出 = 顺序执行**: 单一输出连接保证顺序执行

## 2. 节点类型端点规则

### 2.1 节点分类与端点配置

```typescript
// 节点类别枚举
export enum NodeCategory {
  TRIGGER = 'trigger',      // 触发器 - 无输入，有输出
  ACTION = 'action',        // 动作 - 有输入，有输出
  CONDITION = 'condition',  // 条件 - 有输入，多输出（分支）
  TRANSFORM = 'transform',  // 转换 - 有输入，有输出
  TERMINATOR = 'terminator', // 终止器 - 有输入，无输出
  AGGREGATOR = 'aggregator', // 聚合器 - 多输入，单输出
  SPLITTER = 'splitter',    // 分割器 - 单输入，多输出
}

// 节点端点规则定义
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
```

### 2.2 各类型节点端点规则

#### 触发器节点（Trigger）
```typescript
const triggerNodeRules: NodePortRules = {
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
        id: 'trigger_output',
        name: 'output',
        label: '触发输出',
        dataType: 'any',
        description: '触发事件数据'
      }
    ]
  }
};

// 触发器节点示例
const triggerNodes = {
  'Start': {
    label: '开始',
    description: '工作流开始节点',
    ports: {
      inputs: [],
      outputs: [
        { name: 'output', label: '开始信号', dataType: 'signal' }
      ]
    }
  },
  'Schedule': {
    label: '定时触发',
    description: '按计划定时触发',
    ports: {
      inputs: [],
      outputs: [
        { name: 'trigger', label: '触发信号', dataType: 'signal' },
        { name: 'timestamp', label: '触发时间', dataType: 'string' }
      ]
    }
  },
  'Webhook': {
    label: 'Webhook',
    description: '接收HTTP请求触发',
    ports: {
      inputs: [],
      outputs: [
        { name: 'body', label: '请求体', dataType: 'object' },
        { name: 'headers', label: '请求头', dataType: 'object' },
        { name: 'params', label: '请求参数', dataType: 'object' }
      ]
    }
  },
  'FileWatcher': {
    label: '文件监控',
    description: '监控文件变化触发',
    ports: {
      inputs: [],
      outputs: [
        { name: 'file', label: '文件信息', dataType: 'object' },
        { name: 'event', label: '事件类型', dataType: 'string' }
      ]
    }
  }
};
```

#### 动作节点（Action）
```typescript
const actionNodeRules: NodePortRules = {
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
        id: 'input',
        name: 'input',
        label: '输入',
        dataType: 'any',
        required: true
      }
    ],
    outputs: [
      {
        id: 'output',
        name: 'output',
        label: '输出',
        dataType: 'any'
      }
    ]
  }
};

// 动作节点示例
const actionNodes = {
  'HttpRequest': {
    label: 'HTTP请求',
    description: '发送HTTP请求',
    ports: {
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
    }
  },
  'Database': {
    label: '数据库操作',
    description: '执行数据库查询',
    ports: {
      inputs: [
        { name: 'query', label: 'SQL查询', dataType: 'string', required: true },
        { name: 'params', label: '查询参数', dataType: 'array' }
      ],
      outputs: [
        { name: 'rows', label: '查询结果', dataType: 'array' },
        { name: 'count', label: '记录数', dataType: 'number' },
        { name: 'metadata', label: '元数据', dataType: 'object' }
      ]
    }
  }
};
```

#### 条件节点（Condition）
```typescript
const conditionNodeRules: NodePortRules = {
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
        id: 'input',
        name: 'input',
        label: '输入数据',
        dataType: 'any',
        required: true
      }
    ],
    outputs: [
      {
        id: 'true',
        name: 'true',
        label: '条件为真',
        dataType: 'any'
      },
      {
        id: 'false',
        name: 'false',
        label: '条件为假',
        dataType: 'any'
      }
    ]
  }
};

// 条件节点示例
const conditionNodes = {
  'If': {
    label: '条件判断',
    description: '简单条件分支',
    ports: {
      inputs: [
        { name: 'data', label: '数据', dataType: 'any', required: true },
        { name: 'condition', label: '条件', dataType: 'string', required: true }
      ],
      outputs: [
        { name: 'true', label: '满足条件', dataType: 'any' },
        { name: 'false', label: '不满足条件', dataType: 'any' }
      ]
    }
  },
  'Switch': {
    label: '多路分支',
    description: '多条件分支',
    ports: {
      inputs: [
        { name: 'value', label: '判断值', dataType: 'any', required: true }
      ],
      outputs: [
        { name: 'case1', label: '分支1', dataType: 'any' },
        { name: 'case2', label: '分支2', dataType: 'any' },
        { name: 'case3', label: '分支3', dataType: 'any' },
        { name: 'default', label: '默认分支', dataType: 'any' }
      ]
    }
  }
};
```

#### 终止器节点（Terminator）
```typescript
const terminatorNodeRules: NodePortRules = {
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
        id: 'input',
        name: 'input',
        label: '输入',
        dataType: 'any',
        required: true
      }
    ],
    outputs: []          // 无输出端口
  }
};

// 终止器节点示例
const terminatorNodes = {
  'End': {
    label: '结束',
    description: '工作流结束节点',
    ports: {
      inputs: [
        { name: 'result', label: '结果', dataType: 'any' }
      ],
      outputs: []
    }
  },
  'SendResponse': {
    label: '发送响应',
    description: '发送HTTP响应并结束',
    ports: {
      inputs: [
        { name: 'data', label: '响应数据', dataType: 'any', required: true },
        { name: 'status', label: '状态码', dataType: 'number' }
      ],
      outputs: []
    }
  }
};
```

#### 聚合器节点（Aggregator）
```typescript
const aggregatorNodeRules: NodePortRules = {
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
      { id: 'input1', name: 'input1', label: '输入1', dataType: 'any' },
      { id: 'input2', name: 'input2', label: '输入2', dataType: 'any' }
    ],
    outputs: [
      { id: 'output', name: 'output', label: '聚合结果', dataType: 'any' }
    ]
  }
};

// 聚合器节点示例
const aggregatorNodes = {
  'Merge': {
    label: '合并',
    description: '合并多个输入',
    ports: {
      inputs: [
        { name: 'input1', label: '输入1', dataType: 'any' },
        { name: 'input2', label: '输入2', dataType: 'any' },
        { name: 'input3', label: '输入3', dataType: 'any' }
      ],
      outputs: [
        { name: 'merged', label: '合并结果', dataType: 'array' }
      ]
    }
  },
  'Join': {
    label: '连接',
    description: '连接多个数据源',
    ports: {
      inputs: [
        { name: 'left', label: '左数据', dataType: 'array' },
        { name: 'right', label: '右数据', dataType: 'array' },
        { name: 'key', label: '连接键', dataType: 'string' }
      ],
      outputs: [
        { name: 'result', label: '连接结果', dataType: 'array' }
      ]
    }
  }
};
```

## 3. 端口动态管理

### 3.1 动态添加端口
```typescript
export class DynamicPortManager {
  // 添加输出端口（用于并行执行）
  static addOutputPort(node: NodeWithPorts, portConfig: Partial<Port>): Port {
    const nodeRules = getNodeRules(node.type);
    
    // 检查是否允许动态端口
    if (!nodeRules.constraints.allowDynamicPorts) {
      throw new Error('This node type does not allow dynamic ports');
    }
    
    // 检查最大端口数限制
    if (nodeRules.constraints.maxOutputs !== null &&
        node.ports.outputs.length >= nodeRules.constraints.maxOutputs) {
      throw new Error('Maximum output ports reached');
    }
    
    // 创建新端口
    const newPort: Port = {
      id: `${node.id}_output_${Date.now()}`,
      nodeId: node.id,
      type: 'output',
      name: portConfig.name || `output${node.ports.outputs.length + 1}`,
      label: portConfig.label || `输出 ${node.ports.outputs.length + 1}`,
      dataType: portConfig.dataType || 'any',
      ...portConfig
    };
    
    node.ports.outputs.push(newPort);
    return newPort;
  }
  
  // 删除端口
  static removePort(node: NodeWithPorts, portId: string): boolean {
    const nodeRules = getNodeRules(node.type);
    const port = [...node.ports.inputs, ...node.ports.outputs]
      .find(p => p.id === portId);
    
    if (!port) return false;
    
    // 检查最小端口数限制
    const portArray = port.type === 'input' ? node.ports.inputs : node.ports.outputs;
    const minPorts = port.type === 'input' 
      ? nodeRules.constraints.minInputs 
      : nodeRules.constraints.minOutputs;
    
    if (portArray.length <= minPorts) {
      throw new Error(`Cannot remove port: minimum ${port.type} ports required`);
    }
    
    // 删除端口
    const index = portArray.findIndex(p => p.id === portId);
    if (index > -1) {
      portArray.splice(index, 1);
      return true;
    }
    
    return false;
  }
}
```

## 4. 并行执行模式

### 4.1 执行模型
```typescript
export interface ExecutionModel {
  // 节点执行状态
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

// 并行执行控制器
export class ParallelExecutionController {
  // 执行节点并触发所有输出
  async executeNode(node: NodeWithPorts): Promise<void> {
    // 执行节点逻辑
    const result = await this.runNodeLogic(node);
    
    // 获取所有输出连接
    const outputConnections = this.getOutputConnections(node);
    
    // 并行触发所有下游节点
    const parallelTasks = outputConnections.map(connection => {
      return this.triggerDownstreamNode(connection);
    });
    
    // 等待所有并行任务完成（可选）
    await Promise.all(parallelTasks);
  }
  
  // 触发下游节点
  private async triggerDownstreamNode(connection: Connection): Promise<void> {
    const targetNode = this.getNode(connection.target.nodeId);
    
    // 检查目标节点是否所有必需输入都已就绪
    if (this.areAllRequiredInputsReady(targetNode)) {
      // 执行目标节点
      await this.executeNode(targetNode);
    } else {
      // 标记输入已就绪，等待其他输入
      this.markInputReady(targetNode, connection.target.portId);
    }
  }
}
```

### 4.2 并行分支示例
```typescript
// 一个节点输出到多个并行分支的配置
const parallelBranchExample = {
  id: 'data_processor',
  type: 'DataProcessor',
  ports: {
    inputs: [
      { name: 'rawData', label: '原始数据', dataType: 'object' }
    ],
    outputs: [
      { name: 'cleaned', label: '清洗后数据', dataType: 'object' },
      { name: 'statistics', label: '统计信息', dataType: 'object' },
      { name: 'validation', label: '验证结果', dataType: 'object' },
      { name: 'archive', label: '归档数据', dataType: 'object' }
    ]
  },
  // 连接配置 - 四个输出并行执行
  connections: [
    { from: 'cleaned', to: 'SaveToDatabase' },      // 分支1: 保存到数据库
    { from: 'statistics', to: 'GenerateReport' },   // 分支2: 生成报告
    { from: 'validation', to: 'SendAlert' },        // 分支3: 发送告警
    { from: 'archive', to: 'BackupStorage' }        // 分支4: 备份存储
  ]
};
```

## 5. 端口验证规则

### 5.1 连接验证增强
```typescript
export class EnhancedConnectionValidator {
  // 验证连接是否符合节点类型规则
  validateNodeTypeRules(connection: Connection): ValidationResult {
    const sourceNode = this.getNode(connection.source.nodeId);
    const targetNode = this.getNode(connection.target.nodeId);
    
    const errors: string[] = [];
    
    // 1. 触发器节点不能有输入连接
    if (targetNode.category === NodeCategory.TRIGGER) {
      errors.push('Trigger nodes cannot have input connections');
    }
    
    // 2. 终止器节点不能有输出连接
    if (sourceNode.category === NodeCategory.TERMINATOR) {
      errors.push('Terminator nodes cannot have output connections');
    }
    
    // 3. 检查端口数量限制
    const targetPortConnections = this.getPortConnections(connection.target.portId);
    if (!connection.target.port.multiple && targetPortConnections.length > 0) {
      errors.push('Target port does not accept multiple connections');
    }
    
    // 4. 检查必需输入
    if (connection.target.port.required) {
      // 标记为必需输入已连接
      this.markRequiredInputConnected(targetNode, connection.target.portId);
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  // 验证工作流完整性
  validateWorkflowCompleteness(workflow: Workflow): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // 1. 检查是否有触发器节点
    const triggerNodes = workflow.nodes.filter(n => n.category === NodeCategory.TRIGGER);
    if (triggerNodes.length === 0) {
      errors.push('Workflow must have at least one trigger node');
    }
    
    // 2. 检查是否有孤立节点（除了触发器和终止器）
    workflow.nodes.forEach(node => {
      if (node.category !== NodeCategory.TRIGGER && 
          node.category !== NodeCategory.TERMINATOR) {
        const connections = this.getNodeConnections(node.id);
        if (connections.inputs.length === 0 && connections.outputs.length === 0) {
          warnings.push(`Node ${node.id} is isolated`);
        }
      }
    });
    
    // 3. 检查必需输入是否都已连接
    workflow.nodes.forEach(node => {
      node.ports.inputs.forEach(port => {
        if (port.required && !this.hasConnection(port.id)) {
          errors.push(`Required input ${port.label} of node ${node.id} is not connected`);
        }
      });
    });
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}
```

## 6. UI交互规则

### 6.1 端口显示规则
```typescript
// 端口UI配置
export const PortUIConfig = {
  // 触发器节点 - 只显示右侧输出端口
  [NodeCategory.TRIGGER]: {
    showInputPorts: false,
    showOutputPorts: true,
    outputPortPosition: 'right',
    allowAddOutput: true,
    maxVisiblePorts: 5, // 超过5个折叠显示
  },
  
  // 终止器节点 - 只显示左侧输入端口
  [NodeCategory.TERMINATOR]: {
    showInputPorts: true,
    showOutputPorts: false,
    inputPortPosition: 'left',
    allowAddInput: true,
    maxVisiblePorts: 3,
  },
  
  // 条件节点 - 输入在左，多个输出在右
  [NodeCategory.CONDITION]: {
    showInputPorts: true,
    showOutputPorts: true,
    inputPortPosition: 'left',
    outputPortPosition: 'right',
    outputPortLayout: 'vertical', // 垂直排列多个输出
    highlightActiveOutput: true,  // 高亮活跃的输出分支
  },
  
  // 聚合器节点 - 多输入在左，单输出在右
  [NodeCategory.AGGREGATOR]: {
    showInputPorts: true,
    showOutputPorts: true,
    inputPortPosition: 'left',
    outputPortPosition: 'right',
    inputPortLayout: 'vertical',
    allowAddInput: true,
    showInputLabels: true, // 显示输入标签
  },
};
```

### 6.2 连接创建规则
```typescript
// 连接创建时的UI行为
export const ConnectionCreationRules = {
  // 从触发器节点拖出时
  fromTrigger: {
    highlightCompatibleNodes: true,
    showPortTooltips: true,
    allowMultipleConnections: true, // 允许创建多个并行连接
    suggestionMessage: '选择要并行执行的节点',
  },
  
  // 连接到终止器节点时
  toTerminator: {
    preventFurtherConnections: true,
    confirmationRequired: false,
    suggestionMessage: '工作流将在此节点结束',
  },
  
  // 创建并行分支时
  createParallelBranch: {
    showBranchIndicator: true,
    animateParallelFlow: true,
    displayExecutionOrder: false, // 并行执行无顺序
  },
};
```

## 7. 实际应用示例

### 7.1 数据处理工作流
```typescript
// 一个完整的数据处理工作流示例
const dataProcessingWorkflow = {
  nodes: [
    // 触发器 - 无输入，多输出
    {
      id: 'file_trigger',
      type: 'FileWatcher',
      category: NodeCategory.TRIGGER,
      ports: {
        inputs: [],
        outputs: [
          { id: 'file_out', name: 'file', label: '文件信息' },
          { id: 'event_out', name: 'event', label: '事件类型' }
        ]
      }
    },
    
    // 数据读取 - 有输入输出
    {
      id: 'read_file',
      type: 'ReadFile',
      category: NodeCategory.ACTION,
      ports: {
        inputs: [
          { id: 'file_in', name: 'file', label: '文件路径', required: true }
        ],
        outputs: [
          { id: 'content_out', name: 'content', label: '文件内容' },
          { id: 'metadata_out', name: 'metadata', label: '元数据' }
        ]
      }
    },
    
    // 条件判断 - 一个输入，多个输出（分支）
    {
      id: 'validate_data',
      type: 'Validator',
      category: NodeCategory.CONDITION,
      ports: {
        inputs: [
          { id: 'data_in', name: 'data', label: '待验证数据' }
        ],
        outputs: [
          { id: 'valid_out', name: 'valid', label: '验证通过' },
          { id: 'invalid_out', name: 'invalid', label: '验证失败' },
          { id: 'warning_out', name: 'warning', label: '警告' }
        ]
      }
    },
    
    // 并行处理节点组
    {
      id: 'process_valid',
      type: 'DataProcessor',
      category: NodeCategory.ACTION,
      ports: {
        inputs: [
          { id: 'valid_in', name: 'data', label: '有效数据' }
        ],
        outputs: [
          { id: 'db_out', name: 'toDatabase', label: '发送到数据库' },
          { id: 'cache_out', name: 'toCache', label: '发送到缓存' },
          { id: 'queue_out', name: 'toQueue', label: '发送到队列' }
        ]
      }
    },
    
    // 错误处理
    {
      id: 'handle_error',
      type: 'ErrorHandler',
      category: NodeCategory.ACTION,
      ports: {
        inputs: [
          { id: 'error_in', name: 'error', label: '错误数据' }
        ],
        outputs: [
          { id: 'log_out', name: 'toLog', label: '记录日志' },
          { id: 'alert_out', name: 'toAlert', label: '发送告警' }
        ]
      }
    },
    
    // 聚合器 - 多输入，单输出
    {
      id: 'aggregate_results',
      type: 'ResultAggregator',
      category: NodeCategory.AGGREGATOR,
      ports: {
        inputs: [
          { id: 'db_result', name: 'dbResult', label: '数据库结果' },
          { id: 'cache_result', name: 'cacheResult', label: '缓存结果' },
          { id: 'queue_result', name: 'queueResult', label: '队列结果' }
        ],
        outputs: [
          { id: 'final_out', name: 'result', label: '聚合结果' }
        ]
      }
    },
    
    // 终止器 - 只有输入，无输出
    {
      id: 'send_report',
      type: 'ReportSender',
      category: NodeCategory.TERMINATOR,
      ports: {
        inputs: [
          { id: 'report_in', name: 'data', label: '报告数据' },
          { id: 'log_in', name: 'logs', label: '日志数据' }
        ],
        outputs: []
      }
    }
  ],
  
  // 连接配置
  connections: [
    // 触发器到读取文件
    { from: 'file_trigger.file_out', to: 'read_file.file_in' },
    
    // 读取文件到验证
    { from: 'read_file.content_out', to: 'validate_data.data_in' },
    
    // 条件分支
    { from: 'validate_data.valid_out', to: 'process_valid.valid_in' },
    { from: 'validate_data.invalid_out', to: 'handle_error.error_in' },
    
    // 并行处理（一个节点的多个输出）
    { from: 'process_valid.db_out', to: 'database_node.input' },
    { from: 'process_valid.cache_out', to: 'cache_node.input' },
    { from: 'process_valid.queue_out', to: 'queue_node.input' },
    
    // 聚合结果
    { from: 'database_node.output', to: 'aggregate_results.db_result' },
    { from: 'cache_node.output', to: 'aggregate_results.cache_result' },
    { from: 'queue_node.output', to: 'aggregate_results.queue_result' },
    
    // 发送报告（终止）
    { from: 'aggregate_results.final_out', to: 'send_report.report_in' },
    { from: 'handle_error.log_out', to: 'send_report.log_in' }
  ]
};
```

## 8. 最佳实践

### 8.1 端口设计原则
1. **触发器节点**: 作为工作流起点，只有输出，支持多输出并行
2. **处理节点**: 有输入输出，支持多输入多输出
3. **终止器节点**: 作为工作流终点，只有输入，可接收多个输入
4. **条件节点**: 单输入多输出，实现分支逻辑
5. **聚合节点**: 多输入单输出，实现数据汇聚

### 8.2 并行执行模式
1. **扇出模式（Fan-out）**: 一个节点输出到多个节点，实现并行处理
2. **扇入模式（Fan-in）**: 多个节点输出到一个节点，实现结果聚合
3. **管道模式（Pipeline）**: 顺序执行，每个节点只有一个输出
4. **混合模式**: 结合并行和顺序，实现复杂工作流

### 8.3 性能考虑
1. **并行度控制**: 限制最大并行执行数，避免资源耗尽
2. **异步执行**: 使用异步模式处理长时间运行的节点
3. **结果缓存**: 缓存节点执行结果，避免重复计算
4. **错误隔离**: 并行分支错误不影响其他分支执行

## 9. 总结

通过这套端口规则设计：

1. **清晰的节点职责**: 触发器启动、处理器转换、终止器结束
2. **灵活的并行机制**: 多输出实现并行，多输入实现汇聚
3. **完整的验证体系**: 确保连接合法性和工作流完整性
4. **直观的UI表现**: 不同类型节点有不同的端口布局
5. **强大的扩展性**: 支持动态端口和自定义规则

这种设计既满足了简单工作流的需求，也支持复杂的并行处理场景。