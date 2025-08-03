import React, { useState, useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import type { Position, Size } from '@/types';
import type { CanvasTransform } from '@/types/Canvas';

interface CoordinateDebuggerProps {
  coordinateService: CanvasCoordinateService;
  gridService: GridService;
  canvasTransform: CanvasTransform;
  containerSize: Size;
  className?: string;
}

/**
 * 坐标调试器组件
 * 仅在开发模式下显示，用于调试坐标转换和画布状态
 */
export const CoordinateDebugger: React.FC<CoordinateDebuggerProps> = ({
  coordinateService,
  gridService,
  canvasTransform,
  containerSize,
  className = '',
}) => {
  // 仅在开发模式下渲染
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  const [mousePos, setMousePos] = useState<Position>({ x: 0, y: 0 });
  const [canvasPos, setCanvasPos] = useState<Position>({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);

  // 监听鼠标位置
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const screenPos = { x: e.clientX, y: e.clientY };
      const canvasPosition = coordinateService.screenToCanvas(e.clientX, e.clientY);
      
      setMousePos(screenPos);
      setCanvasPos({ x: canvasPosition.x, y: canvasPosition.y });
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [coordinateService]);

  // 键盘快捷键切换显示
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Shift + D 切换调试器显示
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        setIsVisible(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, []);

  const gridConfig = gridService.getConfig();
  const viewportBounds = coordinateService.getViewportBounds();

  if (!isVisible) {
    return (
      <div
        className={`coordinate-debugger-toggle ${className}`}
        style={{
          position: 'fixed',
          top: 10,
          right: 10,
          zIndex: 10000,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '4px 8px',
          borderRadius: 4,
          fontSize: 12,
          cursor: 'pointer',
          userSelect: 'none',
        }}
        onClick={() => setIsVisible(true)}
        title="点击显示调试信息 (Ctrl/Cmd + Shift + D)"
      >
        🐛
      </div>
    );
  }

  return (
    <div
      className={`coordinate-debugger ${className}`}
      style={{
        position: 'fixed',
        top: 10,
        right: 10,
        zIndex: 10000,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        color: 'white',
        padding: 12,
        borderRadius: 8,
        fontSize: 12,
        fontFamily: 'Monaco, Consolas, "Courier New", monospace',
        lineHeight: 1.4,
        minWidth: 250,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
      }}
    >
      {/* 标题栏 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
          paddingBottom: 4,
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <span style={{ fontWeight: 'bold', color: '#4CAF50' }}>🐛 Canvas Debugger</span>
        <button
          onClick={() => setIsVisible(false)}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            fontSize: 14,
            opacity: 0.7,
          }}
          title="关闭调试器 (Ctrl/Cmd + Shift + D)"
        >
          ✕
        </button>
      </div>

      {/* 鼠标坐标 */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ color: '#FFD700', fontWeight: 'bold' }}>🖱️ Mouse Position</div>
        <div>Screen: ({mousePos.x.toFixed(0)}, {mousePos.y.toFixed(0)})</div>
        <div>Canvas: ({canvasPos.x.toFixed(2)}, {canvasPos.y.toFixed(2)})</div>
      </div>

      {/* 画布变换 */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ color: '#FF6B6B', fontWeight: 'bold' }}>🔄 Canvas Transform</div>
        <div>Scale: {(canvasTransform.zoom * 100).toFixed(1)}%</div>
        <div>Pan: ({canvasTransform.pan.x.toFixed(0)}, {canvasTransform.pan.y.toFixed(0)})</div>
      </div>

      {/* 容器信息 */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ color: '#4ECDC4', fontWeight: 'bold' }}>📐 Container</div>
        <div>Size: {containerSize.width} × {containerSize.height}</div>
        <div>Aspect: {(containerSize.width / containerSize.height).toFixed(2)}</div>
      </div>

      {/* 视口信息 */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ color: '#9B59B6', fontWeight: 'bold' }}>👁️ Viewport</div>
        <div>Left: {viewportBounds.left.toFixed(2)}</div>
        <div>Top: {viewportBounds.top.toFixed(2)}</div>
        <div>Right: {viewportBounds.right.toFixed(2)}</div>
        <div>Bottom: {viewportBounds.bottom.toFixed(2)}</div>
      </div>

      {/* 网格信息 */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ color: '#F39C12', fontWeight: 'bold' }}>⊞ Grid System</div>
        <div>Size: {gridConfig.gridSize}px</div>
        <div>Snap: {gridConfig.enableSnap ? '✅' : '❌'}</div>
        <div>Show: {gridConfig.showGrid ? '✅' : '❌'}</div>
        {gridConfig.enableSnap && (
          <div>
            Snapped: ({gridService.snapToGrid(canvasPos).x.toFixed(0)}, {gridService.snapToGrid(canvasPos).y.toFixed(0)})
          </div>
        )}
      </div>

      {/* 性能信息 */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ color: '#E74C3C', fontWeight: 'bold' }}>⚡ Performance</div>
        <div>FPS: {Math.round(1000 / 16)} (target)</div>
        <div>Memory: {(window.performance as any)?.memory?.usedJSHeapSize ? 
          `${Math.round((window.performance as any).memory.usedJSHeapSize / 1024 / 1024)}MB` : 
          'N/A'
        }</div>
      </div>

      {/* 快捷键说明 */}
      <div style={{ 
        fontSize: 10, 
        opacity: 0.7, 
        borderTop: '1px solid rgba(255, 255, 255, 0.2)', 
        paddingTop: 4,
        marginTop: 8,
      }}>
        Shortcuts: Ctrl/Cmd+Shift+D (toggle)
      </div>
    </div>
  );
};