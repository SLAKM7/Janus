import React from 'react';
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import type { Size } from '@/types';
import type { CanvasTransform, CanvasInteractionState } from '@/types/Canvas';

interface InteractionLayerProps {
  containerSize: Size;
  canvasTransform: CanvasTransform;
  interactionState: CanvasInteractionState;
  coordinateService: CanvasCoordinateService;
  gridService: GridService;
  className?: string;
}

/**
 * 交互层组件
 * 负责渲染选择框、拖拽预览等临时交互元素
 */
export const InteractionLayer: React.FC<InteractionLayerProps> = ({
  containerSize,
  canvasTransform,
  interactionState,
  coordinateService,
  gridService,
  className = '',
}) => {
  return (
    <div className={className}>
      <div
        className="canvas-workspace"
        style={{
          transform: `translate(${canvasTransform.pan.x}px, ${canvasTransform.pan.y}px) scale(${canvasTransform.zoom})`,
          transformOrigin: '0 0',
          position: 'absolute',
          width: 4000,
          height: 3000,
          left: '50%',
          top: '50%',
          marginLeft: -2000,
          marginTop: -1500,
          pointerEvents: 'none',
        }}
      >
        {/* 多选框 */}
        {interactionState.isMultiSelecting && interactionState.multiSelectBox && (
          <div
            className="multi-select-box"
            style={{
              position: 'absolute',
              left: Math.min(
                interactionState.multiSelectBox.start.x,
                interactionState.multiSelectBox.end.x
              ),
              top: Math.min(
                interactionState.multiSelectBox.start.y,
                interactionState.multiSelectBox.end.y
              ),
              width: Math.abs(
                interactionState.multiSelectBox.end.x - interactionState.multiSelectBox.start.x
              ),
              height: Math.abs(
                interactionState.multiSelectBox.end.y - interactionState.multiSelectBox.start.y
              ),
            }}
          />
        )}

        {/* 网格吸附提示 */}
        {gridService.isSnapEnabled() && 
         interactionState.isDragging && 
         interactionState.snapPreview && (
          <div
            className="snap-preview"
            style={{
              position: 'absolute',
              left: interactionState.snapPreview.x - 2,
              top: interactionState.snapPreview.y - 2,
              width: 4,
              height: 4,
              backgroundColor: '#ff6b6b',
              borderRadius: '50%',
              opacity: 0.8,
            }}
          />
        )}

        {/* 拖拽节点的网格吸附线 */}
        {gridService.isSnapEnabled() && 
         interactionState.isDragging && 
         interactionState.snapGuides && (
          <>
            {interactionState.snapGuides.vertical && (
              <div
                className="snap-guide vertical"
                style={{
                  position: 'absolute',
                  left: interactionState.snapGuides.vertical.x,
                  top: 0,
                  width: 1,
                  height: 3000,
                  backgroundColor: '#ff6b6b',
                  opacity: 0.6,
                }}
              />
            )}
            {interactionState.snapGuides.horizontal && (
              <div
                className="snap-guide horizontal"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: interactionState.snapGuides.horizontal.y,
                  width: 4000,
                  height: 1,
                  backgroundColor: '#ff6b6b',
                  opacity: 0.6,
                }}
              />
            )}
          </>
        )}

        {/* 复制/粘贴预览 */}
        {interactionState.isPastePreviewing && interactionState.pastePreview && (
          <div
            className="paste-preview"
            style={{
              position: 'absolute',
              left: interactionState.pastePreview.x,
              top: interactionState.pastePreview.y,
              width: 200,
              height: 80,
              border: '2px dashed #0066cc',
              backgroundColor: 'rgba(0, 102, 204, 0.1)',
              borderRadius: 8,
              opacity: 0.8,
            }}
          />
        )}
      </div>
    </div>
  );
};