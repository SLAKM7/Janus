import React from 'react';
import { Button } from '@/components/atoms/Button/Button';
import { Icon } from '@/components/atoms/Icon/Icon';
import './IconButton.css';

interface IconButtonProps extends Omit<React.ComponentProps<typeof Button>, 'children' | 'leftIcon' | 'rightIcon'> {
  icon: string;
  label?: string;
  position?: 'left' | 'right';
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  position = 'left',
  ...buttonProps
}) => {
  const iconElement = <Icon name={icon} />;
  
  if (!label) {
    return (
      <Button {...buttonProps} className={`icon-button icon-button--icon-only ${buttonProps.className || ''}`}>
        {iconElement}
      </Button>
    );
  }

  return (
    <Button
      {...buttonProps}
      leftIcon={position === 'left' ? iconElement : undefined}
      rightIcon={position === 'right' ? iconElement : undefined}
      className={`icon-button ${buttonProps.className || ''}`}
    >
      {label}
    </Button>
  );
};