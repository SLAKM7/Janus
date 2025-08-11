import React from 'react';
import './ConnectionLine.css';

interface ConnectionLineProps {
  id: string;
  source: { x: number; y: number };
  target: { x: number; y: number };
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const ConnectionLine: React.FC<ConnectionLineProps> = ({
  id,
  source,
  target,
  isSelected = false,
  onSelect,
  onDelete,
}) => {
  // 计算贝塞尔曲线控制点
  const distance = Math.abs(target.x - source.x);
  const curvature = Math.min(distance * 0.5, 150);
  
  const path = `M ${source.x},${source.y} C ${source.x + curvature},${source.y} ${target.x - curvature},${target.y} ${target.x},${target.y}`;
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(id);
  };
  
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(id);
  };
  
  return (
    <g className={`connection-line ${isSelected ? 'selected' : ''}`}>
      {/* 交互区域（透明粗线） */}
      <path
        d={path}
        fill="none"
        stroke="transparent"
        strokeWidth="20"
        style={{ cursor: 'pointer', pointerEvents: 'stroke' }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      />
      
      {/* 背景线（虚线） */}
      <path
        d={path}
        className="connection-line__background"
        fill="none"
        stroke="var(--janus-color-border)"
        strokeWidth="2"
        strokeDasharray="5 5"
        opacity="0.3"
      />
      
      {/* 主线 */}
      <path
        d={path}
        className="connection-line__main"
        fill="none"
        stroke={isSelected ? 'var(--janus-color-primary)' : 'var(--janus-color-text-secondary)'}
        strokeWidth={isSelected ? 3 : 2}
      />
      
      {/* 箭头 */}
      <defs>
        <marker
          id={`arrowhead-${id}`}
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={isSelected ? 'var(--janus-color-primary)' : 'var(--janus-color-text-secondary)'}
          />
        </marker>
      </defs>
      
      <path
        d={path}
        fill="none"
        stroke="none"
        markerEnd={`url(#arrowhead-${id})`}
      />
      
    </g>
  );
};