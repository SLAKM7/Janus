import React from 'react';
import { getNodeIcon } from '@/lib/icons';
import { useUIStore } from '@/store/uiStore';
import type { Node as NodeType } from '@/types';

interface NodeProps {
  node: NodeType;
  isSelected: boolean;
  isActive: boolean;
  isDragging: boolean;
  onDoubleClick: (node: NodeType) => void;
  onContextMenu: (e: React.MouseEvent, nodeId: string) => void;
}

export const Node: React.FC<NodeProps> = ({
  node,
  isSelected,
  isActive,
  isDragging,
  onDoubleClick,
  onContextMenu,
}) => {
  return (
    <div
      className={`node ${
        isSelected ? 'selected' : ''
      } ${isDragging ? 'dragging' : ''} ${
        isActive ? 'active' : ''
      }`}
      data-node-id={node.id}
      data-node-type={node.type}
      style={{ transform: `translate(${node.position.x}px, ${node.position.y}px)` }}
      onDoubleClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onDoubleClick(node);
      }}
      onContextMenu={(e) => onContextMenu(e, node.id)}
    >
      <div className="node-icon-area">
        {getNodeIcon(node.type)}
      </div>
      <div className="node-content-area">
        <div className="node-title">{node.parameters.name || node.type}</div>
        <div className="node-type">{node.type}</div>
      </div>
    </div>
  );
};