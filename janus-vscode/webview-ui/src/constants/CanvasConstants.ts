/**
 * 画布相关常量统一管理
 */
export const CANVAS_CONFIG = {
  WORKSPACE: {
    WIDTH: 4000,   // 工作区宽度
    HEIGHT: 3000,  // 工作区高度
    GRID_SIZE: 20,
    BACKGROUND_GRID_SIZE: 20,
    // 工作区边界（左上角坐标系统）
    MIN_X: 500,    // x: 500-4500
    MAX_X: 4500,
    MIN_Y: 500,    // y: 500-3500  
    MAX_Y: 3500,
  },
  BACKGROUND: {
    WIDTH: 45000,   // 背景区域宽度
    HEIGHT: 21500,  // 背景区域高度
    // 背景区域边界（左上角坐标系统）
    MIN_X: 0,      // x: 0-5000
    MAX_X: 45000,
    MIN_Y: 0,      // y: 0-4000
    MAX_Y: 21500,
    // 用户视角边界缓冲区（减少到200px，避免看到过多无关背景）
    VIEW_BUFFER: 200,
  },
  // 画布中心位置（左上角坐标系统）
  CENTER_X: 22500,
  CENTER_Y: 10750,
  NODE: {
    WIDTH: 200,
    HEIGHT: 80,
    MIN_WIDTH: 100,
    MIN_HEIGHT: 40,
    BORDER_RADIUS: 8,
  },
  ZOOM: {
    MIN: 0.1,
    MAX: 3.0,
    STEP: 0.1,
    DEFAULT: 1.0,
    WHEEL_FACTOR: 0.1,
    // 限制用户缩放最小到能看到整个背景高度4000的视角
    MIN_TO_SHOW_FULL_HEIGHT: (containerHeight: number) => Math.max(0.1, containerHeight / 4000),
    // 限制用户最大缩放，确保至少能看到一定区域
    MAX_FOR_WORKSPACE: (containerSize: { width: number; height: number }) => Math.min(
      containerSize.width / 200,   // 最少能看到200px宽度（允许更大缩放）
      containerSize.height / 150,  // 最少能看到150px高度（允许更大缩放）
      3.0                          // 不超过绝对最大缩放值
    ),
  },
  INTERACTION: {
    DOUBLE_CLICK_TIME: 300,
    DRAG_THRESHOLD: 5,
    MULTI_SELECT_MIN_SIZE: 10,
    // 移动灵敏度设置
    PAN_SENSITIVITY: 0.8,        // 鼠标拖拽灵敏度 (0.1-1.0)
    WHEEL_PAN_SENSITIVITY: 0.5,  // 滚轮平移灵敏度 (0.1-1.0)
    WHEEL_ZOOM_FACTOR: 0.1,      // 滚轮缩放步长
  },
  VIEWPORT: {
    PADDING: 50,
    FIT_TO_VIEW_PADDING: 100,
  },
} as const;

// 类型导出
export type CanvasConfig = typeof CANVAS_CONFIG;