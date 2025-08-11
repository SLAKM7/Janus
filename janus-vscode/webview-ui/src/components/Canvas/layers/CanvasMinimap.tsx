import React, { memo, useMemo, useCallback } from 'react';
import type { Node } from '@/types';
import type { CanvasTransform, CanvasViewport } from '../types';
import './CanvasMinimap.css';

interface CanvasMinimapProps {
  nodes: Node[];
  transform: CanvasTransform;
  viewport: CanvasViewport;
  onViewportChange: (x: number, y: number) => void;
}

export const CanvasMinimap: React.FC<CanvasMinimapProps> = memo(({
  nodes,
  transform,
  viewport,
  onViewportChange,
}) => {
  const minimapWidth = 200;
  const minimapHeight = 150;

  const { minimapScale, minimapOffset, viewportRect, nodeBounds } = useMemo(() => {
    if (!nodes.length) {
      return {
        minimapScale: 0.05,
        minimapOffset: { x: 0, y: 0 },
        viewportRect: { x: 0, y: 0, width: minimapWidth, height: minimapHeight },
        nodeBounds: null,
      };
    }

    // 计算所有节点的边界
    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;

    nodes.forEach(node => {
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + 200);
      maxY = Math.max(maxY, node.position.y + 100);
    });

    // 添加边距
    const padding = 100;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;

    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;

    // 计算缩放比例
    const scaleX = minimapWidth / contentWidth;
    const scaleY = minimapHeight / contentHeight;
    const scale = Math.min(scaleX, scaleY) * 0.8; // 留出一些边距
    console.log('Minimap scale:', scale, 'nodes:', nodes.length, 'bounds:', { minX, minY, maxX, maxY });

    // 计算偏移以居中内容
    const offsetX = (minimapWidth - contentWidth * scale) / 2 - minX * scale;
    const offsetY = (minimapHeight - contentHeight * scale) / 2 - minY * scale;

    // 计算视口矩形
    const viewportX = (-transform.x / transform.scale) * scale + offsetX;
    const viewportY = (-transform.y / transform.scale) * scale + offsetY;
    const viewportWidth = (viewport.width / transform.scale) * scale;
    const viewportHeight = (viewport.height / transform.scale) * scale;

    return {
      minimapScale: scale,
      minimapOffset: { x: offsetX, y: offsetY },
      viewportRect: {
        x: viewportX,
        y: viewportY,
        width: viewportWidth,
        height: viewportHeight,
      },
      nodeBounds: { minX, minY, maxX, maxY },
    };
  }, [nodes, transform, viewport, minimapWidth, minimapHeight]);

  const handleMinimapClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!nodeBounds) return;

    // 转换点击位置到画布坐标
    const canvasX = (x - minimapOffset.x) / minimapScale;
    const canvasY = (y - minimapOffset.y) / minimapScale;

    // 计算新的视口位置（使点击位置成为视口中心）
    const newX = viewport.width / 2 - canvasX * transform.scale;
    const newY = viewport.height / 2 - canvasY * transform.scale;

    onViewportChange(newX, newY);
  }, [minimapScale, minimapOffset, viewport, transform.scale, onViewportChange, nodeBounds]);

  return (
    <div className="canvas-minimap">
      <div className="minimap-header">Minimap</div>
      <div 
        className="minimap-content"
        style={{ width: minimapWidth, height: minimapHeight }}
        onClick={handleMinimapClick}
      >
        {/* 背景 */}
        <div className="minimap-background" />

        {/* 节点 */}
        {nodes.map(node => {
          const x = node.position.x * minimapScale + minimapOffset.x;
          const y = node.position.y * minimapScale + minimapOffset.y;
          const width = 200 * minimapScale;
          const height = 100 * minimapScale;

          return (
            <div
              key={node.id}
              className="minimap-node"
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: Math.max(width, 4),
                height: Math.max(height, 3),
                backgroundColor: '#0984e3',
                opacity: 0.8,
                borderRadius: 1,
                minWidth: 4,
                minHeight: 3,
              }}
            />
          );
        })}

        {/* 视口指示器 */}
        <div
          className="minimap-viewport"
          style={{
            position: 'absolute',
            left: viewportRect.x,
            top: viewportRect.y,
            width: viewportRect.width,
            height: viewportRect.height,
            border: '2px solid var(--janus-color-primary)',
            backgroundColor: 'rgba(var(--janus-color-primary-rgb), 0.1)',
            borderRadius: 2,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
});