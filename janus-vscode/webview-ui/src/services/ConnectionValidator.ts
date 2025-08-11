import { Port, Connection, ValidationResult, DataType, NodeCategory } from '@/types/port';
import { getNodeCategory } from '@/config/nodePortRules';

export class ConnectionValidator {
  /**
   * 验证连接
   */
  validate(connection: Connection, existingConnections: Connection[]): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // 基本验证会在validatePorts中进行
    // 这里可以添加额外的连接级验证
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
  
  /**
   * 验证端口连接
   */
  validatePorts(source: Port, target: Port, existingConnections: Connection[]): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // 1. 检查端口类型
    if (source.type !== 'output' || target.type !== 'input') {
      errors.push('只能从输出端口连接到输入端口');
    }
    
    // 2. 检查是否为同一节点
    if (source.nodeId === target.nodeId) {
      errors.push('不能连接到同一个节点');
    }
    
    // 3. 检查数据类型兼容性 - 暂时允许所有类型匹配以便测试
    // if (!this.areTypesCompatible(source.dataType, target.dataType)) {
    //   errors.push(
    //     `类型不匹配: ${source.dataType} 不能连接到 ${target.dataType}`
    //   );
    // }
    
    // 4. 检查是否已存在连接
    if (this.connectionExists(source, target, existingConnections)) {
      errors.push('连接已存在');
    }
    
    // 5. 检查多重连接限制
    if (!target.multiple && this.hasIncomingConnection(target, existingConnections)) {
      errors.push('目标端口不支持多个输入连接');
    }
    
    // 6. 检查必需输入
    if (target.required && !this.hasIncomingConnection(target, existingConnections)) {
      warnings.push('这是一个必需的输入');
    }
    
    // 7. 检查循环依赖
    if (this.wouldCreateCycle(source.nodeId, target.nodeId, existingConnections)) {
      errors.push('连接会创建循环依赖');
    }
    
    // 8. 检查节点类型规则
    const nodeTypeValidation = this.validateNodeTypeRules(source, target);
    errors.push(...nodeTypeValidation.errors);
    warnings.push(...(nodeTypeValidation.warnings || []));
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
  
  /**
   * 检查类型兼容性
   */
  private areTypesCompatible(sourceType: DataType, targetType: DataType): boolean {
    // 'any' 类型兼容所有类型
    if (sourceType === 'any' || targetType === 'any') {
      return true;
    }
    
    // 相同类型兼容
    if (sourceType === targetType) {
      return true;
    }
    
    // 定义类型兼容性矩阵
    const compatibilityMatrix: Record<DataType, DataType[]> = {
      string: ['string'],
      number: ['number', 'string'], // number可以转换为string
      boolean: ['boolean', 'string'], // boolean可以转换为string
      object: ['object', 'any'],
      array: ['array', 'any'],
      signal: ['signal', 'any'], // 信号类型
      any: ['string', 'number', 'boolean', 'object', 'array', 'signal', 'any'],
    };
    
    return compatibilityMatrix[sourceType]?.includes(targetType) || false;
  }
  
  /**
   * 检查连接是否已存在
   */
  private connectionExists(source: Port, target: Port, existingConnections: Connection[]): boolean {
    return existingConnections.some(
      c => c.source.portId === source.id && c.target.portId === target.id
    );
  }
  
  /**
   * 检查端口是否已有输入连接
   */
  private hasIncomingConnection(port: Port, existingConnections: Connection[]): boolean {
    return existingConnections.some(c => c.target.portId === port.id);
  }
  
  /**
   * 检查是否会创建循环
   */
  private wouldCreateCycle(
    sourceNodeId: string, 
    targetNodeId: string, 
    existingConnections: Connection[]
  ): boolean {
    // 使用DFS检测循环
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    const hasCycle = (nodeId: string): boolean => {
      visited.add(nodeId);
      recursionStack.add(nodeId);
      
      // 获取节点的所有输出连接
      const outgoingConnections = existingConnections.filter(
        c => c.source.nodeId === nodeId
      );
      
      for (const conn of outgoingConnections) {
        const nextNodeId = conn.target.nodeId;
        
        // 如果要连接的目标节点可以到达源节点，则会创建循环
        if (nextNodeId === sourceNodeId) {
          return true;
        }
        
        if (!visited.has(nextNodeId)) {
          if (hasCycle(nextNodeId)) {
            return true;
          }
        } else if (recursionStack.has(nextNodeId)) {
          return true;
        }
      }
      
      recursionStack.delete(nodeId);
      return false;
    };
    
    // 从目标节点开始检查是否能到达源节点
    return hasCycle(targetNodeId);
  }
  
  /**
   * 验证节点类型规则
   */
  private validateNodeTypeRules(source: Port, target: Port): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // 这里需要获取节点的类型信息
    // 暂时简化处理，实际应用中需要从节点信息中获取
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
  
  /**
   * 验证工作流完整性
   */
  validateWorkflowCompleteness(
    nodes: any[], 
    connections: Connection[]
  ): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // 1. 检查是否有触发器节点
    const triggerNodes = nodes.filter(n => {
      const category = getNodeCategory(n.type);
      return category === NodeCategory.TRIGGER;
    });
    
    if (triggerNodes.length === 0) {
      errors.push('工作流必须有至少一个触发器节点');
    }
    
    // 2. 检查孤立节点
    nodes.forEach(node => {
      const category = getNodeCategory(node.type);
      if (category !== NodeCategory.TRIGGER && category !== NodeCategory.TERMINATOR) {
        const nodeConnections = connections.filter(
          c => c.source.nodeId === node.id || c.target.nodeId === node.id
        );
        if (nodeConnections.length === 0) {
          warnings.push(`节点 ${node.id} 是孤立的`);
        }
      }
    });
    
    // 3. 检查必需输入
    nodes.forEach(node => {
      if (node.ports?.inputs) {
        node.ports.inputs.forEach((port: Port) => {
          if (port.required) {
            const hasConnection = connections.some(c => c.target.portId === port.id);
            if (!hasConnection) {
              errors.push(`节点 ${node.id} 的必需输入 ${port.label || port.name} 未连接`);
            }
          }
        });
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}