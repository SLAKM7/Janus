import React from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { Icon } from '@/components/atoms/Icon/Icon';
import './CanvasControls.css';

interface CanvasControlsProps {
  containerSize: { width: number; height: number };
}

export const CanvasControls: React.FC<CanvasControlsProps> = ({ containerSize }) => {
  const zoom = useUIStore((state) => state.zoom);
  const pan = useUIStore((state) => state.pan);
  const setZoom = useUIStore((state) => state.setZoom);
  const setPan = useUIStore((state) => state.setPan);

  const handleZoomIn = () => {
    setZoom(Math.min(zoom * 1.2, 3));
  };

  const handleZoomOut = () => {
    setZoom(Math.max(zoom / 1.2, 0.1));
  };

  const handleZoomReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFitToView = () => {
    const nodes = useWorkflowStore.getState().nodes;
    if (nodes.length === 0) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }

    const minX = Math.min(...nodes.map(n => n.position.x));
    const minY = Math.min(...nodes.map(n => n.position.y));
    const maxX = Math.max(...nodes.map(n => n.position.x + 200));
    const maxY = Math.max(...nodes.map(n => n.position.y + 80));

    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;

    const scaleX = containerSize.width / contentWidth;
    const scaleY = containerSize.height / contentHeight;
    const scale = Math.min(scaleX, scaleY) * 0.8;

    setZoom(Math.max(0.1, Math.min(scale, 2)));
    setPan({
      x: -minX * scale + (containerSize.width - contentWidth * scale) / 2,
      y: -minY * scale + (containerSize.height - contentHeight * scale) / 2
    });
  };

  return (
    <div className="canvas-controls">
      <button
        className="btn btn-ghost btn-sm"
        onClick={handleZoomIn}
        title="放大"
      >
        <Icon name="zoomIn" size="sm" />
      </button>
      <button
        className="btn btn-ghost btn-sm"
        onClick={handleZoomOut}
        title="缩小"
      >
        <Icon name="zoomOut" size="sm" />
      </button>
      <button
        className="btn btn-ghost btn-sm"
        onClick={handleZoomReset}
        title="重置视图"
      >
        <Icon name="zoomReset" size="sm" />
      </button>
      <button
        className="btn btn-ghost btn-sm"
        onClick={handleFitToView}
        title="适应视图"
      >
        <Icon name="fitToView" size="sm" />
      </button>
    </div>
  );
};