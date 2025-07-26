import { useCallback } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import { useCanvasInteraction } from './useCanvasInteraction';
import type { Node } from '@/types';

export const useContextMenu = () => {
  const showContextMenu = useUIStore((state) => state.showContextMenu);
  const hideContextMenu = useUIStore((state) => state.hideContextMenu);
  const contextMenu = useUIStore((state) => state.contextMenu);
  
  const nodes = useWorkflowStore((state) => state.nodes);
  const addNode = useWorkflowStore((state) => state.addNode);
  const deleteNodes = useWorkflowStore((state) => state.deleteNodes);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const setCopiedNodes = useUIStore((state) => state.setCopiedNodes);
  const copiedNodes = useUIStore((state) => state.copiedNodes);
  const mousePosition = useUIStore((state) => state.mousePosition);
  
  const selectedNodeIds = useUIStore((state) => state.selectedNodeIds);
  const selectedNodeId = useUIStore((state) => state.selectedNodeId);
  const canvasPosition = useUIStore((state) => state.canvasPosition);
  const canvasScale = useUIStore((state) => state.canvasScale);

  const handleCanvasContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const canvasRect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    
    const canvasX = (e.clientX - canvasRect.left - canvasPosition.x) / canvasScale;
    const canvasY = (e.clientY - canvasRect.top - canvasPosition.y) / canvasScale;
    
    showContextMenu(e.clientX, e.clientY, canvasX, canvasY, 'canvas');
  }, [showContextMenu, canvasPosition, canvasScale]);

  const handleNodeContextMenu = useCallback((
    e: React.MouseEvent,
    nodeId: string,
    canvasPosition: { x: number; y: number },
    canvasScale: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    
    const canvasRect = (e.currentTarget as HTMLElement).closest('.canvas-workspace')?.getBoundingClientRect();
    if (!canvasRect) return;
    
    const canvasX = (e.clientX - canvasRect.left - canvasPosition.x) / canvasScale;
    const canvasY = (e.clientY - canvasRect.top - canvasPosition.y) / canvasScale;
    
    showContextMenu(e.clientX, e.clientY, canvasX, canvasY, 'node', nodeId);
  }, [showContextMenu]);

  const handleAddNodeFromContext = useCallback(() => {
    hideContextMenu();
    // This would open the node selector panel
  }, [hideContextMenu]);

  const handleCreateNodeFromContext = useCallback(() => {
    hideContextMenu();
    // This would open the create node panel
  }, [hideContextMenu]);

  const handleCopyNode = useCallback(() => {
    if (selectedNodeIds.length > 0) {
      const nodesToCopy = nodes.filter((n: Node) => selectedNodeIds.includes(n.id));
      setCopiedNodes(nodesToCopy);
    } else if (contextMenu.nodeId) {
      const node = nodes.find((n: Node) => n.id === contextMenu.nodeId);
      if (node) {
        setCopiedNodes([node]);
      }
    }
    hideContextMenu();
  }, [selectedNodeIds, nodes, contextMenu.nodeId, setCopiedNodes, hideContextMenu]);

  const handlePasteNode = useCallback(() => {
    if (copiedNodes.length === 0) return;

    const nodeWidth = 200;
    const nodeHeight = 80;
    
    const pastePosition = { x: mousePosition.x || 200, y: mousePosition.y || 200 };
    
    // Ensure boundaries
    const minX = 0;
    const maxX = 4000 - nodeWidth;
    const minY = 0;
    const maxY = 3000 - nodeHeight;
    
    const originalMinX = Math.min(...copiedNodes.map(n => n.position.x));
    const originalMinY = Math.min(...copiedNodes.map(n => n.position.y));
    
    const offsetX = pastePosition.x - originalMinX;
    const offsetY = pastePosition.y - originalMinY;
    
    const newNodes = copiedNodes.map((node, index) => ({
      ...node,
      id: 'node-' + Date.now() + '-' + index,
      position: {
        x: Math.round(Math.max(minX, Math.min(maxX, node.position.x + offsetX))),
        y: Math.round(Math.max(minY, Math.min(maxY, node.position.y + offsetY)))
      },
      parameters: {
        ...node.parameters,
        name: `${node.parameters.name || node.type}`
      }
    }));
    
    // Add nodes to workflow
    newNodes.forEach(node => addNode(node));
    
    // Select new nodes
    const newNodeIds = newNodes.map(n => n.id);
    useUIStore.getState().setSelectedNodeIds(newNodeIds);
    useUIStore.getState().setSelectedNodeId(newNodeIds[0]);
    
    hideContextMenu();
  }, [copiedNodes, mousePosition, addNode, hideContextMenu]);

  const handleDeleteNode = useCallback(() => {
    if (selectedNodeIds.length > 0) {
      deleteNodes(selectedNodeIds);
    } else if (contextMenu.nodeId) {
      deleteNode(contextMenu.nodeId);
    }
    hideContextMenu();
  }, [selectedNodeIds, contextMenu.nodeId, deleteNodes, deleteNode, hideContextMenu]);

  const handleEditNode = useCallback(() => {
    if (contextMenu.nodeId) {
      // This would open the node details panel
    }
    hideContextMenu();
  }, [contextMenu.nodeId, hideContextMenu]);

  return {
    contextMenu,
    handleCanvasContextMenu,
    handleNodeContextMenu,
    handleAddNodeFromContext,
    handleCreateNodeFromContext,
    handleCopyNode,
    handlePasteNode,
    handleDeleteNode,
    handleEditNode,
    hideContextMenu,
  };
};