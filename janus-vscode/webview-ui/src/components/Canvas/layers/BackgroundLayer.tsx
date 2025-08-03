import React from 'react';
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';
import type { Size } from '@/types';
import type { CanvasTransform, CanvasInteractionState } from '@/types/Canvas';

interface BackgroundLayerProps {
  containerSize: Size;
  canvasTransform: CanvasTransform;
  interactionState: CanvasInteractionState;
  coordinateService: CanvasCoordinateService;
  gridService: GridService;
  className?: string;
}

/**
 * 背景层组件
 * 负责渲染网格背景和画布背景
 */
export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
  containerSize,
  canvasTransform,
  coordinateService,
  gridService,
  className = '',
}) => {
  const { WORKSPACE, BACKGROUND } = CANVAS_CONFIG;

  // 计算动态背景尺寸 - 基于视口大小扩展
  const dynamicBackgroundSize = {
    width: Math.max(containerSize.width * 4, BACKGROUND.WIDTH),
    height: Math.max(containerSize.height * 4, BACKGROUND.HEIGHT),
  };

  // 计算背景网格样式
  const gridBackgroundStyle = gridService.getGridBackgroundStyle(canvasTransform.zoom);

  return (
    <div className={className}>
      {/* 外层背景 - 全屏深色背景，无网格 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: '100%',
          background: 'var(--janus-color-background-canvas, #0d1117)',
          zIndex: -20,
        }}
      />
      
      {/* 背景容器 - 动态尺寸，基于视口扩展 */}
      <div
        className="canvas-background-container"
        style={{
          transform: `translate(${canvasTransform.pan.x}px, ${canvasTransform.pan.y}px) scale(${canvasTransform.zoom})`,
          transformOrigin: '0 0',
          position: 'absolute',
          width: dynamicBackgroundSize.width,
          height: dynamicBackgroundSize.height,
          left: 0,  // 左上角坐标系统
          top: 0,
          transition: 'none',
          background: 'var(--janus-color-background-canvas, #1a1a1a)',
          border: '1px solid rgba(64, 224, 208, 0.1)',
          zIndex: -10,
          // 确保超出部分被裁剪
          overflow: 'hidden',
        }}
      />
      
      {/* 工作区指示器 - 显示实际工作区域 */}
      <div
        className="workspace-indicator"
        style={{
          transform: `translate(${canvasTransform.pan.x}px, ${canvasTransform.pan.y}px) scale(${canvasTransform.zoom})`,
          transformOrigin: '0 0',
          position: 'absolute',
          left: WORKSPACE.MIN_X,
          top: WORKSPACE.MIN_Y,
          width: WORKSPACE.MAX_X - WORKSPACE.MIN_X,
          height: WORKSPACE.MAX_Y - WORKSPACE.MIN_Y,
          border: '2px dashed rgba(64, 224, 208, 0.3)',
          background: 'rgba(64, 224, 208, 0.02)',
          zIndex: -5,
          pointerEvents: 'none',
        }}
      />
      
      {/* 背景网格层 - 在动态背景上显示网格 */}
      <div
        className="background-grid"
        style={{
          transform: `translate(${canvasTransform.pan.x}px, ${canvasTransform.pan.y}px) scale(${canvasTransform.zoom})`,
          transformOrigin: '0 0',
          position: 'absolute',
          width: dynamicBackgroundSize.width,
          height: dynamicBackgroundSize.height,
          left: 0,
          top: 0,
          ...gridBackgroundStyle,
          zIndex: -8,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};