import React, { memo, useCallback } from 'react';
import type { Node } from '@/types';
import { SimpleNodeWithPorts } from '../components/SimpleNodeWithPorts/SimpleNodeWithPorts';
import type { ConnectionPort } from '../types';
import { useUIStore } from '@/store/uiStore';
import { useConnectionStore } from '@/store/connectionStore';
import { Port } from '@/types/port';
import { getNodeCategory, getNodePortConfig } from '@/config/nodePortRules';

interface CanvasNodesProps {
  nodes: Node[];
  selectedIds: string[];
  onNodeSelect: (nodeId: string, multi?: boolean) => void;
  onNodeDragStart: (nodeId: string, e: React.MouseEvent) => void;
  onNodeDragMove: (e: React.MouseEvent) => void;
  onNodeDragEnd: () => void;
  onConnectionCreate: (from: ConnectionPort, to: ConnectionPort) => void;
  onNodeContextMenu?: (nodeId: string, e: React.MouseEvent) => void;
}

export const CanvasNodes: React.FC<CanvasNodesProps> = memo(({
  nodes,
  selectedIds,
  onNodeSelect,
  onNodeDragStart,
  onNodeDragMove,
  onNodeDragEnd,
  onConnectionCreate,
  onNodeContextMenu,
}) => {
  const handleNodeClick = useCallback((nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const multi = e.shiftKey || e.ctrlKey || e.metaKey;
    onNodeSelect(nodeId, multi);
  }, [onNodeSelect]);

  const handleNodeDoubleClick = useCallback((nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      console.log('Double click node:', node);
      const setSelectedNode = useUIStore.getState().setSelectedNode;
      const setIsNodeDetailsOpen = useUIStore.getState().setIsNodeDetailsOpen;
      setSelectedNode(node);
      setIsNodeDetailsOpen(true);
    }
  }, [nodes]);

  const { startConnection } = useConnectionStore();
  
  const handlePortDragStart = useCallback((port: Port, position: { x: number; y: number }, e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('Port drag started:', port);
    startConnection({
      sourcePort: port,
      sourcePosition: position,
    });
  }, [startConnection]);

  return (
    <div className="canvas-nodes-layer" style={{ position: 'relative', width: '100%', height: '100%' }}>
      {nodes.map((node) => {
        return (
          <SimpleNodeWithPorts
            key={node.id}
            node={node}
            isSelected={selectedIds.includes(node.id)}
            onNodeClick={handleNodeClick}
            onNodeDragStart={onNodeDragStart}
            onNodeContextMenu={onNodeContextMenu}
          />
        );
      })}
    </div>
  );
});