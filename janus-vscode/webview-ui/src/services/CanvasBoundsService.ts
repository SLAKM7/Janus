import type { Position, Size } from '@/types';
import type { BoundingBox } from '@/types/Canvas';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';

/**
 * 画布边界和约束管理服务
 */
export class CanvasBoundsService {
  private workspaceSize: Size;
  private padding: number;

  constructor(
    workspaceSize: Size = {
      width: CANVAS_CONFIG.WORKSPACE.WIDTH,
      height: CANVAS_CONFIG.WORKSPACE.HEIGHT,
    },
    padding: number = CANVAS_CONFIG.VIEWPORT.PADDING
  ) {
    this.workspaceSize = workspaceSize;
    this.padding = padding;
  }

  /**
   * 将位置约束在工作区边界内
   */
  constrainToWorkspace(position: Position, objectSize: Size): Position {
    return {
      x: Math.max(0, Math.min(this.workspaceSize.width - objectSize.width, position.x)),
      y: Math.max(0, Math.min(this.workspaceSize.height - objectSize.height, position.y)),
    };
  }

  /**
   * 批量约束位置
   */
  batchConstrainToWorkspace(positions: Position[], objectSize: Size): Position[] {
    return positions.map(pos => this.constrainToWorkspace(pos, objectSize));
  }

  /**
   * 检查对象是否在工作区内
   */
  isWithinWorkspace(position: Position, objectSize: Size): boolean {
    return (
      position.x >= 0 &&
      position.y >= 0 &&
      position.x + objectSize.width <= this.workspaceSize.width &&
      position.y + objectSize.height <= this.workspaceSize.height
    );
  }

  /**
   * 检查边界框是否与工作区相交
   */
  intersectsWorkspace(boundingBox: BoundingBox): boolean {
    return !(
      boundingBox.right < 0 ||
      boundingBox.left > this.workspaceSize.width ||
      boundingBox.bottom < 0 ||
      boundingBox.top > this.workspaceSize.height
    );
  }

  /**
   * 获取工作区边界
   */
  getWorkspaceBounds(): BoundingBox {
    return {
      left: 0,
      top: 0,
      right: this.workspaceSize.width,
      bottom: this.workspaceSize.height,
    };
  }

  /**
   * 计算对象的边界框
   */
  getObjectBounds(position: Position, size: Size): BoundingBox {
    return {
      left: position.x,
      top: position.y,
      right: position.x + size.width,
      bottom: position.y + size.height,
    };
  }

  /**
   * 计算多个对象的总边界框
   */
  getCollectiveBounds(objects: Array<{ position: Position; size: Size }>): BoundingBox | null {
    if (objects.length === 0) return null;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    objects.forEach(({ position, size }) => {
      minX = Math.min(minX, position.x);
      minY = Math.min(minY, position.y);
      maxX = Math.max(maxX, position.x + size.width);
      maxY = Math.max(maxY, position.y + size.height);
    });

    return {
      left: minX,
      top: minY,
      right: maxX,
      bottom: maxY,
    };
  }

  /**
   * 获取最佳放置位置（避免重叠）
   */
  findOptimalPosition(
    objectSize: Size,
    existingObjects: Array<{ position: Position; size: Size }>,
    preferredPosition?: Position
  ): Position {
    const startPos = preferredPosition || { x: 100, y: 100 };
    
    // 简单的网格放置算法
    const gridSize = Math.max(objectSize.width, objectSize.height) + 20;
    
    for (let row = 0; row < 50; row++) {
      for (let col = 0; col < 50; col++) {
        const candidatePos = {
          x: startPos.x + col * gridSize,
          y: startPos.y + row * gridSize,
        };

        // 检查是否在工作区内
        if (!this.isWithinWorkspace(candidatePos, objectSize)) {
          continue;
        }

        // 检查是否与现有对象重叠
        const candidateBounds = this.getObjectBounds(candidatePos, objectSize);
        const hasOverlap = existingObjects.some(obj => {
          const objBounds = this.getObjectBounds(obj.position, obj.size);
          return this.boundsOverlap(candidateBounds, objBounds);
        });

        if (!hasOverlap) {
          return candidatePos;
        }
      }
    }

    // 如果找不到合适位置，返回约束后的首选位置
    return this.constrainToWorkspace(startPos, objectSize);
  }

  /**
   * 检查两个边界框是否重叠
   */
  private boundsOverlap(bounds1: BoundingBox, bounds2: BoundingBox): boolean {
    return !(
      bounds1.right <= bounds2.left ||
      bounds1.left >= bounds2.right ||
      bounds1.bottom <= bounds2.top ||
      bounds1.top >= bounds2.bottom
    );
  }

  /**
   * 获取安全的粘贴位置
   */
  getSafePastePosition(
    sourceObjects: Array<{ position: Position; size: Size }>,
    existingObjects: Array<{ position: Position; size: Size }>,
    offset: Position = { x: 20, y: 20 }
  ): Position {
    if (sourceObjects.length === 0) return { x: 100, y: 100 };

    const sourceBounds = this.getCollectiveBounds(sourceObjects);
    if (!sourceBounds) return { x: 100, y: 100 };

    const sourceSize = {
      width: sourceBounds.right - sourceBounds.left,
      height: sourceBounds.bottom - sourceBounds.top,
    };

    // 尝试在原位置附近找到合适的位置
    const preferredPosition = {
      x: sourceBounds.left + offset.x,
      y: sourceBounds.top + offset.y,
    };

    return this.findOptimalPosition(sourceSize, existingObjects, preferredPosition);
  }

  /**
   * 更新工作区大小
   */
  setWorkspaceSize(size: Size): void {
    this.workspaceSize = { ...size };
  }

  /**
   * 获取工作区大小
   */
  getWorkspaceSize(): Size {
    return { ...this.workspaceSize };
  }

  /**
   * 设置边距
   */
  setPadding(padding: number): void {
    this.padding = Math.max(0, padding);
  }

  /**
   * 获取边距
   */
  getPadding(): number {
    return this.padding;
  }
}