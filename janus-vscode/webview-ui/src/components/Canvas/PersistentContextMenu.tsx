import React, { useState, useRef, useEffect } from 'react';
import { SmartNodePicker } from '@/components/organisms/panels/SmartNodePicker/SmartNodePicker';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import { getConstrainedPosition } from '@/utils/positionUtils';
import './CanvasContextMenu.css';

interface PersistentContextMenuProps {
  x: number;
  y: number;
  canvasX: number;
  canvasY: number;
  nodeId: string | null;
  onClose: () => void;
}

export const PersistentContextMenu: React.FC<PersistentContextMenuProps> = ({
  x,
  y,
  canvasX,
  canvasY,
  nodeId,
  onClose,
}) => {
  const [mode, setMode] = useState<'menu' | 'picker'>('menu');
  const menuRef = useRef<HTMLDivElement>(null);
  const addNode = useWorkflowStore((state) => state.addNode);
  const removeNode = useWorkflowStore((state) => state.removeNode);
  const openCreateNode = useUIStore((state) => state.openCreateNode);
  
  // Calculate constrained position
  const menuSize = { width: 200, height: 150 }; // Approximate menu size
  const pickerSize = { width: 420, height: 600 }; // SmartNodePicker size
  const constrainedPos = getConstrainedPosition(
    { x, y },
    mode === 'picker' ? pickerSize : menuSize
  );

  // Handle clicks outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        // Only close if we're not in picker mode
        if (mode === 'menu') {
          onClose();
        }
      }
    };

    // Delay adding the listener to avoid closing on the initial click
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mode, onClose]);

  const handleAddNode = () => {
    setMode('picker');
  };

  const handleNodeSelect = (nodeType: string) => {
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

  return (
    <div ref={menuRef}>
      {mode === 'picker' ? (
        <SmartNodePicker
          x={constrainedPos.x}
          y={constrainedPos.y}
          onSelect={handleNodeSelect}
          onClose={onClose}
        />
      ) : (
        <div 
          className="canvas-context-menu"
          style={{ left: constrainedPos.x, top: constrainedPos.y }}
          onContextMenu={(e) => e.preventDefault()}
          onWheel={(e) => {
            // 阻止滚轮事件冒泡到画布
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            // 阻止鼠标事件冒泡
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
              <div className="context-menu-item" onClick={handleAddNode}>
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
      )}
    </div>
  );
};