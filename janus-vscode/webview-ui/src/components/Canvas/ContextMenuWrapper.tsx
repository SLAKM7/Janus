import React, { useState, useEffect } from 'react';
import { SmartNodePicker } from '@/components/organisms/panels/SmartNodePicker/SmartNodePicker';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import './CanvasContextMenu.css';

interface ContextMenuWrapperProps {
  x: number;
  y: number;
  canvasX: number;
  canvasY: number;
  nodeId: string | null;
  onClose: () => void;
}

export const ContextMenuWrapper: React.FC<ContextMenuWrapperProps> = ({
  x,
  y,
  canvasX,
  canvasY,
  nodeId,
  onClose,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const addNode = useWorkflowStore((state) => state.addNode);
  const removeNode = useWorkflowStore((state) => state.removeNode);
  const openCreateNode = useUIStore((state) => state.openCreateNode);

  // Prevent clicks from closing the menu while in picker mode
  useEffect(() => {
    if (showPicker) {
      const handleClick = (e: MouseEvent) => {
        e.stopPropagation();
      };
      document.addEventListener('click', handleClick, true);
      return () => {
        document.removeEventListener('click', handleClick, true);
      };
    }
  }, [showPicker]);

  const handleAddNode = () => {
    console.log('Switching to node picker');
    setShowPicker(true);
  };

  const handleNodeSelect = (nodeType: string) => {
    console.log('Creating node:', nodeType);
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
  };

  const handleDeleteNode = () => {
    if (nodeId) {
      removeNode(nodeId);
    }
    onClose();
  };

  const handleCreateNewNodeType = () => {
    openCreateNode();
    onClose();
  };

  if (showPicker) {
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
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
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
          <div 
            className="context-menu-item" 
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              handleAddNode();
            }}
          >
            <span className="menu-icon">➕</span>
            <span>Add Node</span>
            <span className="menu-arrow">▶</span>
          </div>
          <div className="context-menu-item" onClick={handleCreateNewNodeType}>
            <span className="menu-icon">⭐</span>
            <span>Create New Node Type</span>
          </div>
        </>
      )}
    </div>
  );
};