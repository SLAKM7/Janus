import React from 'react';
import { ICONS, IconName, IconUtils, NODE_TYPE_ICONS, PARAM_TYPE_ICONS, UI_ICONS } from '@/constants/icons';
import './Icon.css';

export interface IconProps {
  /**
   * 图标名称或直接的emoji字符
   */
  name?: IconName | string;
  
  /**
   * 图标大小
   */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  
  /**
   * 图标颜色
   */
  color?: string;
  
  /**
   * 自定义类名
   */
  className?: string;
  
  /**
   * 点击事件
   */
  onClick?: (e: React.MouseEvent) => void;
  
  /**
   * 是否可点击（显示hover效果）
   */
  clickable?: boolean;
  
  /**
   * 是否旋转动画
   */
  spin?: boolean;
  
  /**
   * 图标类型（用于自动选择图标）
   */
  type?: 'node' | 'param' | 'ui' | 'panel' | 'category';
  
  /**
   * 类型值（配合type使用）
   */
  value?: string;
  
  /**
   * 标题提示
   */
  title?: string;
}

const SIZE_MAP = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32
};

// 兼容旧的图标名称映射
const LEGACY_ICON_MAP: Record<string, string> = {
  settings: UI_ICONS.settings,
  close: UI_ICONS.close,
  add: UI_ICONS.add,
  delete: UI_ICONS.delete,
  trash: UI_ICONS.delete,
  copy: UI_ICONS.copy,
  paste: UI_ICONS.paste,
  edit: UI_ICONS.edit,
  save: UI_ICONS.save,
  cancel: UI_ICONS.close,
  check: UI_ICONS.check,
  'check-circle': UI_ICONS.success,
  warning: UI_ICONS.warning,
  'alert-circle': UI_ICONS.warning,
  info: UI_ICONS.info,
  error: UI_ICONS.error,
  success: UI_ICONS.success,
  loading: UI_ICONS.loading,
  loader: UI_ICONS.loading,
  upload: '📤',
  download: '📥',
  refresh: UI_ICONS.refresh,
  search: UI_ICONS.search,
  filter: UI_ICONS.filter,
  sort: UI_ICONS.sort,
  menu: UI_ICONS.menu,
  more: '⋯',
  chevronDown: UI_ICONS.expand,
  'chevron-down': UI_ICONS.expand,
  chevronUp: UI_ICONS.collapse,
  chevronLeft: '◀',
  chevronRight: '▶',
  'chevron-right': '▶',
  arrowUp: UI_ICONS.up,
  arrowDown: UI_ICONS.down,
  arrowLeft: UI_ICONS.back,
  arrowRight: UI_ICONS.forward,
  home: '🏠',
  file: UI_ICONS.file,
  folder: UI_ICONS.folder,
  folderOpen: UI_ICONS.folderOpen,
  calendar: '📅',
  clock: '🕐',
  user: '👤',
  users: '👥',
  lock: UI_ICONS.lock,
  unlock: UI_ICONS.unlock,
  heart: UI_ICONS.heart,
  star: UI_ICONS.star,
  bookmark: '🔖',
  tag: UI_ICONS.tag,
  link: UI_ICONS.link,
  image: '🖼️',
  video: '🎥',
  audio: '🎵',
  code: '💻',
  terminal: '🖥️',
  database: NODE_TYPE_ICONS.database,
  cloud: '☁️',
  server: '🖥️',
  network: NODE_TYPE_ICONS.http,
  mail: NODE_TYPE_ICONS.SendMail,
  phone: '📱',
  tablet: '📱',
  laptop: '💻',
  desktop: '🖥️',
  printer: NODE_TYPE_ICONS.Print,
  camera: '📷',
  microphone: '🎤',
  speaker: '🔊',
  battery: '🔋',
  wifi: '📶',
  bluetooth: '📳',
  usb: '🔌',
  package: NODE_TYPE_ICONS.default,
  plus: UI_ICONS.add,
  gear: UI_ICONS.settings,
  lightbulb: '💡',
  // 新增的映射
  zoomIn: '🔍',
  zoomOut: '🔎',
  zoomReset: '🎯',
  fitToView: '🖼️',
  eye: UI_ICONS.eye,
  eyeOff: UI_ICONS.eyeOff
};

export const Icon: React.FC<IconProps> = ({
  name,
  size = 'md',
  color,
  className = '',
  onClick,
  clickable = false,
  spin = false,
  type,
  value,
  title
}) => {
  // 获取图标内容
  let iconContent: string;
  
  if (type && value) {
    // 根据类型自动选择图标
    switch(type) {
      case 'node':
        iconContent = IconUtils.getNodeIcon(value);
        break;
      case 'param':
        iconContent = IconUtils.getParamTypeIcon(value);
        break;
      case 'ui':
        iconContent = IconUtils.getUIIcon(value);
        break;
      default:
        iconContent = value;
    }
  } else if (name) {
    // 优先使用新图标库，然后检查旧映射，最后使用原始值
    iconContent = ICONS[name as IconName] || LEGACY_ICON_MAP[name] || name;
  } else {
    // 默认图标
    iconContent = '📦';
  }
  
  // 计算尺寸
  const fontSize = typeof size === 'number' ? size : SIZE_MAP[size];
  
  // 组合类名
  const classes = [
    'icon',
    `icon-${name}`,
    className,
    clickable || onClick ? 'icon--clickable' : '',
    spin ? 'icon--spin' : '',
    `icon--${typeof size === 'string' ? size : 'custom'}`
  ].filter(Boolean).join(' ');
  
  const style = {
    fontSize: `${fontSize}px`,
    color: color ? (color.startsWith('--') ? `var(${color})` : color.startsWith('#') ? color : `var(--janus-color-${color})`) : undefined,
    cursor: (clickable || onClick) ? 'pointer' : 'default'
  };
  
  return (
    <span
      className={classes}
      style={style}
      onClick={onClick}
      title={title}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e as any);
        }
      } : undefined}
    >
      {iconContent}
    </span>
  );
};

// 导出特定用途的图标组件
export const NodeIcon: React.FC<{ 
  type: string; 
  size?: IconProps['size'];
  className?: string;
}> = ({ type, size, className }) => (
  <Icon type="node" value={type} size={size} className={className} />
);

export const ParamTypeIcon: React.FC<{ 
  type: string; 
  size?: IconProps['size'];
  className?: string;
}> = ({ type, size, className }) => (
  <Icon type="param" value={type} size={size} className={className} />
);

export const UIIcon: React.FC<{ 
  name: string; 
  size?: IconProps['size']; 
  onClick?: IconProps['onClick'];
  className?: string;
}> = ({ name, size, onClick, className }) => (
  <Icon type="ui" value={name} size={size} onClick={onClick} clickable={!!onClick} className={className} />
);

export default Icon;