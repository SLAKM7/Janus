import { useCallback, useState, useRef } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { ConnectionValidationService } from '@/services/ConnectionValidationService';
import type { Node, Edge, Connection } from '@/types';

interface UseConnectionManagementProps {
  transform: { x: number; y: number; scale: number };
}

interface DragConnectionState {
  isConnecting: boolean;
  sourceNodeId: string | null;
  sourceHandle: string | null;
  targetNodeId: string | null;
  targetHandle: string | null;
  currentPosition: { x: number; y: number } | null;
}

export const useConnectionManagement = ({ transform }: UseConnectionManagementProps) => {
  const [dragConnectionState, setDragConnectionState] = useState<DragConnectionState>({
    isConnecting: false,
    sourceNodeId: null,
    sourceHandle: null,
    targetNodeId: null,
    targetHandle: null,
    currentPosition: null,
  });

  const validationService = useRef(new ConnectionValidationService());
  
  const nodes = useWorkflowStore((state) => state.nodes);
  const edges = useWorkflowStore((state) => state.edges);
  const connections = useWorkflowStore((state) => state.connections);
  const addEdge = useWorkflowStore((state) => state.addEdge);
  const addConnection = useWorkflowStore((state) => state.addConnection);
  const deleteEdge = useWorkflowStore((state) => state.deleteEdge);
  const removeConnection = useWorkflowStore((state) => state.removeConnection);
  const nodeDefinitions = useWorkflowStore((state) => state.nodeDefinitions);

  // 更新验证服务的节点定义
  validationService.current.updateNodeDefinitions(nodeDefinitions);

  /**
   * 开始创建连接（从源节点拖动）
   */
  const startConnection = useCallback((
    sourceNodeId: string,
    sourceHandle?: string,
    startPosition?: { x: number; y: number }
  ) => {
    setDragConnectionState({
      isConnecting: true,
      sourceNodeId,
      sourceHandle: sourceHandle || 'output',
      targetNodeId: null,
      targetHandle: null,
      currentPosition: startPosition || null,
    });
    
    // 改变鼠标样式
    document.body.style.cursor = 'crosshair';
  }, []);

  /**
   * 更新连接拖动位置
   */
  const updateConnectionPosition = useCallback((position: { x: number; y: number }) => {
    setDragConnectionState(prev => ({
      ...prev,
      currentPosition: position,
    }));
  }, []);

  /**
   * 完成连接创建
   */
  const completeConnection = useCallback((
    targetNodeId: string,
    targetHandle?: string
  ) => {
    const { sourceNodeId, sourceHandle } = dragConnectionState;
    
    if (!sourceNodeId || sourceNodeId === targetNodeId) {
      cancelConnection();
      return null;
    }

    const sourceNode = nodes.find(n => n.id === sourceNodeId);
    const targetNode = nodes.find(n => n.id === targetNodeId);
    
    if (!sourceNode || !targetNode) {
      cancelConnection();
      return null;
    }

    // 验证连接
    const validation = validationService.current.validateConnection(
      sourceNode,
      targetNode,
      edges
    );

    if (!validation.isValid) {
      console.warn('连接验证失败:', validation.reason);
      cancelConnection();
      return null;
    }

    // 创建新的边
    const edgeId = `edge_${sourceNodeId}_${targetNodeId}_${Date.now()}`;
    const newEdge: Edge = {
      id: edgeId,
      source: sourceNodeId,
      target: targetNodeId,
    };

    // 创建新的连接（包含额外信息）
    const connectionId = `conn_${sourceNodeId}_${targetNodeId}_${Date.now()}`;
    const newConnection: Connection = {
      id: connectionId,
      source: sourceNodeId,
      sourceHandle: sourceHandle || 'output',
      target: targetNodeId,
      targetHandle: targetHandle || 'input',
      data: {
        validated: true,
        createdAt: Date.now(),
      },
    };

    // 添加到存储
    addEdge(newEdge);
    addConnection(newConnection);

    // 重置状态
    cancelConnection();
    
    return { edge: newEdge, connection: newConnection };
  }, [dragConnectionState, nodes, edges, addEdge, addConnection]);

  /**
   * 取消连接创建
   */
  const cancelConnection = useCallback(() => {
    setDragConnectionState({
      isConnecting: false,
      sourceNodeId: null,
      sourceHandle: null,
      targetNodeId: null,
      targetHandle: null,
      currentPosition: null,
    });
    document.body.style.cursor = 'default';
  }, []);

  /**
   * 删除连接
   */
  const deleteConnection = useCallback((connectionId: string) => {
    const connection = connections.find(c => c.id === connectionId);
    if (!connection) return;

    // 删除对应的边
    const edge = edges.find(e => 
      e.source === connection.source && e.target === connection.target
    );
    if (edge) {
      deleteEdge(edge.id);
    }

    // 删除连接
    removeConnection(connectionId);
  }, [connections, edges, deleteEdge, removeConnection]);

  /**
   * 批量删除连接
   */
  const deleteConnections = useCallback((connectionIds: string[]) => {
    connectionIds.forEach(id => deleteConnection(id));
  }, [deleteConnection]);

  /**
   * 获取节点的所有连接
   */
  const getNodeConnections = useCallback((nodeId: string) => {
    return connections.filter(c => 
      c.source === nodeId || c.target === nodeId
    );
  }, [connections]);

  /**
   * 获取节点的输入连接
   */
  const getNodeInputConnections = useCallback((nodeId: string) => {
    return connections.filter(c => c.target === nodeId);
  }, [connections]);

  /**
   * 获取节点的输出连接
   */
  const getNodeOutputConnections = useCallback((nodeId: string) => {
    return connections.filter(c => c.source === nodeId);
  }, [connections]);

  /**
   * 检查两个节点之间是否已连接
   */
  const areNodesConnected = useCallback((nodeId1: string, nodeId2: string) => {
    return edges.some(e => 
      (e.source === nodeId1 && e.target === nodeId2) ||
      (e.source === nodeId2 && e.target === nodeId1)
    );
  }, [edges]);

  /**
   * 自动连接节点（基于位置和类型）
   */
  const autoConnect = useCallback((nodeIds?: string[]) => {
    const nodesToConnect = nodeIds 
      ? nodes.filter(n => nodeIds.includes(n.id))
      : nodes;

    if (nodesToConnect.length < 2) return [];

    // 按位置排序（从左到右，从上到下）
    const sortedNodes = [...nodesToConnect].sort((a, b) => {
      if (Math.abs(a.position.y - b.position.y) < 50) {
        return a.position.x - b.position.x;
      }
      return a.position.y - b.position.y;
    });

    const newConnections: { edge: Edge; connection: Connection }[] = [];

    // 连续连接相邻节点
    for (let i = 0; i < sortedNodes.length - 1; i++) {
      const sourceNode = sortedNodes[i];
      const targetNode = sortedNodes[i + 1];

      // 检查是否已连接
      if (areNodesConnected(sourceNode.id, targetNode.id)) {
        continue;
      }

      // 验证连接
      const validation = validationService.current.validateConnection(
        sourceNode,
        targetNode,
        edges
      );

      if (validation.isValid) {
        const edgeId = `edge_${sourceNode.id}_${targetNode.id}_${Date.now()}`;
        const connectionId = `conn_${sourceNode.id}_${targetNode.id}_${Date.now()}`;

        const newEdge: Edge = {
          id: edgeId,
          source: sourceNode.id,
          target: targetNode.id,
        };

        const newConnection: Connection = {
          id: connectionId,
          source: sourceNode.id,
          sourceHandle: 'output',
          target: targetNode.id,
          targetHandle: 'input',
          data: { autoConnected: true },
        };

        addEdge(newEdge);
        addConnection(newConnection);
        
        newConnections.push({ edge: newEdge, connection: newConnection });
      }
    }

    return newConnections;
  }, [nodes, edges, addEdge, addConnection, areNodesConnected]);

  /**
   * 重新布线（删除所有连接后重新自动连接）
   */
  const rewireConnections = useCallback((nodeIds?: string[]) => {
    const targetNodes = nodeIds 
      ? nodes.filter(n => nodeIds.includes(n.id))
      : nodes;

    // 删除相关的所有连接
    const connectionsToDelete = connections.filter(c =>
      targetNodes.some(n => n.id === c.source || n.id === c.target)
    );
    
    const edgesToDelete = edges.filter(e =>
      targetNodes.some(n => n.id === e.source || n.id === e.target)
    );

    // 删除
    connectionsToDelete.forEach(c => removeConnection(c.id));
    edgesToDelete.forEach(e => deleteEdge(e.id));

    // 重新自动连接
    return autoConnect(nodeIds);
  }, [nodes, edges, connections, deleteEdge, removeConnection, autoConnect]);

  return {
    // State
    dragConnectionState,
    
    // Actions
    startConnection,
    updateConnectionPosition,
    completeConnection,
    cancelConnection,
    deleteConnection,
    deleteConnections,
    
    // Queries
    getNodeConnections,
    getNodeInputConnections,
    getNodeOutputConnections,
    areNodesConnected,
    
    // Auto operations
    autoConnect,
    rewireConnections,
  };
};