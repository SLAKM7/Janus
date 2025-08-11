import React, { useRef, useEffect, useCallback, useState, useMemo } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { useConnectionStore } from '@/store/connectionStore';
import { CanvasBackground } from './layers/CanvasBackground';
import { CanvasConnections } from './layers/CanvasConnections';
import { CanvasNodes } from './layers/CanvasNodes';
import { CanvasControls } from './layers/CanvasControls';
import { CanvasSelection } from './layers/CanvasSelection';
import { CanvasMinimap } from './layers/CanvasMinimap';
import { PersistentContextMenu } from './PersistentContextMenu';
import { TempConnection } from './components/TempConnection/TempConnection';
import { useCanvasEngine } from './hooks/useCanvasEngine';
import { useCanvasKeyboard } from './hooks/useCanvasKeyboard';
import { useCanvasGestures } from './hooks/useCanvasGestures';
import type { CanvasTransform, CanvasViewport } from './types';
import './Canvas.css';

interface CanvasProps {
  className?: string;
}

export const Canvas: React.FC<CanvasProps> = ({ className }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<CanvasViewport>({
    width: 0,
    height: 0,
    x: 0,
    y: 0,
  });

  const [transform, setTransform] = useState<CanvasTransform>({
    x: 0,
    y: 0,
    scale: 1,
  });
  
  const [contextMenu, setContextMenu] = useState<{
    show: boolean;
    x: number;
    y: number;
    canvasX: number;
    canvasY: number;
    nodeId: string | null;
  }>({ show: false, x: 0, y: 0, canvasX: 0, canvasY: 0, nodeId: null });

  const nodes = useWorkflowStore((state) => state.nodes);
  const connections = useWorkflowStore((state) => state.connections);
  const selectedNodeIds = useUIStore((state) => state.selectedNodeIds);
  const isDragging = useUIStore((state) => state.isDragging);
  const connectingState = useConnectionStore((state) => state.connectingState);

  const {
    engine,
    handleNodeDragStart,
    handleNodeDragMove, 
    handleNodeDragEnd,
    handleConnectionCreate,
    handleConnectionDelete,
    handleNodeDelete,
    handleNodeSelect,
    handleMultiSelect,
    dragState,
  } = useCanvasEngine({ transform, viewport, containerRef });

  const { handleKeyDown, handleKeyUp } = useCanvasKeyboard({
    onDelete: handleNodeDelete,
    onSelectAll: () => handleMultiSelect('all'),
    onCopy: () => console.log('Copy'),
    onPaste: () => console.log('Paste'),
    onUndo: () => console.log('Undo'),
    onRedo: () => console.log('Redo'),
  });

  const {
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    isPanning,
    isZooming,
  } = useCanvasGestures({
    transform,
    onTransformChange: setTransform,
    canvasRef,
  });

  // 移除未使用的 hook，直接使用 connectionStore
  // const {
  //   isDraggingConnection,
  //   tempConnection,
  //   handlePortDragStart,
  //   getPortProps,
  // } = usePortConnection({
  //   canvasRef,
  //   transform,
  // });

  const updateViewport = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setViewport({
      width: rect.width,
      height: rect.height,
      x: rect.left,
      y: rect.top,
    });
  }, []);

  useEffect(() => {
    updateViewport();
    const resizeObserver = new ResizeObserver(updateViewport);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    window.addEventListener('resize', updateViewport);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateViewport);
    };
  }, [updateViewport]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // 当节点首次加载或从工作流浏览器进入时，自动重置视图
  useEffect(() => {
    // 确保节点已加载且视口已初始化
    if (nodes.length > 0 && viewport.width > 0 && viewport.height > 0) {
      // 使用小延迟确保DOM已渲染
      const timer = setTimeout(() => {
        handleResetView();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [nodes.length > 0, viewport.width > 0]); // 只在节点数从0变为有值时触发

  // 获取连接store的方法
  const { updateTempTarget, cancelConnection } = useConnectionStore();
  
  // 全局拖动事件处理
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      // 处理节点拖拽
      if (dragState.isDragging) {
        handleNodeDragMove(e as any);
      }
      
      // 处理连线拖拽
      if (connectingState) {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const canvasX = (e.clientX - rect.left - transform.x) / transform.scale;
        const canvasY = (e.clientY - rect.top - transform.y) / transform.scale;
        updateTempTarget({ x: canvasX, y: canvasY });
      }
    };

    const handleGlobalMouseUp = (e: MouseEvent) => {
      // 处理节点拖拽结束
      if (dragState.isDragging) {
        handleNodeDragEnd();
      }
      
      // 处理连线取消（如果没有连到有效目标）
      if (connectingState) {
        // 如果鼠标没有在有效的输入端口上释放，取消连接
        const target = document.elementFromPoint(e.clientX, e.clientY);
        const portBar = target?.closest('.port-bar--input');
        if (!portBar) {
          cancelConnection();
        }
      }
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [dragState.isDragging, handleNodeDragMove, handleNodeDragEnd, connectingState, transform, updateTempTarget, cancelConnection]);

  const handleFitToScreen = useCallback(() => {
    if (!nodes.length) return;
    
    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;
    
    nodes.forEach(node => {
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + 200);
      maxY = Math.max(maxY, node.position.y + 100);
    });
    
    const padding = 50;
    const contentWidth = maxX - minX + padding * 2;
    const contentHeight = maxY - minY + padding * 2;
    
    const scaleX = viewport.width / contentWidth;
    const scaleY = viewport.height / contentHeight;
    const scale = Math.min(Math.max(0.1, Math.min(scaleX, scaleY)), 2);
    
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    
    setTransform({
      x: viewport.width / 2 - centerX * scale,
      y: viewport.height / 2 - centerY * scale,
      scale,
    });
  }, [nodes, viewport]);

  const handleZoomIn = useCallback(() => {
    setTransform(prev => ({
      ...prev,
      scale: Math.min(prev.scale * 1.2, 3),
    }));
  }, []);

  const handleZoomOut = useCallback(() => {
    setTransform(prev => ({
      ...prev,
      scale: Math.max(prev.scale / 1.2, 0.1),
    }));
  }, []);

  const handleResetView = useCallback(() => {
    // 将第一个节点居中显示
    if (nodes.length > 0) {
      const firstNode = nodes[0];
      setTransform({
        x: viewport.width / 2 - firstNode.position.x - 100,
        y: viewport.height / 2 - firstNode.position.y - 50,
        scale: 1,
      });
    } else {
      setTransform({ x: 0, y: 0, scale: 1 });
    }
  }, [nodes, viewport]);


  const canvasStyle = useMemo(() => ({
    transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
    transformOrigin: '0 0',
    cursor: isPanning ? 'grabbing' : isDragging ? 'move' : 'default',
    // 移除所有过渡动画以获得更流畅的拖拽体验
    transition: 'none',
    willChange: 'transform',
  }), [transform, isPanning, isDragging]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    // 点击背景关闭右键菜单
    // Disabled temporarily - menu handles its own closing
    // if (contextMenu.show) {
    //   setContextMenu(prev => ({ ...prev, show: false }));
    // }
  }, [contextMenu.show]);

  const handleCanvasContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const canvasPoint = engine.screenToCanvas({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    
    setContextMenu({
      show: true,
      x: e.clientX,
      y: e.clientY,
      canvasX: canvasPoint.x,
      canvasY: canvasPoint.y,
      nodeId: null,
    });
  }, [engine]);
  
  const handleNodeContextMenu = useCallback((nodeId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      show: true,
      x: e.clientX,
      y: e.clientY,
      canvasX: 0,
      canvasY: 0,
      nodeId,
    });
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`canvas-container ${className || ''}`}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onContextMenu={handleCanvasContextMenu}
      onClick={handleCanvasClick}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: 'var(--janus-color-background)',
        touchAction: 'none',
      }}
    >
      {/* 背景层 - 固定不动 */}
      <CanvasBackground gridSize={20} />
      
      {/* 可移动视口 */}
      <div 
        ref={canvasRef}
        className="canvas-viewport"
        style={canvasStyle}
      >
        {/* 连接线层 */}
        <CanvasConnections 
          connections={connections}
          nodes={nodes}
          scale={transform.scale}
          onConnectionDelete={handleConnectionDelete}
        />
        
        {/* 节点层 */}
        <CanvasNodes 
          nodes={nodes}
          selectedIds={selectedNodeIds}
          onNodeSelect={handleNodeSelect}
          onNodeDragStart={handleNodeDragStart}
          onNodeDragMove={handleNodeDragMove}
          onNodeDragEnd={handleNodeDragEnd}
          onConnectionCreate={handleConnectionCreate}
          onNodeContextMenu={handleNodeContextMenu}
        />
        
        {/* 选中框层 */}
        <CanvasSelection 
          selectedIds={selectedNodeIds}
          nodes={nodes}
        />
        
        {/* 临时连接线层 */}
        {connectingState && connectingState.tempTarget && (
          <TempConnection
            source={connectingState.sourcePosition}
            target={connectingState.tempTarget}
          />
        )}
      </div>
      
      <CanvasControls 
        zoom={transform.scale}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitToScreen={handleFitToScreen}
        onResetView={handleResetView}
      />
      
      <CanvasMinimap
        nodes={nodes}
        transform={transform}
        viewport={viewport}
        onViewportChange={(x, y) => setTransform(prev => ({ ...prev, x, y }))}
      />
      
      {contextMenu.show && (
        <PersistentContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          canvasX={contextMenu.canvasX}
          canvasY={contextMenu.canvasY}
          nodeId={contextMenu.nodeId}
          onClose={() => setContextMenu(prev => ({ ...prev, show: false }))}
        />
      )}
    </div>
  );
};