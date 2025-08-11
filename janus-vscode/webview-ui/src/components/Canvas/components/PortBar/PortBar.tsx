import React, { useRef, useState, useCallback } from 'react';
import { useConnectionStore } from '@/store/connectionStore';
import './PortBar.css';

interface PortBarProps {
  nodeId: string;
  type: 'input' | 'output';
  position: { x: number; y: number };
  nodeHeight: number;
  onConnectionStart?: (e: React.MouseEvent) => void;
  onConnectionEnd?: (e: React.MouseEvent) => void;
}

export const PortBar: React.FC<PortBarProps> = ({
  nodeId,
  type,
  position,
  nodeHeight,
  onConnectionStart,
  onConnectionEnd,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);
  const barRef = useRef<HTMLDivElement>(null);
  
  const {
    startConnection,
    endConnection,
    cancelConnection,
    connectingState,
    isValidConnectionTarget,
  } = useConnectionStore();

  // 处理鼠标按下 - 开始连线
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (type !== 'output') return; // 只能从输出端口开始拖拽
    
    e.preventDefault();
    e.stopPropagation();
    
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    // 记录鼠标在端口条上的相对位置
    const relativeY = e.clientY - rect.top;
    setDragStartY(relativeY);
    setIsDragging(true);
    
    // 创建端口对象
    const port = {
      id: `${nodeId}_${type}`,
      nodeId: nodeId,
      type: type as 'output',
      name: type,
      dataType: 'any' as const,
      position: 'right' as const,
      index: 0,
    };
    
    // 计算连接起点位置（考虑节点宽度）
    const nodeWidth = 180; // 简化节点的宽度
    const connectionPoint = {
      x: position.x + (type === 'output' ? nodeWidth : 0),
      y: position.y + relativeY,
    };
    
    startConnection({
      sourcePort: port,
      sourcePosition: connectionPoint,
    });
    
    onConnectionStart?.(e);
    console.log('Started connection from node:', nodeId);
  }, [nodeId, type, position, startConnection, onConnectionStart]);

  // 处理鼠标松开 - 结束连线
  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (type !== 'input') return; // 只能在输入端口结束
    if (!connectingState) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    // 创建目标端口对象
    const targetPort = {
      id: `${nodeId}_${type}`,
      nodeId: nodeId,
      type: type as 'input',
      name: type,
      dataType: 'any' as const,
      position: 'left' as const,
      index: 0,
    };
    
    // 验证并创建连接
    if (isValidConnectionTarget(targetPort)) {
      endConnection(targetPort);
      console.log('Created connection to node:', nodeId);
    } else {
      console.log('Invalid connection target');
      cancelConnection();
    }
    
    onConnectionEnd?.(e);
    setIsDragging(false);
  }, [nodeId, type, connectingState, isValidConnectionTarget, endConnection, cancelConnection, onConnectionEnd]);

  // 处理鼠标进入
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    
    // 如果正在拖拽连线，检查是否为有效目标
    if (connectingState && type === 'input') {
      const targetPort = {
        id: `${nodeId}_${type}`,
        nodeId: nodeId,
        type: type as 'input',
        name: type,
        dataType: 'any' as const,
        position: 'left' as const,
        index: 0,
      };
      
      const isValid = isValidConnectionTarget(targetPort);
      console.log('Hovering over port, valid:', isValid);
    }
  }, [nodeId, type, connectingState, isValidConnectionTarget]);

  // 处理鼠标离开
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  // 判断是否为有效目标
  const isValidTarget = connectingState && type === 'input' && 
    connectingState.sourcePort.nodeId !== nodeId;

  return (
    <div
      ref={barRef}
      className={`port-bar port-bar--${type} ${isHovered ? 'hovered' : ''} ${isValidTarget ? 'valid-target' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{
        height: nodeHeight,
        left: type === 'input' ? -8 : undefined,
        right: type === 'output' ? -8 : undefined,
      }}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-node-id={nodeId}
      data-port-type={type}
    >
      <div className="port-bar__track">
        {/* 连接点指示器 */}
        <div className="port-bar__indicator" />
        
        {/* 悬停提示 */}
        {isHovered && (
          <div className="port-bar__tooltip">
            {type === 'input' ? '输入' : '输出'}
          </div>
        )}
      </div>
    </div>
  );
};