import React from 'react';
import type { CanvasPoint } from '../types';

interface SelectionBoxProps {
  start: CanvasPoint;
  end: CanvasPoint;
}

export const SelectionBox: React.FC<SelectionBoxProps> = ({ start, end }) => {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const width = Math.abs(end.x - start.x);
  const height = Math.abs(end.y - start.y);

  return (
    <div
      className="selection-box"
      style={{
        position: 'absolute',
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${height}px`,
        border: '1px dashed var(--janus-color-accent-primary)',
        backgroundColor: 'rgba(var(--janus-color-accent-primary-rgb), 0.1)',
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    />
  );
};