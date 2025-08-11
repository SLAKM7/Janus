import React from 'react';
import { Modal } from '@/components/molecules/Modal/Modal';
import { Button } from '@/components/atoms/Button/Button';
import './ConfirmationDialog.css';

export interface ConfirmationDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'info' | 'warning' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

const getDialogIcon = (type: string) => {
  switch (type) {
    case 'warning':
      return '⚠️';
    case 'danger':
      return '🚨';
    case 'info':
    default:
      return 'ℹ️';
  }
};

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  type = 'info',
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      size="small"
      className="confirmation-dialog"
    >
      <div className="confirmation-dialog__content">
        <div className={`confirmation-dialog__header confirmation-dialog__header--${type}`}>
          <div className="confirmation-dialog__icon">
            {getDialogIcon(type)}
          </div>
          <h3 className="confirmation-dialog__title">{title}</h3>
        </div>
        
        <div className="confirmation-dialog__message">
          {message}
        </div>
        
        <div className="confirmation-dialog__actions">
          <Button 
            variant="ghost" 
            onClick={onCancel} 
            className="confirmation-dialog__button confirmation-dialog__button--cancel"
          >
            {cancelText}
          </Button>
          <Button 
            variant={type === 'danger' ? 'danger' : 'primary'} 
            onClick={onConfirm} 
            className={`confirmation-dialog__button confirmation-dialog__button--confirm confirmation-dialog__button--${type}`}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};