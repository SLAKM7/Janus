import { useState, useCallback } from 'react';

// T 是我们想要管理其历史记录的状态的类型
type State<T> = {
  past: T[];
  present: T;
  future: T[];
};

export const useUndoRedo = <T>(initialPresent: T) => {
  const [state, setState] = useState<State<T>>({
    past: [],
    present: initialPresent,
    future: [],
  });

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const undo = useCallback(() => {
    setState((currentState) => {
      const { past, present, future } = currentState;
      if (past.length === 0) {
        return currentState; // 不能撤销
      }

      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);

      return {
        past: newPast,
        present: previous,
        future: [present, ...future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setState((currentState) => {
      const { past, present, future } = currentState;
      if (future.length === 0) {
        return currentState; // 不能重做
      }

      const next = future[0];
      const newFuture = future.slice(1);

      return {
        past: [...past, present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const set = useCallback((newPresent: T) => {
    setState((currentState) => {
      const { past, present } = currentState;

      if (newPresent === present) {
        return currentState; // 如果状态没有改变，则不记录
      }

      return {
        past: [...past, present],
        present: newPresent,
        future: [], // 当设置新状态时，清除未来的历史
      };
    });
  }, []);

  const reset = useCallback((newPresent: T) => {
    setState({
      past: [],
      present: newPresent,
      future: [],
    });
  }, []);

  return {
    state: state.present,
    set,
    reset,
    undo,
    redo,
    canUndo,
    canRedo,
  };
}; 