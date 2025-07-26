import React from 'react';
import { Node } from '@/types';
import './CanvasControls.css';

interface CanvasControlsProps {
    canvasScale: number;
    canvasPosition: { x: number; y: number };
    nodes: Node[];
    onZoomIn: () => void;
    onZoomOut: () => void;
    onZoomReset: () => void;
    onFitToView: () => void;
    containerWidth?: number;
    containerHeight?: number;
}

export const CanvasControls: React.FC<CanvasControlsProps> = ({
    canvasScale,
    onZoomIn,
    onZoomOut,
    onZoomReset,
    onFitToView
}) => {
    const zoomPercentage = Math.round(canvasScale * 100);

    return (
        <div className="canvas-controls">
            <div className="canvas-controls-group">
                <button 
                    className="canvas-control-button"
                    onClick={onZoomIn}
                    title="放大 (Zoom In)"
                    disabled={canvasScale >= 3}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M8 3a.5.5 0 0 1 .5.5v4h4a.5.5 0 0 1 0 1h-4v4a.5.5 0 0 1-1 0v-4h-4a.5.5 0 0 1 0-1h4v-4A.5.5 0 0 1 8 3z"/>
                    </svg>
                </button>
                
                <button 
                    className="canvas-control-button zoom-display"
                    onClick={onZoomReset}
                    title="重置缩放 (Reset Zoom)"
                >
                    {zoomPercentage}%
                </button>
                
                <button 
                    className="canvas-control-button"
                    onClick={onZoomOut}
                    title="缩小 (Zoom Out)"
                    disabled={canvasScale <= 0.1}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M4 8a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7A.5.5 0 0 1 4 8z"/>
                    </svg>
                </button>
            </div>

            <div className="canvas-controls-group">
                <button 
                    className="canvas-control-button"
                    onClick={onFitToView}
                    title="适应视图 (Fit to View)"
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M1.5 1a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0v-4A1.5 1.5 0 0 1 1.5 0h4a.5.5 0 0 1 0 1h-4zM10 .5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 16 1.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5zM.5 10a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 0 14.5v-4a.5.5 0 0 1 .5-.5zm15 0a.5.5 0 0 1 .5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5z"/>
                    </svg>
                </button>
            </div>
        </div>
    );
};