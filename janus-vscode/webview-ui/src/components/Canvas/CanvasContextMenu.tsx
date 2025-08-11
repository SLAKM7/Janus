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

export const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({
  x,
  y,
  canvasX,
  canvasY,
  nodeId,
  onClose,
}) => {
  const [showNodePicker, setShowNodePicker] = useState(false);
  const addNode = useWorkflowStore((state) => state.addNode);
  const removeNode = useWorkflowStore((state) => state.removeNode);
  const nodes = useWorkflowStore((state) => state.nodes);
  const openCreateNode = useUIStore((state) => state.openCreateNode);
  const openNodeDetails = useUIStore((state) => state.openNodeDetails);
  const setSelectedNode = useUIStore((state) => state.setSelectedNode);
  const copiedNodes = useUIStore((state) => state.copiedNodes);
  const setCopiedNodes = useUIStore((state) => state.setCopiedNodes);

  const handleAddExistingNode = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    console.log('handleAddExistingNode clicked');
    // Use setTimeout to ensure the menu doesn't close immediately
    setTimeout(() => {
      setShowNodePicker(true);
    }, 0);
  }, []);

  const handleCreateNewNodeType = useCallback(() => {
    openCreateNode();
    onClose();
  }, [openCreateNode, onClose]);

  const handleNodeTypeSelect = useCallback((nodeType: string) => {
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
    setShowNodePicker(false);
    onClose();
  }, [canvasX, canvasY, addNode, onClose]);

  const handleEditNode = useCallback(() => {
    if (nodeId) {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        console.log('Edit node from context menu:', node);
        setSelectedNode(node);
        const setIsNodeDetailsOpen = useUIStore.getState().setIsNodeDetailsOpen;
        setIsNodeDetailsOpen(true);
      }
    }
    onClose();
  }, [nodeId, nodes, setSelectedNode, onClose]);

  const handleDeleteNode = useCallback(() => {
    if (nodeId) {
      removeNode(nodeId);
    }
    onClose();
  }, [nodeId, removeNode, onClose]);

  const handleCopyNode = useCallback(() => {
    if (nodeId) {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        setCopiedNodes([node]);
      }
    }
    onClose();
  }, [nodeId, nodes, setCopiedNodes, onClose]);

  const handlePasteNode = useCallback(() => {
    if (copiedNodes.length > 0) {
      copiedNodes.forEach((node, index) => {
        const newNode = {
          ...node,
          id: `${node.id}_copy_${Date.now()}_${index}`,
          position: {
            x: canvasX + index * 30,
            y: canvasY + index * 30,
          },
        };
        addNode(newNode);
      });
    }
    onClose();
  }, [copiedNodes, canvasX, canvasY, addNode, onClose]);

  const handleDuplicateNode = useCallback(() => {
    if (nodeId) {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        const newNode = {
          ...node,
          id: `${node.id}_duplicate_${Date.now()}`,
          position: {
            x: node.position.x + 30,
            y: node.position.y + 30,
          },
        };
        addNode(newNode);
      }
    }
    onClose();
  }, [nodeId, nodes, addNode, onClose]);

  // If showing node picker, render it instead of menu
  if (showNodePicker) {
    console.log('Rendering SmartNodePicker at position:', { x, y });
    return (
      <>
        <SmartNodePicker
          x={x}
          y={y}
          onSelect={handleNodeTypeSelect}
          onClose={() => {
            console.log('SmartNodePicker onClose called');
            setShowNodePicker(false);
            onClose();
          }}
        />
      </>
    );
  }

  return (
    <div 
      className="canvas-context-menu"
      style={{ left: x, top: y }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {nodeId ? (
        <>
          <div className="context-menu-item" onClick={handleEditNode}>
            <span className="menu-icon">✏️</span>
            <span>Edit Node</span>
            <span className="menu-shortcut">Double Click</span>
          </div>
          <div className="context-menu-item" onClick={handleDuplicateNode}>
            <span className="menu-icon">📋</span>
            <span>Duplicate</span>
            <span className="menu-shortcut">Ctrl+D</span>
          </div>
          <div className="context-menu-item" onClick={handleCopyNode}>
            <span className="menu-icon">📄</span>
            <span>Copy</span>
            <span className="menu-shortcut">Ctrl+C</span>
          </div>
          <div className="context-menu-separator" />
          <div className="context-menu-item destructive" onClick={handleDeleteNode}>
            <span className="menu-icon">🗑️</span>
            <span>Delete</span>
            <span className="menu-shortcut">Delete</span>
          </div>
        </>
      ) : (
        <>
          <div className="context-menu-item" onClick={handleAddExistingNode}>
            <span className="menu-icon">➕</span>
            <span>Add Node</span>
            <span className="menu-arrow">▶</span>
          </div>
          <div className="context-menu-item" onClick={handleCreateNewNodeType}>
            <span className="menu-icon">⭐</span>
            <span>Create New Node Type</span>
            <span className="menu-shortcut">Tab</span>
          </div>
          <div className="context-menu-separator" />
          {copiedNodes.length > 0 && (
            <div className="context-menu-item" onClick={handlePasteNode}>
              <span className="menu-icon">📋</span>
              <span>Paste</span>
              <span className="menu-shortcut">Ctrl+V</span>
            </div>
          )}
        </>
      )}
    </div>
  );
};