import React, { useRef, useEffect, useState } from 'react';
import { PortBar } from '../PortBar/PortBar';
import './SimpleNodeWithPorts.css';

interface SimpleNodeWithPortsProps {
  node: {
    id: string;
    type: string;
    position: { x: number; y: number };
    data?: any;
  };
  isSelected: boolean;
  onNodeClick: (nodeId: string, e: React.MouseEvent) => void;
  onNodeDragStart: (nodeId: string, e: React.MouseEvent) => void;
  onNodeContextMenu?: (nodeId: string, e: React.MouseEvent) => void;
}

export const SimpleNodeWithPorts: React.FC<SimpleNodeWithPortsProps> = ({
  node,
  isSelected,
  onNodeClick,
  onNodeDragStart,
  onNodeContextMenu,
}) => {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [nodeHeight, setNodeHeight] = useState(60);
  
  const isTrigger = ['Start', 'Manual', '开始', 'Schedule', 'Webhook'].includes(node.type);
  const isTerminator = ['End', 'SendResponse'].includes(node.type);
  
  // 测量节点高度
  useEffect(() => {
    if (nodeRef.current) {
      const height = nodeRef.current.offsetHeight;
      setNodeHeight(height);
    }
  }, [node.data]);
  
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onNodeDragStart(node.id, e);
  };
  
  return (
    <div
      ref={nodeRef}
      className={`simple-node-with-ports ${isSelected ? 'selected' : ''}`}
      style={{
        position: 'absolute',
        left: node.position.x,
        top: node.position.y,
      }}
      onClick={(e) => onNodeClick(node.id, e)}
      onMouseDown={handleMouseDown}
      onContextMenu={(e) => onNodeContextMenu?.(node.id, e)}
    >
      {/* 输入端口条 - 触发器节点不显示 */}
      {!isTrigger && (
        <PortBar
          nodeId={node.id}
          type="input"
          position={node.position}
          nodeHeight={nodeHeight}
        />
      )}
      
      {/* 节点主体 */}
      <div className="node-body">
        <div className="node-title">{node.data?.label || node.type}</div>
        {node.data?.description && (
          <div className="node-description">{node.data.description}</div>
        )}
      </div>
      
      {/* 输出端口条 - 终止器节点不显示 */}
      {!isTerminator && (
        <PortBar
          nodeId={node.id}
          type="output"
          position={node.position}
          nodeHeight={nodeHeight}
        />
      )}
    </div>
  );
};