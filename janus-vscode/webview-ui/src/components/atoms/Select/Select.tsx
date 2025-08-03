import React from 'react';
import './Select.css';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  className?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  className = '',
  children,
  ...props
}) => {
  return (
    <div className={`select-container ${className}`}>
      {label && <label className="select-label">{label}</label>}
      <select 
        className={`select ${error ? 'error' : ''} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="select-error">{error}</span>}
    </div>
  );
};