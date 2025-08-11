import { useCallback, useRef, useState } from 'react';
import type { CanvasTransform, CanvasPoint } from '../types';

interface UseCanvasGesturesProps {
  transform: CanvasTransform;
  onTransformChange: (transform: CanvasTransform) => void;
  canvasRef: React.RefObject<HTMLDivElement>;
}

export const useCanvasGestures = ({
  transform,
  onTransformChange,
  canvasRef,
}: UseCanvasGesturesProps) => {
  const [isPanning, setIsPanning] = useState(false);
  const [isZooming, setIsZooming] = useState(false);
  const panStartRef = useRef<CanvasPoint | null>(null);
  const transformStartRef = useRef<CanvasTransform | null>(null);
  const lastTouchDistanceRef = useRef<number | null>(null);
  const touchStartRef = useRef<Touch[] | null>(null);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    
    // 获取鼠标在容器中的位置
    const containerElement = e.currentTarget as HTMLElement;
    const rect = containerElement.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // 根据滚轮增量计算缩放比例
    const isTrackpad = Math.abs(e.deltaY) < 50;
    const zoomSpeed = isTrackpad ? 0.01 : 0.002;
    const delta = e.ctrlKey ? -e.deltaY * 0.01 : -e.deltaY * zoomSpeed;
    
    const newScale = Math.min(Math.max(0.1, transform.scale * (1 + delta)), 3);
    const scaleFactor = newScale / transform.scale;

    // 计算新的偏移量，保持鼠标位置下的点不动
    const newX = mouseX - (mouseX - transform.x) * scaleFactor;
    const newY = mouseY - (mouseY - transform.y) * scaleFactor;

    onTransformChange({
      x: newX,
      y: newY,
      scale: newScale,
    });

    setIsZooming(true);
    setTimeout(() => setIsZooming(false), 150);
  }, [transform, onTransformChange, canvasRef]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      setIsPanning(true);
      panStartRef.current = { x: e.clientX, y: e.clientY };
      transformStartRef.current = { ...transform };
    }
  }, [transform]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning || !panStartRef.current || !transformStartRef.current) return;

    const deltaX = e.clientX - panStartRef.current.x;
    const deltaY = e.clientY - panStartRef.current.y;

    onTransformChange({
      x: transformStartRef.current.x + deltaX,
      y: transformStartRef.current.y + deltaY,
      scale: transform.scale,
    });
  }, [isPanning, transform.scale, onTransformChange]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && isPanning)) {
      setIsPanning(false);
      panStartRef.current = null;
      transformStartRef.current = null;
    }
  }, [isPanning]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      
      lastTouchDistanceRef.current = distance;
      touchStartRef.current = Array.from(e.touches) as Touch[];
      setIsZooming(true);
    } else if (e.touches.length === 1) {
      const touch = e.touches[0];
      panStartRef.current = { x: touch.clientX, y: touch.clientY };
      transformStartRef.current = { ...transform };
    }
  }, [transform]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchDistanceRef.current && touchStartRef.current) {
      e.preventDefault();
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      
      const currentDistance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      
      const scale = currentDistance / lastTouchDistanceRef.current;
      const newScale = Math.min(Math.max(0.1, transform.scale * scale), 3);
      
      const centerX = (touch1.clientX + touch2.clientX) / 2;
      const centerY = (touch1.clientY + touch2.clientY) / 2;
      
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const mouseX = centerX - rect.left;
      const mouseY = centerY - rect.top;
      
      const worldX = (mouseX - transform.x) / transform.scale;
      const worldY = (mouseY - transform.y) / transform.scale;
      
      const scaleDiff = newScale - transform.scale;
      
      onTransformChange({
        x: transform.x - worldX * scaleDiff,
        y: transform.y - worldY * scaleDiff,
        scale: newScale,
      });
      
      lastTouchDistanceRef.current = currentDistance;
    } else if (e.touches.length === 1 && panStartRef.current && transformStartRef.current) {
      const touch = e.touches[0];
      const deltaX = touch.clientX - panStartRef.current.x;
      const deltaY = touch.clientY - panStartRef.current.y;
      
      onTransformChange({
        x: transformStartRef.current.x + deltaX,
        y: transformStartRef.current.y + deltaY,
        scale: transform.scale,
      });
      
      setIsPanning(true);
    }
  }, [transform, onTransformChange, canvasRef]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 0) {
      setIsPanning(false);
      setIsZooming(false);
      panStartRef.current = null;
      transformStartRef.current = null;
      lastTouchDistanceRef.current = null;
      touchStartRef.current = null;
    } else if (e.touches.length === 1) {
      setIsZooming(false);
      lastTouchDistanceRef.current = null;
      const touch = e.touches[0];
      panStartRef.current = { x: touch.clientX, y: touch.clientY };
      transformStartRef.current = { ...transform };
    }
  }, [transform]);

  return {
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    isPanning,
    isZooming,
  };
};