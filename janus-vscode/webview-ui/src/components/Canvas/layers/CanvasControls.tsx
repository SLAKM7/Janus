import React, { memo } from 'react';
import './CanvasControls.css';

interface CanvasControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitToScreen: () => void;
  onResetView: () => void;
}

export const CanvasControls: React.FC<CanvasControlsProps> = memo(({
  zoom,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
  onResetView,
}) => {
  const zoomPercentage = Math.round(zoom * 100);

  return (
    <div className="canvas-controls">
      <div className="canvas-controls-group zoom-controls">
        <button
          className="canvas-control-btn"
          onClick={onZoomOut}
          title="Zoom Out (Ctrl + -)"
          disabled={zoom <= 0.1}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2"/>
            <line x1="13" y1="13" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <line x1="5" y1="8" x2="11" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
        
        <div className="zoom-level">
          {zoomPercentage}%
        </div>
        
        <button
          className="canvas-control-btn"
          onClick={onZoomIn}
          title="Zoom In (Ctrl + +)"
          disabled={zoom >= 3}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2"/>
            <line x1="13" y1="13" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <line x1="5" y1="8" x2="11" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <line x1="8" y1="5" x2="8" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      <div className="canvas-controls-group view-controls">
        <button
          className="canvas-control-btn"
          onClick={onFitToScreen}
          title="Fit to Screen (F)"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="3" y="3" width="14" height="14" stroke="currentColor" strokeWidth="2" rx="2"/>
            <path d="M6 6 L14 14 M14 6 L6 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
        
        <button
          className="canvas-control-btn"
          onClick={onResetView}
          title="Reset View (R)"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M3 10a7 7 0 0 1 7-7v0a7 7 0 0 1 7 7v0a7 7 0 0 1-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M3 10l3-3M3 10l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className="canvas-controls-separator" />

      <div className="canvas-controls-group help-controls">
        <button
          className="canvas-control-btn"
          title="Keyboard Shortcuts"
          onClick={() => console.log('Show shortcuts')}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="3" y="7" width="14" height="10" stroke="currentColor" strokeWidth="2" rx="2"/>
            <path d="M6 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="2"/>
            <circle cx="10" cy="12" r="1" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </div>
  );
});