import { useCallback, useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import type { Node } from '@/types';

export const useNodeInteraction = () => {
  const nodes = useWorkflowStore((state) => state.nodes);
  const setSelectedNode = useUIStore((state) => state.setSelectedNode);
  const setIsNodeDetailsOpen = useUIStore((state) => state.setIsNodeDetailsOpen);

  const handleNodeDoubleClick = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setSelectedNode(node);
      setIsNodeDetailsOpen(true);
    }
  }, [nodes, setSelectedNode, setIsNodeDetailsOpen]);

  // 添加事件监听器来处理节点双击
  useEffect(() => {
    const handleNodeDblClick = (e: CustomEvent) => {
      const nodeId = e.detail?.nodeId;
      if (nodeId) {
        handleNodeDoubleClick(nodeId);
      }
    };

    window.addEventListener('nodeDoubleClick', handleNodeDblClick as EventListener);
    return () => {
      window.removeEventListener('nodeDoubleClick', handleNodeDblClick as EventListener);
    };
  }, [handleNodeDoubleClick]);

  return {
    handleNodeDoubleClick,
  };
};