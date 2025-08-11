import React, { useCallback, useRef, useState, useEffect } from 'react';
import { Port, PortType, getDataTypeColor } from '@/types/port';
import { useConnectionStore } from '@/store/connectionStore';
import './NodePort.css';

interface NodePortProps {
  port: Port;
  nodePosition: { x: number; y: number };
  onConnectionStart?: (port: Port) => void;
  onConnectionEnd?: (port: Port) => void;
}

export const NodePort: React.FC<NodePortProps> = ({
  port,
  nodePosition,
  onConnectionStart,
  onConnectionEnd,
}) => {
  const portRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isValidTarget, setIsValidTarget] = useState(false);
  
  const {
    startConnection,
    endConnection,
    connectingState,
    isValidConnectionTarget,
  } = useConnectionStore();

  // 检查是否为有效目标
  useEffect(() => {
    if (connectingState && port.type === 'input') {
      setIsValidTarget(isValidConnectionTarget(port));
    } else {
      setIsValidTarget(false);
    }
  }, [connectingState, port, isValidConnectionTarget]);

  // 获取端点的绝对位置
  const getPortPosition = useCallback(() => {
    if (!portRef.current) return { x: 0, y: 0 };
    const rect = portRef.current.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }, []);

  // 处理拖拽开始（仅输出端点）
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (port.type !== 'output') return;
    
    e.preventDefault();
    e.stopPropagation();
    
    setIsConnecting(true);
    const position = getPortPosition();
    
    startConnection({
      sourcePort: port,
      sourcePosition: position,
    });
    
    onConnectionStart?.(port);
  }, [port, getPortPosition, startConnection, onConnectionStart]);

  // 处理拖拽结束（仅输入端点）
  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (port.type !== 'input') return;
    if (!isValidTarget) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    endConnection(port);
    onConnectionEnd?.(port);
  }, [port, isValidTarget, endConnection, onConnectionEnd]);

  // 处理鼠标进入
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  // 处理鼠标离开
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  // 端点样式类
  const portClassName = [
    'node-port',
    `node-port--${port.type}`,
    `node-port--${port.dataType}`,
    isHovered && 'node-port--hovered',
    isConnecting && 'node-port--connecting',
    isValidTarget && 'node-port--valid-target',
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={portRef}
      className={portClassName}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-port-id={port.id}
      data-node-id={port.nodeId}
      data-port-type={port.type}
      data-port-name={port.name}
      data-data-type={port.dataType}
      style={{
        '--port-color': port.color || getDataTypeColor(port.dataType),
      } as React.CSSProperties}
    >
      <div className="node-port__inner" />
      {isHovered && (
        <div className="node-port__tooltip">
          <div className="node-port__name">{port.label || port.name}</div>
          <div className="node-port__type">{port.dataType}</div>
          {port.description && (
            <div className="node-port__description">{port.description}</div>
          )}
          {port.required && (
            <div className="node-port__required">必需</div>
          )}
        </div>
      )}
    </div>
  );
};