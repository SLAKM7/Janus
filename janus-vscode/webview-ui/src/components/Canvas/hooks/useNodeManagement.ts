import { useCallback, useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import type { Node, Edge, Connection } from '@/types';

interface UseNodeManagementProps {
  transform: { x: number; y: number; scale: number };
}

export const useNodeManagement = ({ transform }: UseNodeManagementProps) => {
  const [isAddingNode, setIsAddingNode] = useState(false);
  const [nodeTypeToAdd, setNodeTypeToAdd] = useState<string | null>(null);
  
  const addNode = useWorkflowStore((state) => state.addNode);
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const nodes = useWorkflowStore((state) => state.nodes);
  const nodeDefinitions = useWorkflowStore((state) => state.nodeDefinitions);
  
  /**
   * 添加节点到画布
   */
  const handleAddNode = useCallback((
    type: string,
    position?: { x: number; y: number },
    data?: any
  ) => {
    // 如果没有指定位置，使用画布中心
    const canvasPosition = position || {
      x: (window.innerWidth / 2 - transform.x) / transform.scale,
      y: (window.innerHeight / 2 - transform.y) / transform.scale,
    };

    // 查找节点定义
    const nodeDefinition = nodeDefinitions.find(def => def.type === type);
    
    // 生成唯一ID
    const nodeId = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // 创建新节点
    const newNode: Node = {
      id: nodeId,
      type: type,
      position: canvasPosition,
      data: {
        label: nodeDefinition?.name || type,
        description: nodeDefinition?.description || '',
        inputs: nodeDefinition?.inputs || [],
        outputs: nodeDefinition?.outputs || [],
        ...data,
      },
      parameters: {
        name: nodeDefinition?.name || type,
      },
    };
    
    // 添加到存储
    addNode(newNode);
    
    // 选中新添加的节点
    const setSelectedNodeIds = useUIStore.getState().setSelectedNodeIds;
    setSelectedNodeIds([nodeId]);
    
    return newNode;
  }, [addNode, nodeDefinitions, transform]);

  /**
   * 开始添加节点模式
   */
  const startAddingNode = useCallback((nodeType: string) => {
    setIsAddingNode(true);
    setNodeTypeToAdd(nodeType);
    
    // 改变鼠标样式
    document.body.style.cursor = 'crosshair';
  }, []);

  /**
   * 取消添加节点模式
   */
  const cancelAddingNode = useCallback(() => {
    setIsAddingNode(false);
    setNodeTypeToAdd(null);
    document.body.style.cursor = 'default';
  }, []);

  /**
   * 在指定位置添加节点（点击画布时）
   */
  const handleCanvasClick = useCallback((e: MouseEvent) => {
    if (!isAddingNode || !nodeTypeToAdd) return;
    
    const canvasElement = e.currentTarget as HTMLElement;
    const rect = canvasElement.getBoundingClientRect();
    
    // 计算画布坐标
    const x = (e.clientX - rect.left - transform.x) / transform.scale;
    const y = (e.clientY - rect.top - transform.y) / transform.scale;
    
    // 添加节点
    handleAddNode(nodeTypeToAdd, { x, y });
    
    // 退出添加模式
    cancelAddingNode();
  }, [isAddingNode, nodeTypeToAdd, transform, handleAddNode, cancelAddingNode]);

  /**
   * 批量添加节点
   */
  const addMultipleNodes = useCallback((
    nodeTypes: string[],
    startPosition?: { x: number; y: number }
  ) => {
    const start = startPosition || { x: 100, y: 100 };
    const spacing = { x: 200, y: 150 };
    const nodesPerRow = 4;
    
    const newNodes = nodeTypes.map((type, index) => {
      const row = Math.floor(index / nodesPerRow);
      const col = index % nodesPerRow;
      
      return handleAddNode(type, {
        x: start.x + col * spacing.x,
        y: start.y + row * spacing.y,
      });
    });
    
    return newNodes;
  }, [handleAddNode]);

  /**
   * 复制节点
   */
  const duplicateNode = useCallback((nodeId: string, offset = { x: 50, y: 50 }) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return null;
    
    const newNode: Node = {
      ...node,
      id: `${node.id}_copy_${Date.now()}`,
      position: {
        x: node.position.x + offset.x,
        y: node.position.y + offset.y,
      },
    };
    
    addNode(newNode);
    return newNode;
  }, [nodes, addNode]);

  /**
   * 批量复制节点
   */
  const duplicateNodes = useCallback((nodeIds: string[], offset = { x: 50, y: 50 }) => {
    const nodesToDuplicate = nodes.filter(n => nodeIds.includes(n.id));
    
    const newNodes = nodesToDuplicate.map((node, index) => ({
      ...node,
      id: `${node.id}_copy_${Date.now()}_${index}`,
      position: {
        x: node.position.x + offset.x,
        y: node.position.y + offset.y,
      },
    }));
    
    newNodes.forEach(node => addNode(node));
    
    // 选中新复制的节点
    const setSelectedNodeIds = useUIStore.getState().setSelectedNodeIds;
    setSelectedNodeIds(newNodes.map(n => n.id));
    
    return newNodes;
  }, [nodes, addNode]);

  /**
   * 对齐节点
   */
  const alignNodes = useCallback((
    nodeIds: string[],
    alignment: 'left' | 'right' | 'top' | 'bottom' | 'center-h' | 'center-v'
  ) => {
    const nodesToAlign = nodes.filter(n => nodeIds.includes(n.id));
    if (nodesToAlign.length < 2) return;
    
    let alignPosition: number;
    
    switch (alignment) {
      case 'left':
        alignPosition = Math.min(...nodesToAlign.map(n => n.position.x));
        nodesToAlign.forEach(node => {
          updateNode(node.id, { position: { ...node.position, x: alignPosition } });
        });
        break;
        
      case 'right':
        alignPosition = Math.max(...nodesToAlign.map(n => n.position.x));
        nodesToAlign.forEach(node => {
          updateNode(node.id, { position: { ...node.position, x: alignPosition } });
        });
        break;
        
      case 'top':
        alignPosition = Math.min(...nodesToAlign.map(n => n.position.y));
        nodesToAlign.forEach(node => {
          updateNode(node.id, { position: { ...node.position, y: alignPosition } });
        });
        break;
        
      case 'bottom':
        alignPosition = Math.max(...nodesToAlign.map(n => n.position.y));
        nodesToAlign.forEach(node => {
          updateNode(node.id, { position: { ...node.position, y: alignPosition } });
        });
        break;
        
      case 'center-h':
        const avgX = nodesToAlign.reduce((sum, n) => sum + n.position.x, 0) / nodesToAlign.length;
        nodesToAlign.forEach(node => {
          updateNode(node.id, { position: { ...node.position, x: avgX } });
        });
        break;
        
      case 'center-v':
        const avgY = nodesToAlign.reduce((sum, n) => sum + n.position.y, 0) / nodesToAlign.length;
        nodesToAlign.forEach(node => {
          updateNode(node.id, { position: { ...node.position, y: avgY } });
        });
        break;
    }
  }, [nodes, updateNode]);

  /**
   * 分布节点（均匀分布）
   */
  const distributeNodes = useCallback((
    nodeIds: string[],
    direction: 'horizontal' | 'vertical'
  ) => {
    const nodesToDistribute = nodes
      .filter(n => nodeIds.includes(n.id))
      .sort((a, b) => direction === 'horizontal' 
        ? a.position.x - b.position.x 
        : a.position.y - b.position.y
      );
    
    if (nodesToDistribute.length < 3) return;
    
    const first = nodesToDistribute[0];
    const last = nodesToDistribute[nodesToDistribute.length - 1];
    
    if (direction === 'horizontal') {
      const totalWidth = last.position.x - first.position.x;
      const spacing = totalWidth / (nodesToDistribute.length - 1);
      
      nodesToDistribute.forEach((node, index) => {
        if (index > 0 && index < nodesToDistribute.length - 1) {
          updateNode(node.id, {
            position: { ...node.position, x: first.position.x + spacing * index }
          });
        }
      });
    } else {
      const totalHeight = last.position.y - first.position.y;
      const spacing = totalHeight / (nodesToDistribute.length - 1);
      
      nodesToDistribute.forEach((node, index) => {
        if (index > 0 && index < nodesToDistribute.length - 1) {
          updateNode(node.id, {
            position: { ...node.position, y: first.position.y + spacing * index }
          });
        }
      });
    }
  }, [nodes, updateNode]);

  return {
    // State
    isAddingNode,
    nodeTypeToAdd,
    
    // Actions
    handleAddNode,
    startAddingNode,
    cancelAddingNode,
    handleCanvasClick,
    addMultipleNodes,
    duplicateNode,
    duplicateNodes,
    alignNodes,
    distributeNodes,
  };
};