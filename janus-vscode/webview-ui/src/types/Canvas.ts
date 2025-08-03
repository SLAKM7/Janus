/**
 * 画布相关类型定义
 */

import type { Position, Size } from './index';

export interface Viewport {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
}

export interface CanvasTransform {
  pan: {
    x: number;
    y: number;
  };
  zoom: number;
}

export interface BoundingBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// 类型安全的坐标点
export interface CanvasPoint {
  readonly x: number;
  readonly y: number;
  readonly type: 'canvas';
}

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
  readonly type: 'screen';
}

// 网格线定义
export interface GridLine {
  start: Position;
  end: Position;
  type: 'major' | 'minor';
}

// 画布交互状态
export interface CanvasInteractionState {
  isPanning: boolean;
  isMultiSelecting: boolean;
  isDragging: boolean;
  draggingNodeId: string | null;
  multiSelectBox: { start: Position; end: Position } | null;
  panStart: { x: number; y: number };
  // 连接线创建状态
  isCreatingConnection?: boolean;
  connectionPreview?: { path: string; from: string; to?: string };
  // 网格吸附预览
  snapPreview?: Position;
  snapGuides?: {
    vertical?: { x: number };
    horizontal?: { y: number };
  };
  // 粘贴预览
  isPastePreviewing?: boolean;
  pastePreview?: Position;
}

// 画布配置接口
export interface CanvasConfiguration {
  workspaceSize: Size;
  nodeSize: Size;
  zoomLimits: { min: number; max: number };
  gridSize: number;
  enableGrid: boolean;
  enableSnap: boolean;
}