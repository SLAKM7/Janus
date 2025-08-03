import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import { useCanvasCache } from '@/hooks/useCanvasCache';
import { rafThrottle, createBatchUpdater } from '@/utils/performanceUtils';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';
import type { Position, Size } from '@/types';
import type { CanvasTransform, CanvasInteractionState } from '@/types/Canvas';
import type { Node as NodeType } from '@/types';

/**
 * 优化版画布交互Hook
 * 使用新的服务架构和性能优化策略
 */
export const useCanvasInteractionV2 = (
  containerSize: Size,
  canvasRef: React.RefObject<HTMLDivElement | null>
) => {
  // 服务实例
  const coordinateService = useMemo(() => new CanvasCoordinateService(), []);
  const gridService = useMemo(() => new GridService(), []);
  
  // 缓存系统
  const { getCachedRect, forceUpdateRect } = useCanvasCache(canvasRef);

  // 状态管理
  const [canvasTransform, setCanvasTransform] = useState<CanvasTransform>({
    pan: { x: 0, y: 0 },
    zoom: CANVAS_CONFIG.ZOOM.DEFAULT,
  });

  const [interactionState, setInteractionState] = useState<CanvasInteractionState>({
    isPanning: false,
    isMultiSelecting: false,
    isDragging: false,
    draggingNodeId: null,
    multiSelectBox: null,
    panStart: { x: 0, y: 0 },
  });

  // Store状态
  const nodes = useWorkflowStore((state) => state.nodes);
  const setNodes = useWorkflowStore((state) => state.setNodes);
  const selectedNodeIds = useUIStore((state) => state.selectedNodeIds);
  const setSelectedNodeIds = useUIStore((state) => state.setSelectedNodeIds);
  const setSelectedNodeId = useUIStore((state) => state.setSelectedNodeId);
  const setMousePosition = useUIStore((state) => state.setMousePosition);

  // 拖拽相关引用
  const activeNodeRef = useRef<{
    node: NodeType;
    element: HTMLElement;
    offset: Position;
  } | null>(null);

  // 性能优化的状态更新器
  const batchedMousePositionUpdater = useMemo(
    () => createBatchUpdater<Position>({ x: 0, y: 0 }, setMousePosition),
    [setMousePosition]
  );

  // 节点位置批处理更新器
  const batchedNodeUpdater = useMemo(
    () => createBatchUpdater<NodeType[]>(nodes, setNodes),
    [setNodes]
  );

  // 同步服务状态
  useEffect(() => {
    coordinateService.setTransform(canvasTransform);
  }, [coordinateService, canvasTransform]);

  useEffect(() => {
    const rect = getCachedRect();
    if (rect) {
      coordinateService.updateCanvasRect();
    }
  }, [coordinateService, getCachedRect, containerSize]);

  useEffect(() => {
    if (canvasRef.current) {
      coordinateService.setCanvasElement(canvasRef.current);
    }
  }, [coordinateService, canvasRef]);

  // 初始化时居中显示工作区
  useEffect(() => {
    const resetTransform = coordinateService.reset(containerSize);
    setCanvasTransform(resetTransform);
    console.log('🚀 Canvas initialized with centered workspace:', resetTransform);
  }, [coordinateService, containerSize.width, containerSize.height]);

  // 坐标转换函数（使用服务）
  const screenToCanvas = useCallback(
    (screenX: number, screenY: number): Position => {
      const point = coordinateService.screenToCanvas(screenX, screenY);
      return { x: point.x, y: point.y };
    },
    [coordinateService]
  );

  const canvasToScreen = useCallback(
    (canvasX: number, canvasY: number): Position => {
      const point = coordinateService.canvasToScreen(canvasX, canvasY);
      return { x: point.x, y: point.y };
    },
    [coordinateService]
  );

  // 鼠标按下处理
  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // 中键拖拽画布
      if (e.button === 1) {
        e.preventDefault();
        setInteractionState((prev) => ({
          ...prev,
          isPanning: true,
          panStart: { x: e.clientX, y: e.clientY },
        }));
        return;
      }

      // 左键交互
      if (e.button === 0) {
        const targetElement = e.target as HTMLElement;
        const nodeElement = targetElement.closest('.node');

        if (nodeElement instanceof HTMLElement) {
          e.preventDefault();
          e.stopPropagation();

          const nodeId = nodeElement.getAttribute('data-node-id');
          if (!nodeId) return;

          const node = nodes.find((n) => n.id === nodeId);
          if (!node) return;

          const canvasPos = screenToCanvas(e.clientX, e.clientY);
          const offset = {
            x: canvasPos.x - node.position.x,
            y: canvasPos.y - node.position.y,
          };

          // 多选逻辑
          if (e.ctrlKey || e.metaKey || e.shiftKey) {
            if (selectedNodeIds.includes(nodeId)) {
              const newSelection = selectedNodeIds.filter((id) => id !== nodeId);
              setSelectedNodeIds(newSelection);
              setSelectedNodeId(newSelection[newSelection.length - 1] || null);
            } else {
              const newSelection = [...selectedNodeIds, nodeId];
              setSelectedNodeIds(newSelection);
              setSelectedNodeId(nodeId);
            }
            return;
          }

          // 单选
          setSelectedNodeId(nodeId);
          setSelectedNodeIds([nodeId]);

          activeNodeRef.current = { node, element: nodeElement, offset };
          setInteractionState((prev) => ({
            ...prev,
            isDragging: true,
            draggingNodeId: nodeId,
          }));
        } else {
          // 点击空白区域
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
            setSelectedNodeId(null);
            setSelectedNodeIds([]);
          }

          // Shift+拖拽多选
          if (e.shiftKey) {
            const canvasPos = screenToCanvas(e.clientX, e.clientY);
            setInteractionState((prev) => ({
              ...prev,
              isMultiSelecting: true,
              multiSelectBox: {
                start: canvasPos,
                end: canvasPos,
              },
            }));
          }
        }
      }
    },
    [
      canvasTransform,
      nodes,
      selectedNodeIds,
      screenToCanvas,
      setSelectedNodeIds,
      setSelectedNodeId,
    ]
  );

  // 鼠标移动处理（性能优化版本）
  const handleMouseMove = useCallback(
    rafThrottle((e: MouseEvent) => {
      const canvasPos = screenToCanvas(e.clientX, e.clientY);
      batchedMousePositionUpdater.update(() => canvasPos);

      // 画布平移（降低灵敏度版本）
      if (interactionState.isPanning) {
        const rawDeltaX = e.clientX - interactionState.panStart.x;
        const rawDeltaY = e.clientY - interactionState.panStart.y;
        
        // 降低移动灵敏度
        const sensitivity = CANVAS_CONFIG.INTERACTION.PAN_SENSITIVITY;
        const deltaX = rawDeltaX * sensitivity;
        const deltaY = rawDeltaY * sensitivity;
        
        // 计算目标位置
        const targetX = canvasTransform.pan.x + deltaX;
        const targetY = canvasTransform.pan.y + deltaY;
        
        // 使用绝对位置设置，然后应用边界约束
        coordinateService.setTransform({ pan: { x: targetX, y: targetY }, zoom: canvasTransform.zoom });
        const constrainedTransform = coordinateService.pan(0, 0, containerSize);
        
        setCanvasTransform(constrainedTransform);
        
        // 更新起始点以反映实际的变换结果（考虑灵敏度）
        const actualDeltaX = constrainedTransform.pan.x - canvasTransform.pan.x;
        const actualDeltaY = constrainedTransform.pan.y - canvasTransform.pan.y;
        
        setInteractionState((prev) => ({
          ...prev,
          panStart: { 
            x: e.clientX - actualDeltaX / sensitivity,
            y: e.clientY - actualDeltaY / sensitivity
          }
        }));
        return;
      }

      // 多选框
      if (interactionState.isMultiSelecting && interactionState.multiSelectBox) {
        setInteractionState((prev) => ({
          ...prev,
          multiSelectBox: { ...prev.multiSelectBox!, end: canvasPos },
        }));

        // 计算选中的节点
        const box = {
          left: Math.min(interactionState.multiSelectBox.start.x, canvasPos.x),
          top: Math.min(interactionState.multiSelectBox.start.y, canvasPos.y),
          right: Math.max(interactionState.multiSelectBox.start.x, canvasPos.x),
          bottom: Math.max(interactionState.multiSelectBox.start.y, canvasPos.y),
        };

        const selectedNodes: string[] = [];
        const { WIDTH: nodeWidth, HEIGHT: nodeHeight } = CANVAS_CONFIG.NODE;

        nodes.forEach((node) => {
          const nodeLeft = node.position.x;
          const nodeTop = node.position.y;
          const nodeRight = node.position.x + nodeWidth;
          const nodeBottom = node.position.y + nodeHeight;

          if (
            nodeLeft <= box.right &&
            nodeRight >= box.left &&
            nodeTop <= box.bottom &&
            nodeBottom >= box.top
          ) {
            selectedNodes.push(node.id);
          }
        });

        setSelectedNodeIds(selectedNodes);
        setSelectedNodeId(selectedNodes[selectedNodes.length - 1] || null);
        return;
      }

      // 拖拽节点
      if (activeNodeRef.current && interactionState.isDragging) {
        const { node, offset } = activeNodeRef.current;

        let newPosition = {
          x: canvasPos.x - offset.x,
          y: canvasPos.y - offset.y,
        };

        // 网格吸附
        if (gridService.isSnapEnabled()) {
          newPosition = gridService.snapToGrid(newPosition);
        }

        // 边界约束（使用动态工作区）
        newPosition = coordinateService.constrainToWorkspace(newPosition, {
          width: CANVAS_CONFIG.NODE.WIDTH,
          height: CANVAS_CONFIG.NODE.HEIGHT,
        }, containerSize);

        const oldPosition = node.position;
        const deltaX = newPosition.x - oldPosition.x;
        const deltaY = newPosition.y - oldPosition.y;

        // 批量更新选中的节点位置（使用批处理优化）
        const updatedNodes = nodes.map((n) => {
          if (n.id === node.id) {
            return { ...n, position: newPosition };
          } else if (selectedNodeIds.includes(n.id)) {
            let newNodePosition = {
              x: n.position.x + deltaX,
              y: n.position.y + deltaY,
            };

            // 性能优化：只在必要时进行网格吸附
            if (gridService.isSnapEnabled()) {
              newNodePosition = gridService.snapToGrid(newNodePosition);
            }

            // 性能优化：只在必要时进行边界约束（使用动态工作区）
            newNodePosition = coordinateService.constrainToWorkspace(newNodePosition, {
              width: CANVAS_CONFIG.NODE.WIDTH,
              height: CANVAS_CONFIG.NODE.HEIGHT,
            }, containerSize);

            return { ...n, position: newNodePosition };
          }
          return n;
        });

        // 使用批处理更新器避免频繁重新渲染
        batchedNodeUpdater.update(() => updatedNodes);
      }
    }),
    [
      interactionState,
      nodes,
      selectedNodeIds,
      screenToCanvas,
      batchedMousePositionUpdater,
      batchedNodeUpdater,
      coordinateService,
      gridService,
      canvasTransform,
      setSelectedNodeIds,
      setSelectedNodeId,
    ]
  );

  // 鼠标抬起处理
  const handleMouseUp = useCallback(() => {
    setInteractionState((prev) => ({
      ...prev,
      isPanning: false,
      isMultiSelecting: false,
      isDragging: false,
      draggingNodeId: null,
      multiSelectBox: null,
    }));

    activeNodeRef.current = null;
  }, []);

  // 滚轮缩放处理
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        // 缩放
        const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1;
        const mousePos = { x: e.clientX, y: e.clientY };
        
        const newTransform = coordinateService.zoomToPoint(
          mousePos,
          scaleFactor,
          containerSize
        );
        
        setCanvasTransform(newTransform);
      } else {
        // 平移（降低滚轮灵敏度）
        const wheelSensitivity = CANVAS_CONFIG.INTERACTION.WHEEL_PAN_SENSITIVITY;
        const newTransform = coordinateService.pan(
          -e.deltaX * wheelSensitivity, 
          -e.deltaY * wheelSensitivity, 
          containerSize
        );
        setCanvasTransform(newTransform);
      }
    },
    [coordinateService, containerSize]
  );

  // 缩放控制函数
  const handleZoomIn = useCallback(() => {
    const center = {
      x: containerSize.width / 2,
      y: containerSize.height / 2,
    };
    const newTransform = coordinateService.zoomToPoint(center, 1.2, containerSize);
    setCanvasTransform(newTransform);
  }, [coordinateService, containerSize]);

  const handleZoomOut = useCallback(() => {
    const center = {
      x: containerSize.width / 2,
      y: containerSize.height / 2,
    };
    const newTransform = coordinateService.zoomToPoint(center, 0.8, containerSize);
    setCanvasTransform(newTransform);
  }, [coordinateService, containerSize]);

  const handleZoomReset = useCallback(() => {
    const resetTransform = coordinateService.reset(containerSize);
    setCanvasTransform(resetTransform);
  }, [coordinateService, containerSize]);

  const handleEmergencyReset = useCallback(() => {
    const emergencyTransform = coordinateService.emergencyReset(containerSize);
    setCanvasTransform(emergencyTransform);
  }, [coordinateService, containerSize]);

  const handleFitToView = useCallback(() => {
    if (nodes.length === 0) return;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    nodes.forEach((node) => {
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + CANVAS_CONFIG.NODE.WIDTH);
      maxY = Math.max(maxY, node.position.y + CANVAS_CONFIG.NODE.HEIGHT);
    });

    const bounds = { left: minX, top: minY, right: maxX, bottom: maxY };
    const newTransform = coordinateService.calculateFitToViewTransform(
      bounds,
      containerSize
    );
    setCanvasTransform(newTransform);
  }, [nodes, coordinateService, containerSize]);

  // 节点交互处理
  const handleNodeDoubleClick = useCallback((node: NodeType) => {
    const setSelectedNode = useUIStore.getState().setSelectedNode;
    const setIsNodeDetailsOpen = useUIStore.getState().setIsNodeDetailsOpen;
    
    setSelectedNode(node);
    setIsNodeDetailsOpen(true);
  }, []);

  const handleNodeContextMenu = useCallback((e: React.MouseEvent, nodeId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 获取鼠标在画布中的位置
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    const canvasPosition = coordinateService.screenToCanvas(screenX, screenY);
    
    // 更新鼠标位置到store
    const { setMousePosition, showContextMenu, setSelectedNodeId } = useUIStore.getState();
    setMousePosition(canvasPosition);
    setSelectedNodeId(nodeId);
    
    // 显示节点右键菜单
    showContextMenu(e.clientX, e.clientY, canvasPosition.x, canvasPosition.y, 'node', nodeId);
    
    console.log('🖱️ Node right-click:', {
      nodeId,
      screen: { x: screenX, y: screenY },
      canvas: canvasPosition,
      menuPosition: { x: e.clientX, y: e.clientY }
    });
  }, [coordinateService, canvasRef]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 获取鼠标在画布中的位置
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    const canvasPosition = coordinateService.screenToCanvas(screenX, screenY);
    
    // 更新鼠标位置到store
    const { setMousePosition, showContextMenu } = useUIStore.getState();
    setMousePosition(canvasPosition);
    
    // 显示画布右键菜单
    showContextMenu(e.clientX, e.clientY, canvasPosition.x, canvasPosition.y, 'canvas');
    
    console.log('🖱️ Canvas right-click:', {
      screen: { x: screenX, y: screenY },
      canvas: canvasPosition,
      menuPosition: { x: e.clientX, y: e.clientY }
    });
  }, [coordinateService, canvasRef]);

  // 紧急重置快捷键处理
  const handleEmergencyResetKey = useCallback((e: KeyboardEvent) => {
    // Ctrl/Cmd + Shift + R 触发紧急重置
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'R') {
      e.preventDefault();
      console.log('🚨 触发紧急重置');
      handleEmergencyReset();
    }
  }, [handleEmergencyReset]);

  // 事件监听器设置
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keydown', handleEmergencyResetKey);
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keydown', handleEmergencyResetKey);
      canvas.removeEventListener('wheel', handleWheel);
      
      // 清理批处理更新器
      batchedMousePositionUpdater.cancel();
      batchedNodeUpdater.cancel();
    };
  }, [handleMouseMove, handleMouseUp, handleEmergencyResetKey, handleWheel, canvasRef, batchedMousePositionUpdater, batchedNodeUpdater]);

  return {
    canvasTransform,
    interactionState,
    coordinateService,
    gridService,
    handlers: {
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
      handleWheel,
      handleZoomIn,
      handleZoomOut,
      handleZoomReset,
      handleFitToView,
      handleEmergencyReset,
      handleNodeDoubleClick,
      handleNodeContextMenu,
      handleContextMenu,
    },
  };
};