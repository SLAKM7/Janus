import type { Node, Edge, NodeDefinition } from '@/types';

/**
 * 连接验证服务
 * 处理节点之间连接的业务逻辑验证
 */
export class ConnectionValidationService {
  private nodeDefinitions: NodeDefinition[] = [];

  constructor(nodeDefinitions: NodeDefinition[] = []) {
    this.nodeDefinitions = nodeDefinitions;
  }

  /**
   * 更新节点定义
   */
  updateNodeDefinitions(definitions: NodeDefinition[]): void {
    this.nodeDefinitions = definitions;
  }

  /**
   * 验证连接是否有效
   */
  validateConnection(
    sourceNode: Node,
    targetNode: Node,
    existingEdges: Edge[]
  ): { isValid: boolean; reason?: string } {
    // 基本验证：不能连接到自己
    if (sourceNode.id === targetNode.id) {
      return { isValid: false, reason: '不能连接到自己' };
    }

    // 检查是否已存在相同连接
    const existingConnection = existingEdges.find(
      edge => edge.source === sourceNode.id && edge.target === targetNode.id
    );
    if (existingConnection) {
      return { isValid: false, reason: '连接已存在' };
    }

    // 检查是否会形成循环（简单的直接循环检测）
    const wouldCreateDirectCycle = existingEdges.some(
      edge => edge.source === targetNode.id && edge.target === sourceNode.id
    );
    if (wouldCreateDirectCycle) {
      return { isValid: false, reason: '不能创建循环连接' };
    }

    // 高级循环检测 - 使用深度优先搜索
    if (this.wouldCreateCycle(sourceNode.id, targetNode.id, existingEdges)) {
      return { isValid: false, reason: '连接会创建循环' };
    }

    return { isValid: true };
  }

  /**
   * 检查添加新连接是否会创建循环
   * 使用深度优先搜索 (DFS) 检测
   */
  private wouldCreateCycle(
    sourceId: string,
    targetId: string,
    existingEdges: Edge[]
  ): boolean {
    // 构建邻接表
    const adjacencyList = new Map<string, string[]>();
    
    // 添加现有连接
    existingEdges.forEach(edge => {
      if (!adjacencyList.has(edge.source)) {
        adjacencyList.set(edge.source, []);
      }
      adjacencyList.get(edge.source)!.push(edge.target);
    });

    // 添加待验证的连接
    if (!adjacencyList.has(sourceId)) {
      adjacencyList.set(sourceId, []);
    }
    adjacencyList.get(sourceId)!.push(targetId);

    // 从目标节点开始 DFS，看是否能到达源节点
    const visited = new Set<string>();
    const visiting = new Set<string>();

    const dfs = (nodeId: string): boolean => {
      if (visiting.has(nodeId)) {
        return true; // 发现循环
      }
      if (visited.has(nodeId)) {
        return false;
      }

      visiting.add(nodeId);
      const neighbors = adjacencyList.get(nodeId) || [];

      for (const neighbor of neighbors) {
        if (dfs(neighbor)) {
          return true;
        }
      }

      visiting.delete(nodeId);
      visited.add(nodeId);
      return false;
    };

    return dfs(sourceId);
  }

  /**
   * 获取节点的输入/输出兼容性
   */
  getNodeCompatibility(nodeType: string): { 
    canReceiveInputs: boolean; 
    canProduceOutputs: boolean;
    inputTypes: string[];
    outputTypes: string[];
  } {
    const definition = this.nodeDefinitions.find(def => def.type === nodeType);
    
    if (!definition) {
      // 默认兼容性
      return {
        canReceiveInputs: true,
        canProduceOutputs: true,
        inputTypes: [],
        outputTypes: [],
      };
    }

    return {
      canReceiveInputs: definition.inputs.length > 0,
      canProduceOutputs: definition.outputs.length > 0,
      inputTypes: definition.inputs.map(input => input.type),
      outputTypes: definition.outputs.map(output => output.type),
    };
  }

  /**
   * 检查连接的数据类型兼容性
   */
  validateDataTypeCompatibility(
    sourceNode: Node,
    targetNode: Node
  ): { isCompatible: boolean; reason?: string } {
    const sourceCompat = this.getNodeCompatibility(sourceNode.type);
    const targetCompat = this.getNodeCompatibility(targetNode.type);

    if (!sourceCompat.canProduceOutputs) {
      return { isCompatible: false, reason: '源节点无法产生输出' };
    }

    if (!targetCompat.canReceiveInputs) {
      return { isCompatible: false, reason: '目标节点无法接收输入' };
    }

    // 如果有具体的类型定义，检查类型兼容性
    if (sourceCompat.outputTypes.length > 0 && targetCompat.inputTypes.length > 0) {
      const hasCompatibleType = sourceCompat.outputTypes.some(outputType =>
        targetCompat.inputTypes.includes(outputType) || 
        outputType === 'any' || 
        targetCompat.inputTypes.includes('any')
      );

      if (!hasCompatibleType) {
        return { 
          isCompatible: false, 
          reason: `数据类型不兼容: ${sourceCompat.outputTypes.join(', ')} -> ${targetCompat.inputTypes.join(', ')}` 
        };
      }
    }

    return { isCompatible: true };
  }

  /**
   * 获取节点的连接限制
   */
  getConnectionLimits(nodeType: string): {
    maxInputConnections?: number;
    maxOutputConnections?: number;
  } {
    // 基于节点类型的连接限制
    switch (nodeType) {
      case 'start':
        return { maxInputConnections: 0, maxOutputConnections: 1 };
      case 'end':
        return { maxInputConnections: 1, maxOutputConnections: 0 };
      case 'condition':
        return { maxInputConnections: 1, maxOutputConnections: 2 };
      default:
        return {}; // 无限制
    }
  }

  /**
   * 检查连接数量限制
   */
  validateConnectionLimits(
    sourceNode: Node,
    targetNode: Node,
    existingEdges: Edge[]
  ): { isValid: boolean; reason?: string } {
    const sourceLimits = this.getConnectionLimits(sourceNode.type);
    const targetLimits = this.getConnectionLimits(targetNode.type);

    // 检查源节点输出连接数量
    if (sourceLimits.maxOutputConnections !== undefined) {
      const currentOutputs = existingEdges.filter(edge => edge.source === sourceNode.id).length;
      if (currentOutputs >= sourceLimits.maxOutputConnections) {
        return { 
          isValid: false, 
          reason: `源节点已达到最大输出连接数 (${sourceLimits.maxOutputConnections})` 
        };
      }
    }

    // 检查目标节点输入连接数量
    if (targetLimits.maxInputConnections !== undefined) {
      const currentInputs = existingEdges.filter(edge => edge.target === targetNode.id).length;
      if (currentInputs >= targetLimits.maxInputConnections) {
        return { 
          isValid: false, 
          reason: `目标节点已达到最大输入连接数 (${targetLimits.maxInputConnections})` 
        };
      }
    }

    return { isValid: true };
  }

  /**
   * 完整的连接验证（包含所有检查）
   */
  validateFullConnection(
    sourceNode: Node,
    targetNode: Node,
    existingEdges: Edge[]
  ): { isValid: boolean; reason?: string } {
    // 基本连接验证
    const basicValidation = this.validateConnection(sourceNode, targetNode, existingEdges);
    if (!basicValidation.isValid) {
      return basicValidation;
    }

    // 数据类型兼容性验证
    const typeValidation = this.validateDataTypeCompatibility(sourceNode, targetNode);
    if (!typeValidation.isCompatible) {
      return { isValid: false, reason: typeValidation.reason };
    }

    // 连接数量限制验证
    const limitValidation = this.validateConnectionLimits(sourceNode, targetNode, existingEdges);
    if (!limitValidation.isValid) {
      return limitValidation;
    }

    return { isValid: true };
  }
}