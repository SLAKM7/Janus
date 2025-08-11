/**
 * 画布相关常量统一管理
 */
export const CANVAS_CONFIG = {
  WORKSPACE: {
    WIDTH: 4800,   // 工作区宽度 (减少到合理大小)
    HEIGHT: 3600,  // 工作区高度 (减少到合理大小)
    GRID_SIZE: 20,
    BACKGROUND_GRID_SIZE: 20,
    // 工作区边界（左上角坐标系统）
    MIN_X: 0,      // x: 0-4800
    MAX_X: 4800,
    MIN_Y: 0,      // y: 0-3600  
    MAX_Y: 3600,
  },
  BACKGROUND: {
    WIDTH: 6000,   // 背景区域宽度 (减少到合理大小)
    HEIGHT: 4800,  // 背景区域高度 (减少到合理大小)
    // 背景区域边界（左上角坐标系统）
    MIN_X: 0,      // x: 0-6000
    MAX_X: 6000,
    MIN_Y: 0,      // y: 0-4800
    MAX_Y: 4800,
    // 用户视角边界缓冲区
    VIEW_BUFFER: 200,
  },
  // 画布中心位置（左上角坐标系统）
  CENTER_X: 3000,
  CENTER_Y: 2400,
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
    // 限制用户缩放最小到能看到整个背景高度的视角
    MIN_TO_SHOW_FULL_HEIGHT: (containerHeight: number) => Math.max(0.1, containerHeight / 2400),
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