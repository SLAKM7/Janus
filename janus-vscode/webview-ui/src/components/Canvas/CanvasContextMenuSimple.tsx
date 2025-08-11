import React, { useCallback, useState } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import { SmartNodePicker } from '@/components/organisms/panels/SmartNodePicker/SmartNodePicker';
import './CanvasContextMenu.css';

interface CanvasContextMenuProps {
  x: number;
  y: number;
  canvasX: number;
  canvasY: number;
  nodeId?: string | null;
  onClose: () => void;
}

export const CanvasContextMenuSimple: React.FC<CanvasContextMenuProps> = ({
  x,
  y,
  canvasX,
  canvasY,
  nodeId,
  onClose,
}) => {
  const [mode, setMode] = useState<'menu' | 'picker'>('menu');
  const addNode = useWorkflowStore((state) => state.addNode);
  const removeNode = useWorkflowStore((state) => state.removeNode);
  const nodes = useWorkflowStore((state) => state.nodes);
  const openCreateNode = useUIStore((state) => state.openCreateNode);

  // Debug: Log when component mounts/unmounts
  React.useEffect(() => {
    console.log('CanvasContextMenuSimple mounted, mode:', mode);
    return () => {
      console.log('CanvasContextMenuSimple unmounting, mode:', mode);
    };
  }, [mode]);

  const handleAddNode = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    console.log('Add Node clicked - switching to picker mode');
    setMode('picker');
  }, []);

  const handleNodeSelect = useCallback((nodeType: string) => {
    console.log('Node selected:', nodeType);
    const newNode = {
      id: `${nodeType}_${Date.now()}`,
      type: nodeType,
      position: {
        x: canvasX,
        y: canvasY,
      },
      data: {
        label: nodeType,
        inputs: [],
        outputs: [],
      },
      parameters: {},
    };
    
    addNode(newNode);
    onClose();
  }, [canvasX, canvasY, addNode, onClose]);

  const handleDeleteNode = useCallback(() => {
    if (nodeId) {
      removeNode(nodeId);
    }
    onClose();
  }, [nodeId, removeNode, onClose]);

  if (mode === 'picker') {
    console.log('Rendering picker at:', { x, y });
    return (
      <SmartNodePicker
        x={x}
        y={y}
        onSelect={handleNodeSelect}
        onClose={onClose}
      />
    );
  }

  return (
    <div 
      className="canvas-context-menu"
      style={{ left: x, top: y }}
      onClick={(e) => {
        e.stopPropagation();
        console.log('Context menu clicked, preventing propagation');
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {nodeId ? (
        <>
          <div className="context-menu-item destructive" onClick={handleDeleteNode}>
            <span className="menu-icon">🗑️</span>
            <span>Delete</span>
          </div>
        </>
      ) : (
        <>
          <div className="context-menu-item" onClick={handleAddNode}>
            <span className="menu-icon">➕</span>
            <span>Add Node</span>
          </div>
          <div className="context-menu-item" onClick={() => {
            openCreateNode();
            onClose();
          }}>
            <span className="menu-icon">⭐</span>
            <span>Create New Node Type</span>
          </div>
        </>
      )}
    </div>
  );
};