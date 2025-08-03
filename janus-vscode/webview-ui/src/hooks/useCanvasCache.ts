import { useRef, useCallback, useEffect } from 'react';

/**
 * 画布缓存Hook - 优化DOM查询性能
 */
export const useCanvasCache = (canvasRef: React.RefObject<HTMLElement | null>) => {
  const cachedRectRef = useRef<DOMRect | null>(null);
  const frameIdRef = useRef<number | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  /**
   * 更新画布边界缓存
   */
  const updateCanvasRect = useCallback(() => {
    if (frameIdRef.current) return; // 防止重复更新

    frameIdRef.current = requestAnimationFrame(() => {
      if (canvasRef.current) {
        cachedRectRef.current = canvasRef.current.getBoundingClientRect();
      }
      frameIdRef.current = null;
    });
  }, [canvasRef]);

  /**
   * 强制更新缓存（用于外部触发）
   */
  const forceUpdateRect = useCallback(() => {
    if (frameIdRef.current) {
      cancelAnimationFrame(frameIdRef.current);
      frameIdRef.current = null;
    }
    updateCanvasRect();
  }, [updateCanvasRect]);

  /**
   * 获取缓存的边界信息
   */
  const getCachedRect = useCallback((): DOMRect | null => {
    if (!cachedRectRef.current && canvasRef.current) {
      cachedRectRef.current = canvasRef.current.getBoundingClientRect();
    }
    return cachedRectRef.current;
  }, [canvasRef]);

  // 监听画布大小变化
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 初始化缓存
    cachedRectRef.current = canvas.getBoundingClientRect();

    // 创建 ResizeObserver 监听大小变化
    resizeObserverRef.current = new ResizeObserver(() => {
      updateCanvasRect();
    });

    resizeObserverRef.current.observe(canvas);

    // 监听窗口大小变化
    const handleResize = () => updateCanvasRect();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize);

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize);
      
      // 清理待处理的动画帧
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
    };
  }, [canvasRef, updateCanvasRect]);

  return {
    getCachedRect,
    forceUpdateRect,
    updateCanvasRect,
  };
};