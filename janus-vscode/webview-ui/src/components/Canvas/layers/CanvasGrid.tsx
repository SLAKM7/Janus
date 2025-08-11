import React, { useMemo } from 'react';
import type { CanvasViewport, CanvasPoint } from '../types';

interface CanvasGridProps {
  size?: number;
  scale: number;
  viewport: CanvasViewport;
  offset: CanvasPoint;
  majorLineInterval?: number;
}

export const CanvasGrid: React.FC<CanvasGridProps> = ({
  size = 20,
  scale,
  viewport,
  offset,
  majorLineInterval = 5,
}) => {
  const gridPattern = useMemo(() => {
    const effectiveSize = size * scale;
    const opacity = Math.max(0.1, Math.min(1, scale));
    const strokeWidth = Math.max(0.5, Math.min(1, scale * 0.5));
    
    const majorSize = size * majorLineInterval;
    const majorOpacity = Math.max(0.2, Math.min(1, scale * 1.2));
    const majorStrokeWidth = Math.max(1, Math.min(2, scale));

    return (
      <svg
        width={viewport.width}
        height={viewport.height}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <pattern
            id="grid-pattern"
            x={offset.x % effectiveSize}
            y={offset.y % effectiveSize}
            width={effectiveSize}
            height={effectiveSize}
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx={effectiveSize}
              cy={effectiveSize}
              r={1.5}
              fill="#b4b4b4"
              opacity={0.5}
            />
          </pattern>
          
          <pattern
            id="major-grid-pattern"
            x={offset.x % (effectiveSize * majorLineInterval)}
            y={offset.y % (effectiveSize * majorLineInterval)}
            width={effectiveSize * majorLineInterval}
            height={effectiveSize * majorLineInterval}
            patternUnits="userSpaceOnUse"
          >
            <line
              x1={0}
              y1={0}
              x2={effectiveSize * majorLineInterval}
              y2={0}
              stroke="var(--janus-color-border)"
              strokeWidth={majorStrokeWidth}
              opacity={majorOpacity * 0.4}
            />
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={effectiveSize * majorLineInterval}
              stroke="var(--janus-color-border)"
              strokeWidth={majorStrokeWidth}
              opacity={majorOpacity * 0.4}
            />
          </pattern>
        </defs>
        
        <rect
          width={viewport.width}
          height={viewport.height}
          fill="url(#grid-pattern)"
        />
        <rect
          width={viewport.width}
          height={viewport.height}
          fill="url(#major-grid-pattern)"
        />
        
        {scale > 0.5 && (
          <g>
            <line
              x1={offset.x}
              y1={0}
              x2={offset.x}
              y2={viewport.height}
              stroke="var(--janus-color-primary)"
              strokeWidth={2}
              opacity={0.3}
            />
            <line
              x1={0}
              y1={offset.y}
              x2={viewport.width}
              y2={offset.y}
              stroke="var(--janus-color-primary)"
              strokeWidth={2}
              opacity={0.3}
            />
          </g>
        )}
      </svg>
    );
  }, [size, scale, viewport, offset, majorLineInterval]);

  return gridPattern;
};