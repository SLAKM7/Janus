import React, { useState, useEffect, useRef } from 'react';
import { useNodeManagementStore } from '@/store/nodeManagementStore';
import { CanvasService } from '@/services/CanvasService';
import type { Position } from '@/types';
import './CanvasContextMenu.css';

interface CanvasContextMenuProps {
  canvasRef: React.RefObject<HTMLDivElement>;
}

export const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({ canvasRef }) => {
  const [position, setPosition] = useState<Position | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const {
    setRightClickPosition,
    setSidebarView,
    nodeTypes
  } = useNodeManagementStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
      
      // Store position in global state for node placement
      setRightClickPosition({ x, y });
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsVisible(false);
        setPosition(null);
      }
    };

    canvas.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('click', handleClickOutside);

    return () => {
      canvas.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [canvasRef, setRightClickPosition]);

  const handleAddNode = () => {
    setSidebarView('nodePicker');
    setIsVisible(false);
    setPosition(null);
  };

  const handleAddNodeAtPosition = async (nodeTypeId: string) => {
    if (!position) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const canvasX = position.x - rect.left;
    const canvasY = position.y - rect.top;

    await CanvasService.addNodeAtPosition(nodeTypeId, canvasX, canvasY);
    
    setIsVisible(false);
    setPosition(null);
  };

  if (!isVisible || !position) return null;

  return (
    <div
      ref={menuRef}
      className="canvas-context-menu"
      style={{
        position: 'fixed',
        left: position.x,
        top: position.y,
        zIndex: 1000,
      }}
    >
      <div className="context-menu-item" onClick={handleAddNode}>
        <span className="menu-icon">➕</span>
        添加节点...
      </div>
      
      {nodeTypes.length > 0 && (
        <div className="context-menu-section">
          <div className="context-menu-title">快速添加</div>
          {nodeTypes.slice(0, 5).map(nodeType => (
            <div
              key={nodeType.id}
              className="context-menu-item submenu-item"
              onClick={() => handleAddNodeAtPosition(nodeType.id)}
            >
              <span className="menu-icon">📦</span>
              {nodeType.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};