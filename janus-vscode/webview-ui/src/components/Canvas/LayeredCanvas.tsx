import React, { useRef, useEffect } from 'react';
import { BackgroundLayer } from './layers/BackgroundLayer';
import { ConnectionLayer } from './layers/ConnectionLayer';
import { NodeLayer } from './layers/NodeLayer';
import { InteractionLayer } from './layers/InteractionLayer';
import { UILayer } from './layers/UILayer';
import { CoordinateDebugger } from '@/components/Debug/CoordinateDebugger';
import { useCanvasInteractionV2 } from '@/hooks/useCanvasInteractionV2';
import { useUIStore } from '@/store/uiStore';
import type { Size } from '@/types';
import type { CanvasTransform, CanvasInteractionState } from '@/types/Canvas';
import './LayeredCanvas.css';

interface LayeredCanvasProps {
  containerSize: Size;
}

/**
 * 多层画布组件
 * 分离不同功能层，提升渲染性能和代码可维护性
 */
export const LayeredCanvas: React.FC<LayeredCanvasProps> = ({ containerSize }) => {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  
  const {
    canvasTransform,
    interactionState,
    handlers,
    coordinateService,
    gridService,
  } = useCanvasInteractionV2(containerSize, canvasContainerRef);

  // 层级渲染顺序（从底到顶）
  const layerProps = {
    containerSize,
    canvasTransform,
    interactionState,
    coordinateService,
    gridService,
  };

  // 点击隐藏右键菜单
  const handleClick = (e: React.MouseEvent) => {
    const { hideContextMenu } = useUIStore.getState();
    hideContextMenu();
  };

  return (
    <div 
      className="layered-canvas-container"
      ref={canvasContainerRef}
      onMouseDown={handlers.handleMouseDown}
      onContextMenu={handlers.handleContextMenu}
      onClick={handleClick}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        cursor: interactionState.isPanning ? 'grabbing' : 'default',
      }}
    >
      {/* 背景层 - 网格和背景样式 */}
      <BackgroundLayer 
        {...layerProps}
        className="canvas-layer canvas-background-layer"
      />

      {/* 连接线层 - 节点之间的连接线 */}
      <ConnectionLayer 
        {...layerProps}
        className="canvas-layer canvas-connection-layer"
      />

      {/* 节点层 - 工作流节点 */}
      <NodeLayer 
        {...layerProps}
        className="canvas-layer canvas-node-layer"
        onNodeDoubleClick={handlers.handleNodeDoubleClick}
        onNodeContextMenu={handlers.handleNodeContextMenu}
      />

      {/* 交互层 - 选择框、拖拽预览等临时元素 */}
      <InteractionLayer 
        {...layerProps}
        className="canvas-layer canvas-interaction-layer"
      />

      {/* UI控件层 - 固定的UI元素 */}
      <UILayer 
        {...layerProps}
        className="canvas-layer canvas-ui-layer"
        onZoomIn={handlers.handleZoomIn}
        onZoomOut={handlers.handleZoomOut}
        onZoomReset={handlers.handleZoomReset}
        onFitToView={handlers.handleFitToView}
        onEmergencyReset={handlers.handleEmergencyReset}
      />

      {/* 调试器 - 仅开发模式 */}
      <CoordinateDebugger
        coordinateService={coordinateService}
        gridService={gridService}
        canvasTransform={canvasTransform}
        containerSize={containerSize}
      />
    </div>
  );
};