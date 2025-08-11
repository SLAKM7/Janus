import React from 'react';
import './FormField.css';

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  required = false,
  error,
  hint,
  children,
  className = ''
}) => {
  return (
    <div className={`form-field ${error ? 'form-field--error' : ''} ${className}`}>
      <label className="form-field__label">
        {label}
        {required && <span className="form-field__required">*</span>}
      </label>
      <div className="form-field__input">
        {children}
      </div>
      {hint && !error && (
        <div className="form-field__hint">{hint}</div>
      )}
      {error && (
        <div className="form-field__error">{error}</div>
      )}
    </div>
  );
};