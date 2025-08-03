import type { Position } from '@/types';
import type { GridLine, Viewport, BoundingBox } from '@/types/Canvas';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';

/**
 * 网格系统服务
 * 提供网格对齐、网格线生成等功能
 */
export class GridService {
  private gridSize: number;
  private enableSnap: boolean;
  private showGrid: boolean;

  constructor(
    gridSize: number = CANVAS_CONFIG.WORKSPACE.GRID_SIZE,
    enableSnap: boolean = true,
    showGrid: boolean = true
  ) {
    this.gridSize = gridSize;
    this.enableSnap = enableSnap;
    this.showGrid = showGrid;
  }

  /**
   * 获取网格大小
   */
  getGridSize(): number {
    return this.gridSize;
  }

  /**
   * 设置网格大小
   */
  setGridSize(size: number): void {
    this.gridSize = Math.max(1, size);
  }

  /**
   * 启用/禁用网格吸附
   */
  setSnapEnabled(enabled: boolean): void {
    this.enableSnap = enabled;
  }

  /**
   * 是否启用网格吸附
   */
  isSnapEnabled(): boolean {
    return this.enableSnap;
  }

  /**
   * 显示/隐藏网格
   */
  setGridVisible(visible: boolean): void {
    this.showGrid = visible;
  }

  /**
   * 是否显示网格
   */
  isGridVisible(): boolean {
    return this.showGrid;
  }

  /**
   * 将位置吸附到网格
   */
  snapToGrid(position: Position): Position {
    if (!this.enableSnap) {
      return position;
    }

    return {
      x: Math.round(position.x / this.gridSize) * this.gridSize,
      y: Math.round(position.y / this.gridSize) * this.gridSize,
    };
  }

  /**
   * 批量位置吸附到网格
   */
  batchSnapToGrid(positions: Position[]): Position[] {
    if (!this.enableSnap) {
      return positions;
    }

    return positions.map(pos => this.snapToGrid(pos));
  }

  /**
   * 将矩形吸附到网格
   */
  snapRectToGrid(position: Position, size: { width: number; height: number }): Position {
    if (!this.enableSnap) {
      return position;
    }

    // 可以选择吸附左上角、中心点或其他策略
    return this.snapToGrid(position);
  }

  /**
   * 获取指定视口范围内的网格线
   */
  getGridLines(viewport: Viewport, scale: number): GridLine[] {
    if (!this.showGrid) {
      return [];
    }

    const lines: GridLine[] = [];
    const effectiveGridSize = this.gridSize * scale;

    // 如果网格太小，不显示
    if (effectiveGridSize < 2) {
      return [];
    }

    // 计算网格的起始和结束位置
    const startX = Math.floor(viewport.x / this.gridSize) * this.gridSize;
    const endX = Math.ceil((viewport.x + viewport.width) / this.gridSize) * this.gridSize;
    const startY = Math.floor(viewport.y / this.gridSize) * this.gridSize;
    const endY = Math.ceil((viewport.y + viewport.height) / this.gridSize) * this.gridSize;

    // 生成垂直线
    for (let x = startX; x <= endX; x += this.gridSize) {
      lines.push({
        start: { x, y: viewport.y },
        end: { x, y: viewport.y + viewport.height },
        type: x % (this.gridSize * 5) === 0 ? 'major' : 'minor',
      });
    }

    // 生成水平线
    for (let y = startY; y <= endY; y += this.gridSize) {
      lines.push({
        start: { x: viewport.x, y },
        end: { x: viewport.x + viewport.width, y },
        type: y % (this.gridSize * 5) === 0 ? 'major' : 'minor',
      });
    }

    return lines;
  }

  /**
   * 获取CSS背景网格样式
   */
  getGridBackgroundStyle(scale: number): React.CSSProperties {
    if (!this.showGrid) {
      return {};
    }

    const effectiveGridSize = this.gridSize * scale;

    // 如果网格太小，不显示
    if (effectiveGridSize < 2) {
      return {};
    }

    return {
      backgroundImage: `
        radial-gradient(circle at 1px 1px, rgba(128, 128, 128, 0.15) 1px, transparent 0)
      `,
      backgroundSize: `${effectiveGridSize}px ${effectiveGridSize}px`,
    };
  }

  /**
   * 计算网格对齐的拖拽增量
   */
  getGridAlignedDelta(currentPos: Position, targetPos: Position): Position {
    if (!this.enableSnap) {
      return {
        x: targetPos.x - currentPos.x,
        y: targetPos.y - currentPos.y,
      };
    }

    const snappedTarget = this.snapToGrid(targetPos);
    return {
      x: snappedTarget.x - currentPos.x,
      y: snappedTarget.y - currentPos.y,
    };
  }

  /**
   * 获取最近的网格点
   */
  getNearestGridPoint(position: Position): Position {
    return {
      x: Math.round(position.x / this.gridSize) * this.gridSize,
      y: Math.round(position.y / this.gridSize) * this.gridSize,
    };
  }

  /**
   * 检查位置是否在网格点上
   */
  isOnGrid(position: Position, tolerance: number = 1): boolean {
    const nearest = this.getNearestGridPoint(position);
    const deltaX = Math.abs(position.x - nearest.x);
    const deltaY = Math.abs(position.y - nearest.y);
    
    return deltaX <= tolerance && deltaY <= tolerance;
  }

  /**
   * 获取网格边界框内的所有网格点
   */
  getGridPointsInBounds(bounds: BoundingBox): Position[] {
    const points: Position[] = [];
    
    const startX = Math.ceil(bounds.left / this.gridSize) * this.gridSize;
    const endX = Math.floor(bounds.right / this.gridSize) * this.gridSize;
    const startY = Math.ceil(bounds.top / this.gridSize) * this.gridSize;
    const endY = Math.floor(bounds.bottom / this.gridSize) * this.gridSize;

    for (let x = startX; x <= endX; x += this.gridSize) {
      for (let y = startY; y <= endY; y += this.gridSize) {
        points.push({ x, y });
      }
    }

    return points;
  }

  /**
   * 配置更新
   */
  updateConfig(config: {
    gridSize?: number;
    enableSnap?: boolean;
    showGrid?: boolean;
  }): void {
    if (config.gridSize !== undefined) {
      this.setGridSize(config.gridSize);
    }
    if (config.enableSnap !== undefined) {
      this.setSnapEnabled(config.enableSnap);
    }
    if (config.showGrid !== undefined) {
      this.setGridVisible(config.showGrid);
    }
  }

  /**
   * 获取当前配置
   */
  getConfig() {
    return {
      gridSize: this.gridSize,
      enableSnap: this.enableSnap,
      showGrid: this.showGrid,
    };
  }
}