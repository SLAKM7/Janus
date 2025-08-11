export interface CanvasTransform {
  x: number;
  y: number;
  scale: number;
}

export interface CanvasViewport {
  width: number;
  height: number;
  x: number;
  y: number;
}

export interface CanvasPoint {
  x: number;
  y: number;
}

export interface CanvasBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface DragState {
  isDragging: boolean;
  startPoint: CanvasPoint | null;
  currentPoint: CanvasPoint | null;
  draggedNodeId: string | null;
  offset: CanvasPoint;
  isSelecting?: boolean;
  selectionStart?: CanvasPoint;
  selectionEnd?: CanvasPoint;
}

export interface ConnectionPort {
  nodeId: string;
  portId: string;
  type: 'input' | 'output';
  position: CanvasPoint;
}

export interface TempConnection {
  from: ConnectionPort;
  to: CanvasPoint;
}

export interface SelectionBox {
  start: CanvasPoint;
  end: CanvasPoint;
}

export interface CanvasEngineState {
  transform: CanvasTransform;
  viewport: CanvasViewport;
  dragState: DragState;
  tempConnection: TempConnection | null;
  selectionBox: SelectionBox | null;
  hoveredNodeId: string | null;
  hoveredPortId: string | null;
}

export interface CanvasGestureHandlers {
  handleWheel: (e: React.WheelEvent) => void;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseUp: (e: React.MouseEvent) => void;
  handleTouchStart: (e: React.TouchEvent) => void;
  handleTouchMove: (e: React.TouchEvent) => void;
  handleTouchEnd: (e: React.TouchEvent) => void;
  isPanning: boolean;
  isZooming: boolean;
}

export interface CanvasKeyboardHandlers {
  handleKeyDown: (e: KeyboardEvent) => void;
  handleKeyUp: (e: KeyboardEvent) => void;
}

export interface NodePort {
  id: string;
  label: string;
  type: 'input' | 'output';
  dataType?: string;
  multiple?: boolean;
  required?: boolean;
}

export interface NodeVisualConfig {
  color?: string;
  icon?: string;
  badge?: string;
  status?: 'idle' | 'running' | 'success' | 'error' | 'warning';
}

export interface ConnectionVisualConfig {
  color?: string;
  animated?: boolean;
  dashed?: boolean;
  width?: number;
}

export interface GridConfig {
  size: number;
  color: string;
  majorLineInterval: number;
  majorLineColor: string;
}