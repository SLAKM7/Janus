import React, { useMemo, useCallback } from 'react';
import { Connection } from '@/types/port';
import { calculateConnectionPath } from './ConnectionPath';
import './Connection.css';

interface ConnectionProps {
  connection: Connection;
  sourcePos: { x: number; y: number };
  targetPos: { x: number; y: number };
  selected?: boolean;
  animated?: boolean;
  onSelect?: (connection: Connection) => void;
  onDelete?: (connection: Connection) => void;
}

export const ConnectionComponent: React.FC<ConnectionProps> = ({
  connection,
  sourcePos,
  targetPos,
  selected = false,
  animated = false,
  onSelect,
  onDelete,
}) => {
  // 计算连接路径
  const pathData = useMemo(() => {
    return calculateConnectionPath({
      source: sourcePos,
      target: targetPos,
      curvature: connection.style?.curvature || 0.25,
    });
  }, [sourcePos, targetPos, connection.style]);

  // 处理选中
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(connection);
  }, [connection, onSelect]);

  // 处理删除
  const handleDeleteClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(connection);
  }, [connection, onDelete]);

  const strokeColor = connection.style?.stroke || '#999';
  const strokeWidth = connection.style?.strokeWidth || 2;

  return (
    <g 
      className={`connection ${selected ? 'connection--selected' : ''} ${animated ? 'connection--animated' : ''}`}
      onClick={handleClick}
    >
      {/* 隐形的粗线条用于更容易选中 */}
      <path
        d={pathData}
        stroke="transparent"
        strokeWidth={20}
        fill="none"
        style={{ cursor: 'pointer' }}
      />
      
      {/* 实际的连接线 */}
      <path
        d={pathData}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeDasharray={connection.style?.strokeDasharray}
        fill="none"
        className="connection__path"
        markerEnd="url(#arrowhead)"
      />
      
      {/* 选中时的高亮 */}
      {selected && (
        <>
          <path
            d={pathData}
            stroke={strokeColor}
            strokeWidth={strokeWidth + 2}
            strokeOpacity={0.3}
            fill="none"
            className="connection__highlight"
          />
          
          {/* 删除按钮 */}
          <foreignObject
            x={sourcePos.x + (targetPos.x - sourcePos.x) / 2 - 10}
            y={sourcePos.y + (targetPos.y - sourcePos.y) / 2 - 10}
            width={20}
            height={20}
          >
            <button
              className="connection__delete"
              onClick={handleDeleteClick}
              title="删除连接"
            >
              ×
            </button>
          </foreignObject>
        </>
      )}
    </g>
  );
};