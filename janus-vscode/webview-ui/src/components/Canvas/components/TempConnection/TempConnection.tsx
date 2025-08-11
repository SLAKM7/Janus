import React from 'react';
import './TempConnection.css';

interface TempConnectionProps {
  source: { x: number; y: number };
  target: { x: number; y: number };
}

export const TempConnection: React.FC<TempConnectionProps> = ({ source, target }) => {
  // 计算贝塞尔曲线控制点
  const distance = Math.abs(target.x - source.x);
  const curvature = Math.min(distance * 0.5, 100);
  
  const path = `M ${source.x},${source.y} C ${source.x + curvature},${source.y} ${target.x - curvature},${target.y} ${target.x},${target.y}`;
  
  return (
    <svg 
      className="temp-connection"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <path
        d={path}
        className="temp-connection__path"
        fill="none"
        stroke="var(--janus-color-success, #00b894)"
        strokeWidth="2"
        strokeDasharray="5 5"
        opacity="0.6"
      />
    </svg>
  );
};