import React from 'react';
import { NODE_TYPE_ICONS } from '@/constants/icons';
import { Icon } from '../Icon/Icon';

interface NodeIconProps {
  type: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  style?: React.CSSProperties;
}

export const NodeIcon: React.FC<NodeIconProps> = ({
  type,
  size = 'md',
  className = '',
  style = {}
}) => {
  // 获取节点类型对应的图标，使用类型断言来处理动态键
  const icon = NODE_TYPE_ICONS[type as keyof typeof NODE_TYPE_ICONS] || NODE_TYPE_ICONS.default || '📦';
  
  return (
    <span 
      className={`node-icon ${className}`}
      style={{
        fontSize: size === 'xs' ? '12px' : 
                  size === 'sm' ? '16px' :
                  size === 'md' ? '20px' :
                  size === 'lg' ? '24px' : '32px',
        ...style
      }}
    >
      {icon}
    </span>
  );
};