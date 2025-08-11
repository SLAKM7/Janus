import React, { memo } from 'react';
import './CanvasBackground.css';

interface CanvasBackgroundProps {
  gridSize?: number;
}

export const CanvasBackground: React.FC<CanvasBackgroundProps> = memo(({ 
  gridSize = 20 
}) => {
  return (
    <div className="canvas-background">
      <svg
        className="canvas-background-grid"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="dotPattern"
            x="0"
            y="0"
            width={gridSize}
            height={gridSize}
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx={gridSize / 2}
              cy={gridSize / 2}
              r="1"
              fill="currentColor"
              opacity="0.5"
            />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#dotPattern)"
        />
      </svg>
    </div>
  );
});