import type { Position, Size } from '@/types';
import type { 
  CanvasTransform, 
  BoundingBox, 
  CanvasPoint, 
  ScreenPoint 
} from '@/types/Canvas';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';

/**
 * 画布坐标转换服务
 * 参考 n8n 的 pan-and-zoom 功能库实现
 */
export class CanvasCoordinateService {
  private transform: CanvasTransform;
  private canvasRect: DOMRect | null = null;
  private canvasElement: HTMLElement | null = null;

  constructor(initialTransform: CanvasTransform = { pan: { x: 0, y: 0 }, zoom: 1 }) {
    this.transform = { 
      pan: { ...initialTransform.pan }, 
      zoom: initialTransform.zoom 
    };
  }

  /**
   * 设置画布元素引用
   */
  setCanvasElement(element: HTMLElement | null): void {
    this.canvasElement = element;
    this.updateCanvasRect();
  }

  /**
   * 更新画布元素的边界信息
   */
  updateCanvasRect(): void {
    if (this.canvasElement) {
      this.canvasRect = this.canvasElement.getBoundingClientRect();
    }
  }

  /**
   * 获取当前变换状态
   */
  getTransform(): CanvasTransform {
    return { 
      pan: { ...this.transform.pan }, 
      zoom: this.transform.zoom 
    };
  }

  /**
   * 设置变换状态
   */
  setTransform(transform: CanvasTransform): void {
    this.transform = { 
      pan: { ...transform.pan }, 
      zoom: transform.zoom 
    };
  }

  /**
   * 屏幕坐标转画布坐标
   * 对应 n8n 的反向转换：(Cx, Cy) = ((Sx - panOffsetX) / zoomLevel, (Sy - panOffsetY) / zoomLevel)
   */
  screenToCanvas(screenX: number, screenY: number): CanvasPoint {
    if (!this.canvasRect) {
      return { x: 0, y: 0, type: 'canvas' };
    }

    const x = (screenX - this.canvasRect.left - this.transform.pan.x) / this.transform.zoom;
    const y = (screenY - this.canvasRect.top - this.transform.pan.y) / this.transform.zoom;

    return { x, y, type: 'canvas' };
  }

  /**
   * 画布坐标转屏幕坐标
   * 对应 n8n 的公式：(Sx, Sy) = (Cx × zoomLevel + panOffsetX, Cy × zoomLevel + panOffsetY)
   */
  canvasToScreen(canvasX: number, canvasY: number): ScreenPoint {
    if (!this.canvasRect) {
      return { x: 0, y: 0, type: 'screen' };
    }

    const x = canvasX * this.transform.zoom + this.transform.pan.x + this.canvasRect.left;
    const y = canvasY * this.transform.zoom + this.transform.pan.y + this.canvasRect.top;

    return { x, y, type: 'screen' };
  }

  /**
   * 批量屏幕坐标转画布坐标（性能优化）
   */
  batchScreenToCanvas(points: Position[]): CanvasPoint[] {
    if (!this.canvasRect) {
      return points.map(() => ({ x: 0, y: 0, type: 'canvas' }));
    }

    const { left, top } = this.canvasRect;
    const { pan: { x: transformX, y: transformY }, zoom: scale } = this.transform;

    return points.map(({ x, y }) => ({
      x: (x - left - transformX) / scale,
      y: (y - top - transformY) / scale,
      type: 'canvas' as const,
    }));
  }

  /**
   * 批量画布坐标转屏幕坐标（性能优化）
   */
  batchCanvasToScreen(points: Position[]): ScreenPoint[] {
    if (!this.canvasRect) {
      return points.map(() => ({ x: 0, y: 0, type: 'screen' }));
    }

    const { left, top } = this.canvasRect;
    const { pan: { x: transformX, y: transformY }, zoom: scale } = this.transform;

    return points.map(({ x, y }) => ({
      x: x * scale + transformX + left,
      y: y * scale + transformY + top,
      type: 'screen' as const,
    }));
  }

  /**
   * 将位置约束在动态工作区边界内（节点只能在扩展工作区内）
   */
  constrainToWorkspace(position: Position, objectSize: Size, containerSize?: Size): Position {
    // 如果没有容器尺寸，使用默认工作区
    if (!containerSize) {
      const { WORKSPACE } = CANVAS_CONFIG;
      return {
        x: Math.max(WORKSPACE.MIN_X, Math.min(WORKSPACE.MAX_X - objectSize.width, position.x)),
        y: Math.max(WORKSPACE.MIN_Y, Math.min(WORKSPACE.MAX_Y - objectSize.height, position.y)),
      };
    }
    
    // 使用动态扩展的工作区
    const { BACKGROUND } = CANVAS_CONFIG;
    const dynamicBackgroundSize = {
      width: Math.max(containerSize.width * 4, BACKGROUND.WIDTH),
      height: Math.max(containerSize.height * 4, BACKGROUND.HEIGHT),
    };
    
    const extendedWorkspace = {
      minX: dynamicBackgroundSize.width * 0.1,  // 10%边距
      maxX: dynamicBackgroundSize.width * 0.9,  // 90%位置
      minY: dynamicBackgroundSize.height * 0.1, // 10%边距  
      maxY: dynamicBackgroundSize.height * 0.9, // 90%位置
    };
    
    return {
      x: Math.max(extendedWorkspace.minX, Math.min(extendedWorkspace.maxX - objectSize.width, position.x)),
      y: Math.max(extendedWorkspace.minY, Math.min(extendedWorkspace.maxY - objectSize.height, position.y)),
    };
  }

  /**
   * 检查位置是否在工作区内
   * 工作区坐标范围：(500, 500) 到 (4500, 3500)
   */
  isInWorkspace(position: Position, objectSize: Size): boolean {
    const { WORKSPACE } = CANVAS_CONFIG;
    
    return position.x >= WORKSPACE.MIN_X && 
           position.y >= WORKSPACE.MIN_Y && 
           position.x + objectSize.width <= WORKSPACE.MAX_X && 
           position.y + objectSize.height <= WORKSPACE.MAX_Y;
  }

  /**
   * 将位置约束在画布边界内（保持向后兼容）
   */
  constrainToCanvas(position: Position, objectSize: Size): Position {
    return this.constrainToWorkspace(position, objectSize);
  }

  /**
   * 检查矩形是否与工作区相交
   * 工作区坐标范围：(500, 500) 到 (4500, 3500)
   */
  intersectsCanvas(boundingBox: BoundingBox): boolean {
    const { WORKSPACE } = CANVAS_CONFIG;
    
    return !(
      boundingBox.right < WORKSPACE.MIN_X ||
      boundingBox.left > WORKSPACE.MAX_X ||
      boundingBox.bottom < WORKSPACE.MIN_Y ||
      boundingBox.top > WORKSPACE.MAX_Y
    );
  }

  /**
   * 获取当前视口在画布中的边界
   */
  getViewportBounds(): BoundingBox {
    if (!this.canvasRect) {
      return { left: 0, top: 0, right: 0, bottom: 0 };
    }

    const topLeft = this.screenToCanvas(0, 0);
    const bottomRight = this.screenToCanvas(this.canvasRect.width, this.canvasRect.height);

    return {
      left: topLeft.x,
      top: topLeft.y,
      right: bottomRight.x,
      bottom: bottomRight.y,
    };
  }

  /**
   * 计算适合视图的变换
   */
  calculateFitToViewTransform(
    nodeBounds: BoundingBox, 
    containerSize: Size,
    padding: number = CANVAS_CONFIG.VIEWPORT.FIT_TO_VIEW_PADDING
  ): CanvasTransform {
    const boundsWidth = nodeBounds.right - nodeBounds.left + padding * 2;
    const boundsHeight = nodeBounds.bottom - nodeBounds.top + padding * 2;

    const scaleX = containerSize.width / boundsWidth;
    const scaleY = containerSize.height / boundsHeight;
    const scale = Math.min(Math.min(scaleX, scaleY), CANVAS_CONFIG.ZOOM.MAX);

    const centerX = (nodeBounds.left + nodeBounds.right) / 2;
    const centerY = (nodeBounds.top + nodeBounds.bottom) / 2;

    const x = containerSize.width / 2 - centerX * scale;
    const y = containerSize.height / 2 - centerY * scale;

    return { pan: { x, y }, zoom: scale };
  }

  /**
   * 缩放到指定点（带智能边界限制）
   */
  zoomToPoint(point: Position, scaleFactor: number, containerSize: Size): CanvasTransform {
    // 计算最小缩放：确保用户能看到整个背景高度4000，但不能小于最小值
    const minScaleForFullHeight = CANVAS_CONFIG.ZOOM.MIN_TO_SHOW_FULL_HEIGHT(containerSize.height);
    const effectiveMinScale = Math.max(CANVAS_CONFIG.ZOOM.MIN, minScaleForFullHeight);
    
    // 计算最大缩放：确保用户不能缩放得太大导致看不到内容
    const maxScaleForWorkspace = CANVAS_CONFIG.ZOOM.MAX_FOR_WORKSPACE(containerSize);
    
    const newScale = Math.max(
      effectiveMinScale, 
      Math.min(maxScaleForWorkspace, this.transform.zoom * scaleFactor)
    );

    if (newScale === this.transform.zoom) {
      return this.transform;
    }

    const deltaScale = newScale - this.transform.zoom;
    const zoomOriginX = point.x - containerSize.width / 2;
    const zoomOriginY = point.y - containerSize.height / 2;

    const newX = this.transform.pan.x - zoomOriginX * (deltaScale / this.transform.zoom);
    const newY = this.transform.pan.y - zoomOriginY * (deltaScale / this.transform.zoom);

    // 缩放后应用边界限制
    const tempTransform = { pan: { x: newX, y: newY }, zoom: newScale };
    this.setTransform(tempTransform);
    return this.pan(0, 0, containerSize);
  }

  /**
   * 紧急重置到安全位置（当用户被困在边界时）
   */
  emergencyReset(containerSize: Size): CanvasTransform {
    const { BACKGROUND } = CANVAS_CONFIG;
    const scale = this.transform.zoom;
    
    // 计算动态背景尺寸
    const dynamicBackgroundSize = {
      width: Math.max(containerSize.width * 4, BACKGROUND.WIDTH),
      height: Math.max(containerSize.height * 4, BACKGROUND.HEIGHT),
    };
    
    // 动态画布中心
    const centerX = dynamicBackgroundSize.width / 2;
    const centerY = dynamicBackgroundSize.height / 2;
    
    // 将动态画布中心显示在视口中心
    const safeX = containerSize.width / 2 - centerX * scale;
    const safeY = containerSize.height / 2 - centerY * scale;
    
    console.log('🚨 紧急重置到动态安全位置:', { 
      safeX, safeY, scale, 
      dynamicCenter: { x: centerX, y: centerY },
      dynamicBackgroundSize
    });
    
    return { pan: { x: safeX, y: safeY }, zoom: scale };
  }


  /**
   * 计算动态边界范围（基于视口大小）
   */
  private calculateDynamicBounds(containerSize: Size) {
    const { WORKSPACE, BACKGROUND } = CANVAS_CONFIG;
    
    // 动态背景尺寸 - 与BackgroundLayer保持一致
    const dynamicBackgroundSize = {
      width: Math.max(containerSize.width * 4, BACKGROUND.WIDTH),
      height: Math.max(containerSize.height * 4, BACKGROUND.HEIGHT),
    };
    
    // 扩展工作区范围 - 使用百分比而不是固定像素
    const extendedWorkspace = {
      minX: dynamicBackgroundSize.width * 0.1,  // 10%边距
      maxX: dynamicBackgroundSize.width * 0.9,  // 90%位置
      minY: dynamicBackgroundSize.height * 0.1, // 10%边距  
      maxY: dynamicBackgroundSize.height * 0.9, // 90%位置
    };
    
    // 视角边界 - 工作区±少量缓冲
    const bufferRatio = 0.05; // 5%缓冲
    return {
      minX: extendedWorkspace.minX - dynamicBackgroundSize.width * bufferRatio,
      maxX: extendedWorkspace.maxX + dynamicBackgroundSize.width * bufferRatio,
      minY: extendedWorkspace.minY - dynamicBackgroundSize.height * bufferRatio,
      maxY: extendedWorkspace.maxY + dynamicBackgroundSize.height * bufferRatio,
    };
  }

  /**
   * 平移画布（基于动态边界限制）
   * 确保用户视口不能看到超出允许区域的内容
   */
  pan(deltaX: number, deltaY: number, containerSize?: Size): CanvasTransform {
    const newX = this.transform.pan.x + deltaX;
    const newY = this.transform.pan.y + deltaY;
    
    // 如果没有容器尺寸，直接返回
    if (!containerSize) {
      return {
        pan: { x: newX, y: newY },
        zoom: this.transform.zoom,
      };
    }
    
    // 使用动态边界计算
    const scale = this.transform.zoom;
    const viewBounds = this.calculateDynamicBounds(containerSize);
    
    // 性能优化：使用数学计算而不是坐标转换
    if (!this.canvasRect) {
      return { pan: { x: newX, y: newY }, zoom: scale };
    }
    
    // 计算视口在画布坐标中的边界
    const viewportLeft = -newX / scale;
    const viewportTop = -newY / scale;  
    const viewportRight = viewportLeft + containerSize.width / scale;
    const viewportBottom = viewportTop + containerSize.height / scale;
    
    let constrainedX = newX;
    let constrainedY = newY;
    
    // 水平边界约束：保证视口完全在允许范围内
    if (viewportLeft < viewBounds.minX) {
      // 左边界约束：视口左边不能小于0
      constrainedX = -viewBounds.minX * scale;
    } else if (viewportRight > viewBounds.maxX) {
      // 右边界约束：视口右边不能大于5000
      constrainedX = (containerSize.width - viewBounds.maxX * scale);
    }
    
    // 垂直边界约束：保证视口完全在允许范围内  
    if (viewportTop < viewBounds.minY) {
      // 上边界约束：视口顶部不能小于0
      constrainedY = -viewBounds.minY * scale;
    } else if (viewportBottom > viewBounds.maxY) {
      // 下边界约束：视口底部不能大于4000
      constrainedY = (containerSize.height - viewBounds.maxY * scale);
    }
    
    // 边界约束调试
    if (process.env.NODE_ENV === 'development') {
      const wasConstrained = Math.abs(constrainedX - newX) > 0.1 || Math.abs(constrainedY - newY) > 0.1;
      
      if (wasConstrained) {
        console.log('🚫 边界约束:', {
          delta: `Δ(${deltaX.toFixed(1)}, ${deltaY.toFixed(1)})`,
          transform: `(${newX.toFixed(0)}, ${newY.toFixed(0)}) → (${constrainedX.toFixed(0)}, ${constrainedY.toFixed(0)})`,
          viewport: `画布坐标 (${viewportLeft.toFixed(0)}, ${viewportTop.toFixed(0)}) 到 (${viewportRight.toFixed(0)}, ${viewportBottom.toFixed(0)})`,
          bounds: `动态范围 x:${viewBounds.minX.toFixed(0)}-${viewBounds.maxX.toFixed(0)}, y:${viewBounds.minY.toFixed(0)}-${viewBounds.maxY.toFixed(0)}`,
          violations: [
            viewportLeft < viewBounds.minX && '左边超界',
            viewportRight > viewBounds.maxX && '右边超界', 
            viewportTop < viewBounds.minY && '上边超界',
            viewportBottom > viewBounds.maxY && '下边超界'
          ].filter(Boolean).join(', ') || '无超界'
        });
      }
    }
    
    return {
      pan: { x: constrainedX, y: constrainedY },
      zoom: this.transform.zoom,
    };
  }

  /**
   * 重置变换 - 将动态画布中心显示在视口中心
   */
  reset(containerSize?: Size): CanvasTransform {
    // 如果有容器尺寸，将动态画布中心居中显示
    if (containerSize) {
      const scale = CANVAS_CONFIG.ZOOM.DEFAULT;
      const { BACKGROUND } = CANVAS_CONFIG;
      
      // 计算动态背景尺寸
      const dynamicBackgroundSize = {
        width: Math.max(containerSize.width * 4, BACKGROUND.WIDTH),
        height: Math.max(containerSize.height * 4, BACKGROUND.HEIGHT),
      };
      
      // 动态画布中心
      const centerX = dynamicBackgroundSize.width / 2;
      const centerY = dynamicBackgroundSize.height / 2;
      
      // 将动态画布中心显示在视口中心
      const x = containerSize.width / 2 - centerX * scale;
      const y = containerSize.height / 2 - centerY * scale;
      
      console.log('🔧 CanvasCoordinateService.reset (动态):', {
        container: containerSize,
        scale,
        dynamicBackgroundSize,
        dynamicCenter: { x: centerX, y: centerY },
        viewportCenter: { x: containerSize.width / 2, y: containerSize.height / 2 },
        transform: { x, y },
        note: '动态画布中心居中显示'
      });
      
      return { pan: { x, y }, zoom: scale };
    }
    
    return { pan: { x: 0, y: 0 }, zoom: CANVAS_CONFIG.ZOOM.DEFAULT };
  }
}