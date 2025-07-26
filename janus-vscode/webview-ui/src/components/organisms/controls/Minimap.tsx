import React from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';

interface MinimapProps {
  containerSize: { width: number; height: number };
}

export const Minimap: React.FC<MinimapProps> = ({ containerSize }) => {
  const nodes = useWorkflowStore((state) => state.nodes);
  const zoom = useUIStore((state) => state.zoom);
  const pan = useUIStore((state) => state.pan);
  const setPan = useUIStore((state) => state.setPan);

  const minimapWidth = 200;
  const minimapHeight = 150;
  const padding = 20;

  if (nodes.length === 0) return null;

  const bounds = nodes.reduce(
    (acc, node) => ({
      minX: Math.min(acc.minX, node.position.x),
      minY: Math.min(acc.minY, node.position.y),
      maxX: Math.max(acc.maxX, node.position.x + 200),
      maxY: Math.max(acc.maxY, node.position.y + 80),
    }),
    { minX: 0, minY: 0, maxX: 400, maxY: 300 }
  );

  const contentWidth = bounds.maxX - bounds.minX;
  const contentHeight = bounds.maxY - bounds.minY;
  const scale = Math.min(
    (minimapWidth - padding * 2) / contentWidth,
    (minimapHeight - padding * 2) / contentHeight
  );

  const viewportWidth = containerSize.width / zoom;
  const viewportHeight = containerSize.height / zoom;

  const handleMinimapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickX = (x - padding) / scale + bounds.minX;
    const clickY = (y - padding) / scale + bounds.minY;

    setPan({
      x: -clickX * zoom + containerSize.width / 2,
      y: -clickY * zoom + containerSize.height / 2,
    });
  };

  return (
    <div className="minimap-container">
      <div
        className="minimap-canvas"
        style={{
          width: minimapWidth,
          height: minimapHeight,
          background: 'var(--janus-color-background-secondary)',
          border: '1px solid var(--janus-color-border-default)',
          borderRadius: 'var(--janus-radius-m)',
          position: 'relative',
          cursor: 'pointer',
        }}
        onClick={handleMinimapClick}
      >
        {/* Nodes */}
        {nodes.map(node => (
          <div
            key={node.id}
            style={{
              position: 'absolute',
              left: padding + (node.position.x - bounds.minX) * scale,
              top: padding + (node.position.y - bounds.minY) * scale,
              width: Math.max(2, 200 * scale),
              height: Math.max(1, 80 * scale),
              background: 'var(--janus-color-accent-primary)',
              borderRadius: '1px',
              opacity: 0.8,
            }}
          />
        ))}

        {/* Viewport */}
        <div
          style={{
            position: 'absolute',
            left: padding + (-pan.x / zoom - bounds.minX) * scale,
            top: padding + (-pan.y / zoom - bounds.minY) * scale,
            width: viewportWidth * scale,
            height: viewportHeight * scale,
            border: '2px solid var(--janus-color-accent-secondary)',
            background: 'rgba(99, 102, 241, 0.1)',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};