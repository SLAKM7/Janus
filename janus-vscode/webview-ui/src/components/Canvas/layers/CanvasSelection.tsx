import React, { memo, useMemo } from 'react';
import type { Node } from '@/types';

interface CanvasSelectionProps {
  selectedIds: string[];
  nodes: Node[];
}

export const CanvasSelection: React.FC<CanvasSelectionProps> = memo(({
  selectedIds,
  nodes,
}) => {
  const selectionBounds = useMemo(() => {
    if (selectedIds.length === 0) return null;

    const selectedNodes = nodes.filter(n => selectedIds.includes(n.id));
    if (selectedNodes.length === 0) return null;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    selectedNodes.forEach(node => {
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + 200);
      maxY = Math.max(maxY, node.position.y + 100);
    });

    const padding = 10;
    return {
      x: minX - padding,
      y: minY - padding,
      width: maxX - minX + padding * 2,
      height: maxY - minY + padding * 2,
    };
  }, [selectedIds, nodes]);

  if (!selectionBounds || selectedIds.length <= 1) return null;

  return (
    <div
      className="canvas-selection-bounds"
      style={{
        position: 'absolute',
        left: selectionBounds.x,
        top: selectionBounds.y,
        width: selectionBounds.width,
        height: selectionBounds.height,
        border: '2px dashed var(--janus-color-primary)',
        borderRadius: 8,
        backgroundColor: 'rgba(var(--janus-color-primary-rgb), 0.05)',
        pointerEvents: 'none',
        animation: 'selection-pulse 2s infinite',
      }}
    >
      <div
        className="selection-info"
        style={{
          position: 'absolute',
          top: -24,
          left: 0,
          padding: '2px 8px',
          background: 'var(--janus-color-primary)',
          color: 'white',
          borderRadius: 4,
          fontSize: 12,
          fontWeight: 500,
        }}
      >
        {selectedIds.length} nodes selected
      </div>

      <style>{`
        @keyframes selection-pulse {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
});