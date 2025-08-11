import React from 'react';
import './ButtonGroup.css';

interface ButtonGroupProps {
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right' | 'space-between';
  spacing?: 'xs' | 's' | 'm' | 'l';
  className?: string;
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({
  children,
  align = 'left',
  spacing = 'm',
  className = ''
}) => {
  return (
    <div className={`button-group button-group--align-${align} button-group--spacing-${spacing} ${className}`}>
      {children}
    </div>
  );
};