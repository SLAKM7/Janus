import React, { useRef, useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import { useCanvasInteraction } from '@/features/canvas/hooks/useCanvasInteraction';
import { Node } from './Node';
import type { Node as NodeType } from '@/types';

interface CanvasProps {
  containerSize: { width: number; height: number };
}

const CANVAS_WORKSPACE_WIDTH = 4000;
const CANVAS_WORKSPACE_HEIGHT = 3000;

export const Canvas: React.FC<CanvasProps> = ({ containerSize }) => {
  const canvasRef = useRef<HTMLDivElement>(null);

  const nodes = useWorkflowStore((state) => state.nodes);
  const setSelectedNode = useUIStore((state) => state.setSelectedNode);
  const setIsNodeDetailsOpen = useUIStore((state) => state.setIsNodeDetailsOpen);
  
  const selectedNodeIds = useUIStore((state) => state.selectedNodeIds);
  const selectedNodeId = useUIStore((state) => state.selectedNodeId);
  
  const { canvasTransform, interactionState, handlers } = useCanvasInteraction(
    containerSize,
    canvasRef
  );

  const handleNodeDoubleClick = (node: NodeType) => {
    setSelectedNode(node);
    setIsNodeDetailsOpen(true);
  };

  const handleNodeContextMenu = (e: React.MouseEvent, nodeId: string) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleCanvasContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className="canvas-workspace"
      ref={canvasRef}
      onMouseDown={handlers.handleMouseDown}
      onContextMenu={handleCanvasContextMenu}
      style={{
        transform: `translate(${canvasTransform.x}px, ${canvasTransform.y}px) scale(${canvasTransform.scale})`,
        transformOrigin: '0 0',
        cursor: interactionState.isPanning ? 'grabbing' : 'default',
        position: 'absolute',
        width: CANVAS_WORKSPACE_WIDTH,
        height: CANVAS_WORKSPACE_HEIGHT,
        left: '50%',
        top: '50%',
        marginLeft: -CANVAS_WORKSPACE_WIDTH / 2,
        marginTop: -CANVAS_WORKSPACE_HEIGHT / 2,
        transition: interactionState.isPanning ? 'none' : 'transform 0.1s ease-out',
      }}
    >
      {/* Canvas background grid */}
      <div
        className="workspace-background-layer"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: CANVAS_WORKSPACE_WIDTH,
          height: CANVAS_WORKSPACE_HEIGHT,
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(128, 128, 128, 0.15) 1px, transparent 0)',
          backgroundSize: '20px 20px',
          zIndex: -1,
        }}
      />

      {/* Multi-select box */}
      {interactionState.isMultiSelecting &&
        interactionState.multiSelectBox && (
          <div
            style={{
              position: 'absolute',
              left: Math.min(
                interactionState.multiSelectBox.start.x,
                interactionState.multiSelectBox.end.x
              ),
              top: Math.min(
                interactionState.multiSelectBox.start.y,
                interactionState.multiSelectBox.end.y
              ),
              width: Math.abs(
                interactionState.multiSelectBox.end.x -
                  interactionState.multiSelectBox.start.x
              ),
              height: Math.abs(
                interactionState.multiSelectBox.end.y -
                  interactionState.multiSelectBox.start.y
              ),
              border: '2px dashed var(--janus-color-border-focus)',
              backgroundColor: 'rgba(0, 123, 255, 0.1)',
              zIndex: 1000,
              pointerEvents: 'none',
            }}
          />
        )}

      {/* Nodes layer */}
      {nodes.map((node) => (
        <Node
          key={node.id}
          node={node}
          isSelected={selectedNodeIds.includes(node.id)}
          isActive={selectedNodeId === node.id}
          isDragging={interactionState.draggingNodeId === node.id}
          onDoubleClick={handleNodeDoubleClick}
          onContextMenu={handleNodeContextMenu}
        />
      ))}
    </div>
  );
};