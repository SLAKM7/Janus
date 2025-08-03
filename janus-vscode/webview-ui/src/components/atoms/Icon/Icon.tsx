import React from 'react';
import './Icon.css';

interface IconProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
  className?: string;
  onClick?: () => void;
}

function getIconContent(name: string): string {
  const icons: Record<string, string> = {
    settings: '⚙️',
    close: '✕',
    add: '+',
    delete: '🗑️',
    trash: '🗑️',
    copy: '📋',
    paste: '📋',
    edit: '✏️',
    zoomIn: '🔍',
    zoomOut: '🔎',
    zoomReset: '🎯',
    fitToView: '🖼️',
    save: '💾',
    cancel: '✕',
    check: '✓',
    'check-circle': '✅',
    warning: '⚠️',
    'alert-circle': '⚠️',
    info: 'ℹ️',
    error: '❌',
    success: '✅',
    loading: '⏳',
    loader: '⏳',
    upload: '📤',
    download: '📥',
    refresh: '🔄',
    search: '🔍',
    filter: '🔽',
    sort: '⇅',
    menu: '☰',
    more: '⋯',
    chevronDown: '▼',
    'chevron-down': '▼',
    chevronUp: '▲',
    chevronLeft: '◀',
    chevronRight: '▶',
    'chevron-right': '▶',
    arrowUp: '↑',
    arrowDown: '↓',
    arrowLeft: '←',
    arrowRight: '→',
    home: '🏠',
    file: '📄',
    folder: '📁',
    folderOpen: '📂',
    calendar: '📅',
    clock: '🕐',
    user: '👤',
    users: '👥',
    lock: '🔒',
    unlock: '🔓',
    heart: '❤️',
    star: '⭐',
    bookmark: '🔖',
    tag: '🏷️',
    link: '🔗',
    image: '🖼️',
    video: '🎥',
    audio: '🎵',
    code: '💻',
    terminal: '🖥️',
    database: '🗄️',
    cloud: '☁️',
    server: '🖥️',
    network: '🌐',
    mail: '✉️',
    phone: '📱',
    tablet: '📱',
    laptop: '💻',
    desktop: '🖥️',
    printer: '🖨️',
    camera: '📷',
    microphone: '🎤',
    speaker: '🔊',
    battery: '🔋',
    wifi: '📶',
    bluetooth: '📳',
    usb: '🔌',
    package: '📦',
    plus: '+',
    gear: '⚙️',
    lightbulb: '💡'
  };

  return icons[name] || '❓';
}

export const Icon: React.FC<IconProps> = ({ 
  name, 
  size = 'md', 
  color, 
  className = '', 
  onClick,
  ...props 
}) => {
  const sizeMap = {
    xs: '12px',
    sm: '16px', 
    md: '20px',
    lg: '24px',
    xl: '32px'
  };

  const style = {
    fontSize: sizeMap[size],
    color: color ? `var(--janus-color-${color})` : undefined,
  };

  return (
    <span
      className={`icon icon-${name} ${className}`}
      style={style}
      onClick={onClick}
      {...props}
    >
      {getIconContent(name)}
    </span>
  );
};

export default Icon;