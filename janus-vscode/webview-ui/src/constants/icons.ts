/**
 * 统一图标库
 * 规范项目中所有图标的使用
 */

// 图标类型定义
export type IconName = keyof typeof ICONS;

// SVG 图标组件类型
export interface SvgIcon {
  viewBox?: string;
  path: string;
  fill?: string;
}

// 节点类型图标
export const NODE_TYPE_ICONS = {
  // 基础节点类型
  trigger: '⚡',
  action: '⚙️',
  condition: '🔀',
  transform: '🔄',
  output: '📤',
  http: '🌐',
  database: '🗄️',
  ai: '🤖',
  
  // 具体节点类型
  SendMail: '📧',
  HttpRequest: '🌐',
  End: '🏁',
  Print: '🖨️',
  Start: '▶️',
  
  // 扩展节点类型
  logic: '🧠',
  decorator: '🎨',
  data: '📊',
  integration: '🔌',
  
  // 默认
  default: '📦'
} as const;

// 参数类型图标
export const PARAM_TYPE_ICONS = {
  string: '📝',
  number: '🔢',
  boolean: '✅',
  object: '📋',
  array: '📚',
  any: '🔄',
  function: '🎯',
  date: '📅',
  file: '📁',
  url: '🔗'
} as const;

// UI 操作图标
export const UI_ICONS = {
  // 基础操作
  add: '➕',
  remove: '❌',
  edit: '✏️',
  save: '💾',
  delete: '🗑️',
  copy: '📋',
  paste: '📌',
  cut: '✂️',
  
  // 导航
  back: '⬅️',
  forward: '➡️',
  up: '⬆️',
  down: '⬇️',
  expand: '▼',
  collapse: '▲',
  menu: '☰',
  
  // 状态
  success: '✅',
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️',
  loading: '⏳',
  running: '🔄',
  stopped: '⏹️',
  paused: '⏸️',
  
  // 文件
  file: '📄',
  folder: '📁',
  folderOpen: '📂',
  
  // 设置
  settings: '⚙️',
  theme: '🎨',
  language: '🌐',
  
  // 其他
  search: '🔍',
  filter: '🔽',
  sort: '↕️',
  refresh: '🔄',
  help: '❓',
  close: '✖️',
  check: '✓',
  star: '⭐',
  heart: '❤️',
  flag: '🚩',
  tag: '🏷️',
  lock: '🔒',
  unlock: '🔓',
  link: '🔗',
  unlink: '⛓️',
  eye: '👁️',
  eyeOff: '🙈'
} as const;

// 面板图标
export const PANEL_ICONS = {
  createNode: '🚀',
  nodeDetails: '📋',
  settings: '⚙️',
  workflow: '🔄',
  minimap: '🗺️',
  history: '🕐',
  console: '💻',
  terminal: '⌨️',
  debug: '🐛',
  export: '📤',
  import: '📥'
} as const;

// 分类图标
export const CATEGORY_ICONS = {
  basic: '📦',
  advanced: '🚀',
  custom: '✨',
  system: '🖥️',
  external: '🌐',
  utility: '🔧',
  math: '🔢',
  string: '📝',
  date: '📅',
  collection: '📚'
} as const;

// 合并所有图标
export const ICONS = {
  ...NODE_TYPE_ICONS,
  ...PARAM_TYPE_ICONS,
  ...UI_ICONS,
  ...PANEL_ICONS,
  ...CATEGORY_ICONS
} as const;

// 图标工具函数
export const IconUtils = {
  /**
   * 获取节点类型图标
   */
  getNodeIcon(nodeType: string): string {
    const type = nodeType.toLowerCase();
    return NODE_TYPE_ICONS[nodeType as keyof typeof NODE_TYPE_ICONS] || 
           NODE_TYPE_ICONS[type as keyof typeof NODE_TYPE_ICONS] || 
           NODE_TYPE_ICONS.default;
  },
  
  /**
   * 获取参数类型图标
   */
  getParamTypeIcon(paramType: string): string {
    return PARAM_TYPE_ICONS[paramType as keyof typeof PARAM_TYPE_ICONS] || 
           PARAM_TYPE_ICONS.any;
  },
  
  /**
   * 获取UI图标
   */
  getUIIcon(iconName: string): string {
    return UI_ICONS[iconName as keyof typeof UI_ICONS] || '📦';
  },
  
  /**
   * 检查是否是有效的图标名称
   */
  isValidIcon(name: string): boolean {
    return name in ICONS;
  },
  
  /**
   * 获取所有图标分类
   */
  getCategories(): string[] {
    return ['nodeType', 'paramType', 'ui', 'panel', 'category'];
  },
  
  /**
   * 根据分类获取图标列表
   */
  getIconsByCategory(category: string): Record<string, string> {
    switch(category) {
      case 'nodeType': return NODE_TYPE_ICONS;
      case 'paramType': return PARAM_TYPE_ICONS;
      case 'ui': return UI_ICONS;
      case 'panel': return PANEL_ICONS;
      case 'category': return CATEGORY_ICONS;
      default: return {};
    }
  }
};

// 导出类型
export type NodeTypeIcon = keyof typeof NODE_TYPE_ICONS;
export type ParamTypeIcon = keyof typeof PARAM_TYPE_ICONS;
export type UIIcon = keyof typeof UI_ICONS;
export type PanelIcon = keyof typeof PANEL_ICONS;
export type CategoryIcon = keyof typeof CATEGORY_ICONS;