import { useState, useRef, useCallback, useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import type { Position } from '@/types';

const CANVAS_WORKSPACE_WIDTH = 4000;
const CANVAS_WORKSPACE_HEIGHT = 3000;
const NODE_WIDTH = 200;
const NODE_HEIGHT = 80;

interface CanvasTransform {
  x: number;
  y: number;
  scale: number;
}

interface CanvasInteractionState {
  isPanning: boolean;
  isMultiSelecting: boolean;
  isDragging: boolean;
  draggingNodeId: string | null;
  multiSelectBox: { start: Position; end: Position } | null;
  panStart: { x: number; y: number };
}

interface CanvasInteractionHandlers {
  handleMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
  handleMouseMove: (e: MouseEvent) => void;
  handleMouseUp: () => void;
  handleWheel: (e: WheelEvent) => void;
  handleZoomIn: () => void;
  handleZoomOut: () => void;
  handleZoomReset: () => void;
  handleFitToView: () => void;
}

export const useCanvasInteraction = (
  containerSize: { width: number; height: number },
  canvasRef: React.RefObject<HTMLDivElement | null>
): {
  canvasTransform: CanvasTransform;
  interactionState: CanvasInteractionState;
  handlers: CanvasInteractionHandlers;
} => {
  const [canvasTransform, setCanvasTransform] = useState<CanvasTransform>({
    x: 0,
    y: 0,
    scale: 1,
  });

  const [interactionState, setInteractionState] = useState<CanvasInteractionState>({
    isPanning: false,
    isMultiSelecting: false,
    isDragging: false,
    draggingNodeId: null,
    multiSelectBox: null,
    panStart: { x: 0, y: 0 },
  });

  const activeNodeRef = useRef<{
    node: any;
    element: HTMLElement;
    offset: Position;
  } | null>(null);

  const nodes = useWorkflowStore((state) => state.nodes);
  const setNodes = useWorkflowStore((state) => state.setNodes);
  const setSelectedNodeIds = useUIStore((state) => state.setSelectedNodeIds);
  const setSelectedNodeId = useUIStore((state) => state.setSelectedNodeId);
  const selectedNodeIds = useUIStore((state) => state.selectedNodeIds);
  const setMousePosition = useUIStore((state) => state.setMousePosition);

  const screenToCanvas = useCallback(
    (screenX: number, screenY: number): Position => {
      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect) return { x: 0, y: 0 };

      return {
        x: (screenX - canvasRect.left - canvasTransform.x) / canvasTransform.scale,
        y: (screenY - canvasRect.top - canvasTransform.y) / canvasTransform.scale,
      };
    },
    [canvasTransform, canvasRef]
  );

  const canvasToScreen = useCallback(
    (canvasX: number, canvasY: number): Position => {
      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect) return { x: 0, y: 0 };

      return {
        x: canvasX * canvasTransform.scale + canvasTransform.x + canvasRect.left,
        y: canvasY * canvasTransform.scale + canvasTransform.y + canvasRect.top,
      };
    },
    [canvasTransform, canvasRef]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // 中键拖拽画布
      if (e.button === 1) {
        e.preventDefault();
        setInteractionState((prev) => ({ ...prev, isPanning: true, panStart: { x: e.clientX - canvasTransform.x, y: e.clientY - canvasTransform.y } }));
        return;
      }

      // 左键拖拽节点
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

          // Ctrl/Shift multi-select logic
          if (e.ctrlKey || e.metaKey || e.shiftKey) {
            if (selectedNodeIds.includes(nodeId)) {
              setSelectedNodeIds(selectedNodeIds.filter((id) => id !== nodeId));
              if (selectedNodeIds[selectedNodeIds.length - 1] === nodeId) {
                setSelectedNodeId(selectedNodeIds.filter((id) => id !== nodeId).pop() || null);
              }
            } else {
              setSelectedNodeIds([...selectedNodeIds, nodeId]);
              setSelectedNodeId(nodeId);
            }
            return;
          }

          // Regular click: single selection
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
            setSelectedNodeId(nodeId);
            setSelectedNodeIds([nodeId]);
          }

          activeNodeRef.current = { node, element: nodeElement, offset };
          setInteractionState((prev) => ({ ...prev, isDragging: true, draggingNodeId: nodeId }));
        } else {
          // Click on empty space
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
            setSelectedNodeId(null);
            setSelectedNodeIds([]);
          }

          // Shift+drag selection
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

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const canvasPos = screenToCanvas(e.clientX, e.clientY);
      setMousePosition(canvasPos);

      // Pan canvas
      if (interactionState.isPanning) {
        setCanvasTransform((prev) => ({
          ...prev,
          x: e.clientX - interactionState.panStart.x,
          y: e.clientY - interactionState.panStart.y,
        }));
        return;
      }

      // Multi-select box
      if (interactionState.isMultiSelecting && interactionState.multiSelectBox) {
        setInteractionState((prev) => ({
          ...prev,
          multiSelectBox: { ...prev.multiSelectBox!, end: canvasPos },
        }));

        // Calculate selected nodes within box
        const box = {
          left: Math.min(interactionState.multiSelectBox.start.x, canvasPos.x),
          top: Math.min(interactionState.multiSelectBox.start.y, canvasPos.y),
          right: Math.max(interactionState.multiSelectBox.start.x, canvasPos.x),
          bottom: Math.max(interactionState.multiSelectBox.start.y, canvasPos.y),
        };

        const selectedNodes: string[] = [];
        nodes.forEach((node) => {
          const nodeLeft = node.position.x;
          const nodeTop = node.position.y;
          const nodeRight = node.position.x + NODE_WIDTH;
          const nodeBottom = node.position.y + NODE_HEIGHT;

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
        if (selectedNodes.length > 0) {
          setSelectedNodeId(selectedNodes[selectedNodes.length - 1]);
        } else {
          setSelectedNodeId(null);
        }

        return;
      }

      // Drag nodes
      if (activeNodeRef.current && interactionState.isDragging) {
        const { node, offset } = activeNodeRef.current;

        let newPosition = {
          x: canvasPos.x - offset.x,
          y: canvasPos.y - offset.y,
        };

        // Boundary constraints
        newPosition.x = Math.max(0, Math.min(CANVAS_WORKSPACE_WIDTH - NODE_WIDTH, newPosition.x));
        newPosition.y = Math.max(0, Math.min(CANVAS_WORKSPACE_HEIGHT - NODE_HEIGHT, newPosition.y));

        const oldPosition = node.position;
        const deltaX = newPosition.x - oldPosition.x;
        const deltaY = newPosition.y - oldPosition.y;

        const updatedNodes = nodes.map((n) => {
          if (n.id === node.id) {
            return { ...n, position: newPosition };
          } else if (selectedNodeIds.includes(n.id)) {
            const newNodePosition = {
              x: Math.max(0, Math.min(CANVAS_WORKSPACE_WIDTH - NODE_WIDTH, n.position.x + deltaX)),
              y: Math.max(0, Math.min(CANVAS_WORKSPACE_HEIGHT - NODE_HEIGHT, n.position.y + deltaY)),
            };
            return { ...n, position: newNodePosition };
          }
          return n;
        });

        setNodes(updatedNodes);
      }
    },
    [
      interactionState,
      nodes,
      selectedNodeIds,
      screenToCanvas,
      setMousePosition,
      setSelectedNodeIds,
      setSelectedNodeId,
      setNodes,
    ]
  );

  const handleMouseUp = useCallback(() => {
    setInteractionState((prev) => ({
      ...prev,
      isPanning: false,
      isMultiSelecting: false,
      isDragging: false,
      draggingNodeId: null,
    }));

    if (interactionState.isDragging) {
      // Save final position
      setNodes(useWorkflowStore.getState().nodes);
    }

    activeNodeRef.current = null;
  }, [interactionState.isDragging, setNodes]);

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        // Zoom
        const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1;
        const newScale = Math.max(0.1, Math.min(3, canvasTransform.scale * scaleFactor));

        const canvasRect = canvasRef.current?.getBoundingClientRect();
        if (!canvasRect) return;

        const mouseX = e.clientX - canvasRect.left;
        const mouseY = e.clientY - canvasRect.top;

        const deltaScale = newScale - canvasTransform.scale;
        const newX =
          canvasTransform.x - (mouseX - canvasTransform.x) * (deltaScale / canvasTransform.scale);
        const newY =
          canvasTransform.y - (mouseY - canvasTransform.y) * (deltaScale / canvasTransform.scale);

        setCanvasTransform({ x: newX, y: newY, scale: newScale });
      } else {
        // Pan
        setCanvasTransform((prev) => ({
          ...prev,
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }));
      }
    },
    [canvasTransform, canvasRef]
  );

  const handleZoomIn = useCallback(() => {
    setCanvasTransform((prev) => ({ ...prev, scale: Math.min(3, prev.scale * 1.2) }));
  }, []);

  const handleZoomOut = useCallback(() => {
    setCanvasTransform((prev) => ({ ...prev, scale: Math.max(0.1, prev.scale * 0.8) }));
  }, []);

  const handleZoomReset = useCallback(() => {
    setCanvasTransform({ x: 0, y: 0, scale: 1 });
  }, []);

  const handleFitToView = useCallback(() => {
    if (nodes.length === 0) return;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    nodes.forEach((node) => {
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + NODE_WIDTH);
      maxY = Math.max(maxY, node.position.y + NODE_HEIGHT);
    });

    const padding = 50;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;

    const boundsWidth = maxX - minX;
    const boundsHeight = maxY - minY;

    const scaleX = containerSize.width / boundsWidth;
    const scaleY = containerSize.height / boundsHeight;
    const newScale = Math.min(Math.min(scaleX, scaleY), 1);

    const newX = (containerSize.width - boundsWidth * newScale) / 2 - minX * newScale;
    const newY = (containerSize.height - boundsHeight * newScale) / 2 - minY * newScale;

    setCanvasTransform({ x: newX, y: newY, scale: newScale });
  }, [nodes, containerSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [handleMouseMove, handleMouseUp, handleWheel, canvasRef]);

  return {
    canvasTransform,
    interactionState,
    handlers: {
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
      handleWheel,
      handleZoomIn,
      handleZoomOut,
      handleZoomReset,
      handleFitToView,
    },
  };
};