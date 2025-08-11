import { useCallback, useRef, useState, useEffect } from 'react';
import { useConnectionStore } from '@/store/connectionStore';
import { Port } from '@/types/port';

interface UsePortConnectionProps {
  canvasRef: React.RefObject<HTMLDivElement>;
  transform: {
    x: number;
    y: number;
    scale: number;
  };
}

interface DragState {
  isDragging: boolean;
  sourcePort: Port | null;
  sourcePosition: { x: number; y: number } | null;
  currentPosition: { x: number; y: number } | null;
}

export const usePortConnection = ({ canvasRef, transform }: UsePortConnectionProps) => {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    sourcePort: null,
    sourcePosition: null,
    currentPosition: null,
  });

  const {
    startConnection,
    updateTempTarget,
    endConnection,
    cancelConnection,
    isValidConnectionTarget,
  } = useConnectionStore();

  // 开始拖拽连接
  const handlePortDragStart = useCallback((
    port: Port,
    position: { x: number; y: number },
    e: React.MouseEvent
  ) => {
    // 只能从输出端口开始拖拽
    if (port.type !== 'output') {
      console.log('Can only drag from output ports');
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    setDragState({
      isDragging: true,
      sourcePort: port,
      sourcePosition: position,
      currentPosition: position,
    });

    startConnection({
      sourcePort: port,
      sourcePosition: position,
    });

    console.log('Port drag started:', port.id);
  }, [startConnection]);

  // 处理拖拽移动
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragState.isDragging || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const canvasX = (e.clientX - rect.left - transform.x) / transform.scale;
    const canvasY = (e.clientY - rect.top - transform.y) / transform.scale;

    setDragState(prev => ({
      ...prev,
      currentPosition: { x: canvasX, y: canvasY },
    }));

    updateTempTarget({ x: canvasX, y: canvasY });
  }, [dragState.isDragging, canvasRef, transform, updateTempTarget]);

  // 处理拖拽结束
  const handleMouseUp = useCallback((e: MouseEvent) => {
    if (!dragState.isDragging) return;

    // 检查是否在有效的目标端口上释放
    const target = e.target as HTMLElement;
    const portElement = target.closest('[data-port-id]');
    
    if (portElement) {
      const portId = portElement.getAttribute('data-port-id');
      const nodeId = portElement.getAttribute('data-node-id');
      const portType = portElement.getAttribute('data-port-type') as 'input' | 'output';
      const portName = portElement.getAttribute('data-port-name') || '';
      const dataType = portElement.getAttribute('data-data-type') as any;
      
      if (portType === 'input' && portId && nodeId) {
        // 构造目标端口对象
        const targetPort: Port = {
          id: portId,
          nodeId: nodeId,
          type: 'input',
          name: portName,
          dataType: dataType || 'any',
          position: 'left',
          index: 0,
        };

        // 验证并创建连接
        if (isValidConnectionTarget(targetPort)) {
          endConnection(targetPort);
          console.log('Connection created to port:', portId);
        } else {
          console.log('Invalid connection target');
          cancelConnection();
        }
      } else {
        console.log('Not a valid input port');
        cancelConnection();
      }
    } else {
      console.log('No target port found');
      cancelConnection();
    }

    // 重置拖拽状态
    setDragState({
      isDragging: false,
      sourcePort: null,
      sourcePosition: null,
      currentPosition: null,
    });
  }, [dragState, isValidConnectionTarget, endConnection, cancelConnection]);

  // 处理ESC键取消连接
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape' && dragState.isDragging) {
      cancelConnection();
      setDragState({
        isDragging: false,
        sourcePort: null,
        sourcePosition: null,
        currentPosition: null,
      });
    }
  }, [dragState.isDragging, cancelConnection]);

  // 设置全局事件监听
  useEffect(() => {
    if (dragState.isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('keydown', handleKeyDown);
      
      // 设置拖拽时的鼠标样式
      document.body.style.cursor = 'crosshair';
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.cursor = '';
      };
    }
  }, [dragState.isDragging, handleMouseMove, handleMouseUp, handleKeyDown]);

  // 获取临时连接线数据
  const getTempConnection = useCallback(() => {
    if (!dragState.isDragging || !dragState.sourcePosition || !dragState.currentPosition) {
      return null;
    }

    return {
      source: dragState.sourcePosition,
      target: dragState.currentPosition,
      isTemp: true,
    };
  }, [dragState]);

  // 处理端口悬停
  const handlePortHover = useCallback((port: Port | null) => {
    if (!dragState.isDragging || !port) return;

    // 检查是否为有效的连接目标
    if (port.type === 'input' && dragState.sourcePort) {
      const isValid = isValidConnectionTarget(port);
      
      // 可以在这里更新UI反馈，比如改变端口颜色
      if (isValid) {
        console.log('Valid target port:', port.id);
      } else {
        console.log('Invalid target port:', port.id);
      }
    }
  }, [dragState, isValidConnectionTarget]);

  return {
    // 状态
    isDraggingConnection: dragState.isDragging,
    sourcePort: dragState.sourcePort,
    tempConnection: getTempConnection(),
    
    // 方法
    handlePortDragStart,
    handlePortHover,
    
    // 用于端口组件的props
    getPortProps: (port: Port, position: { x: number; y: number }) => ({
      'data-port-id': port.id,
      'data-node-id': port.nodeId,
      'data-port-type': port.type,
      'data-port-name': port.name,
      'data-data-type': port.dataType,
      onMouseDown: port.type === 'output' 
        ? (e: React.MouseEvent) => handlePortDragStart(port, position, e)
        : undefined,
      onMouseEnter: () => handlePortHover(port),
      onMouseLeave: () => handlePortHover(null),
      style: {
        cursor: port.type === 'output' ? 'crosshair' : 
                dragState.isDragging && port.type === 'input' ? 'pointer' : 'default',
      },
    }),
  };
};