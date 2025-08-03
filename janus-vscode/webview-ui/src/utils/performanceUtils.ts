/**
 * 性能优化工具函数
 */

/**
 * 防抖函数 - 用于优化高频事件处理
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };

    const callNow = immediate && !timeout;
    
    if (timeout) {
      clearTimeout(timeout);
    }
    
    timeout = setTimeout(later, wait);
    
    if (callNow) func(...args);
  };
}

/**
 * 节流函数 - 用于限制函数执行频率
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * 基于 requestAnimationFrame 的防抖
 */
export function rafDebounce<T extends (...args: any[]) => any>(
  func: T
): (...args: Parameters<T>) => void {
  let rafId: number | null = null;

  return function executedFunction(...args: Parameters<T>) {
    if (rafId) {
      cancelAnimationFrame(rafId);
    }
    
    rafId = requestAnimationFrame(() => {
      func(...args);
      rafId = null;
    });
  };
}

/**
 * 基于 requestAnimationFrame 的节流
 */
export function rafThrottle<T extends (...args: any[]) => any>(
  func: T
): (...args: Parameters<T>) => void {
  let rafId: number | null = null;
  let lastArgs: Parameters<T> | null = null;

  return function executedFunction(...args: Parameters<T>) {
    lastArgs = args;
    
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        if (lastArgs) {
          func(...lastArgs);
        }
        rafId = null;
        lastArgs = null;
      });
    }
  };
}

/**
 * 批处理执行器 - 将多个操作合并到一个动画帧中
 */
export class BatchProcessor {
  private pendingTasks: (() => void)[] = [];
  private rafId: number | null = null;

  add(task: () => void): void {
    this.pendingTasks.push(task);
    this.scheduleFlush();
  }

  private scheduleFlush(): void {
    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(() => {
        this.flush();
      });
    }
  }

  private flush(): void {
    const tasks = this.pendingTasks.slice();
    this.pendingTasks.length = 0;
    this.rafId = null;

    for (const task of tasks) {
      try {
        task();
      } catch (error) {
        console.error('Batch task execution error:', error);
      }
    }
  }

  cancel(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.pendingTasks.length = 0;
  }
}

/**
 * 创建批处理状态更新器
 */
export function createBatchUpdater<T>(
  initialState: T,
  onUpdate: (state: T) => void
) {
  let currentState = initialState;
  const batchProcessor = new BatchProcessor();

  return {
    update: (updater: (prev: T) => T) => {
      currentState = updater(currentState);
      batchProcessor.add(() => onUpdate(currentState));
    },
    
    setState: (newState: T) => {
      currentState = newState;
      batchProcessor.add(() => onUpdate(currentState));
    },
    
    getState: () => currentState,
    
    cancel: () => batchProcessor.cancel(),
  };
}