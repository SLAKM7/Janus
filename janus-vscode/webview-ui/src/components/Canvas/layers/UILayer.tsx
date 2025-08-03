import React from 'react';
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';
import type { Size } from '@/types';
import type { CanvasTransform, CanvasInteractionState } from '@/types/Canvas';

interface UILayerProps {
  containerSize: Size;
  canvasTransform: CanvasTransform;
  interactionState: CanvasInteractionState;
  coordinateService: CanvasCoordinateService;
  gridService: GridService;
  className?: string;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onZoomReset?: () => void;
  onFitToView?: () => void;
  onEmergencyReset?: () => void;
}

/**
 * UI控件层组件
 * 负责渲染固定的UI控件，如缩放控制器、小地图等
 */
export const UILayer: React.FC<UILayerProps> = ({
  containerSize,
  canvasTransform,
  interactionState,
  coordinateService,
  gridService,
  className = '',
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onFitToView,
  onEmergencyReset,
}) => {
  const zoomPercentage = Math.round(canvasTransform.zoom * 100);
  
  // 计算缩放边界
  const minZoom = Math.max(
    CANVAS_CONFIG.ZOOM.MIN, 
    CANVAS_CONFIG.ZOOM.MIN_TO_SHOW_FULL_HEIGHT(containerSize.height)
  );
  const maxZoom = CANVAS_CONFIG.ZOOM.MAX_FOR_WORKSPACE(containerSize);

  return (
    <div className={className}>
      {/* 缩放控制器 - 右下角 */}
      <div
        className="zoom-controls"
        style={{
          position: 'absolute',
          bottom: 20,
          right: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          backgroundColor: 'var(--background-secondary, white)',
          border: '1px solid var(--border-color, #ddd)',
          borderRadius: 8,
          padding: 8,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          userSelect: 'none',
        }}
      >
        {/* 放大按钮 */}
        <button
          className="zoom-button"
          onClick={onZoomIn}
          disabled={canvasTransform.zoom >= maxZoom}
          style={{
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            backgroundColor: 'transparent',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 16,
          }}
          title="放大 (Ctrl/Cmd + +)"
        >
          +
        </button>

        {/* 缩放百分比显示 */}
        <div
          className="zoom-display"
          onClick={onZoomReset}
          style={{
            minWidth: 48,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            cursor: 'pointer',
            borderRadius: 4,
            backgroundColor: 'var(--background-tertiary, #f5f5f5)',
          }}
          title="重置缩放 (双击)"
        >
          {zoomPercentage}%
        </div>

        {/* 缩小按钮 */}
        <button
          className="zoom-button"
          onClick={onZoomOut}
          disabled={canvasTransform.zoom <= minZoom}
          style={{
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            backgroundColor: 'transparent',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 16,
          }}
          title="缩小 (Ctrl/Cmd + -)"
        >
          −
        </button>

        {/* 适合视图按钮 */}
        <button
          className="zoom-button fit-view"
          onClick={onFitToView}
          style={{
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            backgroundColor: 'transparent',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 12,
          }}
          title="适合视图"
        >
          ⌕
        </button>
      </div>

      {/* 网格控制器 - 左下角 */}
      <div
        className="grid-controls"
        style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          display: 'flex',
          gap: 8,
          backgroundColor: 'var(--background-secondary, white)',
          border: '1px solid var(--border-color, #ddd)',
          borderRadius: 8,
          padding: 8,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          userSelect: 'none',
        }}
      >
        {/* 显示网格切换 */}
        <button
          className={`grid-toggle ${gridService.isGridVisible() ? 'active' : ''}`}
          onClick={() => gridService.setGridVisible(!gridService.isGridVisible())}
          style={{
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            backgroundColor: gridService.isGridVisible() 
              ? 'var(--primary-color, #0066cc)' 
              : 'transparent',
            color: gridService.isGridVisible() ? 'white' : 'inherit',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 14,
          }}
          title="显示/隐藏网格"
        >
          ⊞
        </button>

        {/* 网格吸附切换 */}
        <button
          className={`snap-toggle ${gridService.isSnapEnabled() ? 'active' : ''}`}
          onClick={() => gridService.setSnapEnabled(!gridService.isSnapEnabled())}
          style={{
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            backgroundColor: gridService.isSnapEnabled() 
              ? 'var(--primary-color, #0066cc)' 
              : 'transparent',
            color: gridService.isSnapEnabled() ? 'white' : 'inherit',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 14,
          }}
          title="网格吸附"
        >
          ⧨
        </button>
      </div>

      {/* 坐标调试信息 - 仅开发模式 */}
      {process.env.NODE_ENV === 'development' && (
        <div
          className="coordinate-debugger"
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: 8,
            borderRadius: 4,
            fontSize: 12,
            fontFamily: 'monospace',
            lineHeight: 1.4,
          }}
        >
          <div>缩放: {canvasTransform.zoom.toFixed(2)}</div>
          <div>平移: ({canvasTransform.pan.x.toFixed(0)}, {canvasTransform.pan.y.toFixed(0)})</div>
          <div>容器: {containerSize.width} × {containerSize.height}</div>
          <div>网格: {gridService.getGridSize()}px</div>
          <div>吸附: {gridService.isSnapEnabled() ? '开' : '关'}</div>
          <button
            onClick={onEmergencyReset}
            style={{
              marginTop: 8,
              padding: '4px 8px',
              fontSize: 10,
              backgroundColor: '#ff4444',
              color: 'white',
              border: 'none',
              borderRadius: 3,
              cursor: 'pointer',
            }}
            title="紧急重置位置 (Ctrl/Cmd + Shift + R)"
          >
            🚨 重置
          </button>
        </div>
      )}
    </div>
  );
};