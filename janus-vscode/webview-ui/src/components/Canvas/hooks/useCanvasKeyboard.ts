import { useCallback, useRef } from 'react';

interface UseCanvasKeyboardProps {
  onDelete?: () => void;
  onSelectAll?: () => void;
  onCopy?: () => void;
  onPaste?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onDuplicate?: () => void;
  onGroup?: () => void;
  onUngroup?: () => void;
}

export const useCanvasKeyboard = ({
  onDelete,
  onSelectAll,
  onCopy,
  onPaste,
  onUndo,
  onRedo,
  onDuplicate,
  onGroup,
  onUngroup,
}: UseCanvasKeyboardProps) => {
  const keysPressed = useRef<Set<string>>(new Set());

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
      return;
    }

    keysPressed.current.add(e.key.toLowerCase());

    const isCtrlOrCmd = e.ctrlKey || e.metaKey;
    const isShift = e.shiftKey;
    const isAlt = e.altKey;

    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      onDelete?.();
    } else if (isCtrlOrCmd && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      onSelectAll?.();
    } else if (isCtrlOrCmd && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      onCopy?.();
    } else if (isCtrlOrCmd && e.key.toLowerCase() === 'v') {
      e.preventDefault();
      onPaste?.();
    } else if (isCtrlOrCmd && e.key.toLowerCase() === 'z' && !isShift) {
      e.preventDefault();
      onUndo?.();
    } else if (isCtrlOrCmd && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && isShift))) {
      e.preventDefault();
      onRedo?.();
    } else if (isCtrlOrCmd && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      onDuplicate?.();
    } else if (isCtrlOrCmd && e.key.toLowerCase() === 'g' && !isShift) {
      e.preventDefault();
      onGroup?.();
    } else if (isCtrlOrCmd && e.key.toLowerCase() === 'g' && isShift) {
      e.preventDefault();
      onUngroup?.();
    }

    if (e.key === ' ') {
      e.preventDefault();
      document.body.style.cursor = 'grab';
    }

    if (e.key.toLowerCase() === 'h') {
      e.preventDefault();
      document.body.style.cursor = 'pointer';
    }
  }, [onDelete, onSelectAll, onCopy, onPaste, onUndo, onRedo, onDuplicate, onGroup, onUngroup]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keysPressed.current.delete(e.key.toLowerCase());

    if (e.key === ' ') {
      document.body.style.cursor = 'default';
    }

    if (e.key.toLowerCase() === 'h') {
      document.body.style.cursor = 'default';
    }
  }, []);

  const isKeyPressed = useCallback((key: string): boolean => {
    return keysPressed.current.has(key.toLowerCase());
  }, []);

  return {
    handleKeyDown,
    handleKeyUp,
    isKeyPressed,
    keysPressed: keysPressed.current,
  };
};