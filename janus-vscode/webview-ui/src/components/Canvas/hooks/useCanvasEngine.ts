import { useCallback, useRef, useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import type { 
  CanvasTransform, 
  CanvasViewport, 
  CanvasPoint, 
  DragState,
  TempConnection,
  SelectionBox,
  ConnectionPort 
} from '../types';
import type { Node, Connection } from '@/types';

interface UseCanvasEngineProps {
  transform: CanvasTransform;
  viewport: CanvasViewport;
  containerRef: React.RefObject<HTMLDivElement>;
}

export const useCanvasEngine = ({ transform, viewport, containerRef }: UseCanvasEngineProps) => {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    startPoint: null,
    currentPoint: null,
    draggedNodeId: null,
    offset: { x: 0, y: 0 },
  });

  const [tempConnection, setTempConnection] = useState<TempConnection | null>(null);
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);
  
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const addConnection = useWorkflowStore((state) => state.addConnection);
  const removeConnection = useWorkflowStore((state) => state.removeConnection);
  const removeNode = useWorkflowStore((state) => state.removeNode);
  const nodes = useWorkflowStore((state) => state.nodes);
  
  const setSelectedNodeIds = useUIStore((state) => state.setSelectedNodeIds);
  const selectedNodeIds = useUIStore((state) => state.selectedNodeIds);
  const setIsDragging = useUIStore((state) => state.setIsDragging);

  const screenToCanvas = useCallback((screenPoint: CanvasPoint): CanvasPoint => {
    // 获取容器的偏移
    const rect = containerRef.current?.getBoundingClientRect();
    const offsetX = rect ? screenPoint.x - rect.left : screenPoint.x;
    const offsetY = rect ? screenPoint.y - rect.top : screenPoint.y;
    
    return {
      x: (offsetX - transform.x) / transform.scale,
      y: (offsetY - transform.y) / transform.scale,
    };
  }, [transform, containerRef]);

  const canvasToScreen = useCallback((canvasPoint: CanvasPoint): CanvasPoint => {
    return {
      x: canvasPoint.x * transform.scale + transform.x,
      y: canvasPoint.y * transform.scale + transform.y,
    };
  }, [transform]);

  const handleNodeDragStart = useCallback((nodeId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const node = nodes.find(n => n.id === nodeId);
    if (!node) {
      console.error('Node not found:', nodeId);
      return;
    }

    console.log('=== DRAG START ===');
    console.log('Node:', nodeId, 'Position:', node.position);
    console.log('Mouse client:', e.clientX, e.clientY);
    console.log('Container rect:', containerRef.current?.getBoundingClientRect());
    
    const canvasPoint = screenToCanvas({ x: e.clientX, y: e.clientY });
    console.log('Canvas point:', canvasPoint);
    console.log('Transform:', transform);
    
    setDragState({
      isDragging: true,
      startPoint: canvasPoint,
      currentPoint: canvasPoint,
      draggedNodeId: nodeId,
      offset: {
        x: canvasPoint.x - node.position.x,
        y: canvasPoint.y - node.position.y,
      },
    });
    
    setIsDragging(true);

    if (!selectedNodeIds.includes(nodeId)) {
      if (!e.shiftKey && !e.ctrlKey && !e.metaKey) {
        setSelectedNodeIds([nodeId]);
      } else {
        setSelectedNodeIds([...selectedNodeIds, nodeId]);
      }
    }
  }, [nodes, screenToCanvas, selectedNodeIds, setSelectedNodeIds, setIsDragging]);

  const handleNodeDragMove = useCallback((e: React.MouseEvent) => {
    if (!dragState.isDragging || !dragState.draggedNodeId) {
      return;
    }

    console.log('=== DRAG MOVE ===');
    console.log('Dragging node:', dragState.draggedNodeId);
    console.log('Mouse client:', e.clientX, e.clientY);
    
    const canvasPoint = screenToCanvas({ x: e.clientX, y: e.clientY });
    console.log('Canvas point:', canvasPoint);
    console.log('Drag offset:', dragState.offset);
    setDragState(prev => ({ ...prev, currentPoint: canvasPoint }));

    const newPosition = {
      x: canvasPoint.x - dragState.offset.x,
      y: canvasPoint.y - dragState.offset.y,
    };

    const snapToGrid = (value: number, gridSize: number = 10) => {
      return Math.round(value / gridSize) * gridSize;
    };

    const snappedPosition = {
      x: snapToGrid(newPosition.x),
      y: snapToGrid(newPosition.y),
    };
    
    console.log('New position:', newPosition, 'Snapped:', snappedPosition);
    console.log('Will update node:', dragState.draggedNodeId, 'to:', snappedPosition);

    if (selectedNodeIds.includes(dragState.draggedNodeId)) {
      const deltaX = snappedPosition.x - (nodes.find(n => n.id === dragState.draggedNodeId)?.position.x || 0);
      const deltaY = snappedPosition.y - (nodes.find(n => n.id === dragState.draggedNodeId)?.position.y || 0);
      
      selectedNodeIds.forEach(id => {
        const node = nodes.find(n => n.id === id);
        if (node) {
          updateNode(id, {
            position: {
              x: node.position.x + deltaX,
              y: node.position.y + deltaY,
            },
          });
        }
      });
    } else {
      updateNode(dragState.draggedNodeId, { position: snappedPosition });
    }
  }, [dragState, screenToCanvas, selectedNodeIds, nodes, updateNode]);

  const handleNodeDragEnd = useCallback(() => {
    console.log('=== DRAG END ===');
    console.log('Was dragging:', dragState.draggedNodeId);
    setDragState({
      isDragging: false,
      startPoint: null,
      currentPoint: null,
      draggedNodeId: null,
      offset: { x: 0, y: 0 },
    });
    setIsDragging(false);
  }, [setIsDragging]);

  const handleConnectionCreate = useCallback((from: ConnectionPort, to: ConnectionPort) => {
    if (from.type === to.type) return;
    if (from.nodeId === to.nodeId) return;

    const sourcePort = from.type === 'output' ? from : to;
    const targetPort = from.type === 'input' ? from : to;

    const connection: Connection = {
      id: `${sourcePort.nodeId}-${sourcePort.portId}-${targetPort.nodeId}-${targetPort.portId}`,
      source: sourcePort.nodeId,
      sourceHandle: sourcePort.portId,
      target: targetPort.nodeId,
      targetHandle: targetPort.portId,
    };

    addConnection(connection);
    setTempConnection(null);
  }, [addConnection]);

  const handleConnectionDelete = useCallback((connectionId: string) => {
    removeConnection(connectionId);
  }, [removeConnection]);

  const handleNodeDelete = useCallback((nodeIds?: string[]) => {
    const idsToDelete = nodeIds || selectedNodeIds;
    idsToDelete.forEach(id => removeNode(id));
    setSelectedNodeIds([]);
  }, [selectedNodeIds, removeNode, setSelectedNodeIds]);

  const handleNodeSelect = useCallback((nodeId: string, multi?: boolean) => {
    if (multi) {
      if (selectedNodeIds.includes(nodeId)) {
        setSelectedNodeIds(selectedNodeIds.filter(id => id !== nodeId));
      } else {
        setSelectedNodeIds([...selectedNodeIds, nodeId]);
      }
    } else {
      setSelectedNodeIds([nodeId]);
    }
  }, [selectedNodeIds, setSelectedNodeIds]);

  const handleMultiSelect = useCallback((mode: 'all' | 'none' | SelectionBox) => {
    if (mode === 'all') {
      setSelectedNodeIds(nodes.map(n => n.id));
    } else if (mode === 'none') {
      setSelectedNodeIds([]);
    } else {
      const box = mode as SelectionBox;
      const minX = Math.min(box.start.x, box.end.x);
      const maxX = Math.max(box.start.x, box.end.x);
      const minY = Math.min(box.start.y, box.end.y);
      const maxY = Math.max(box.start.y, box.end.y);

      const selectedIds = nodes
        .filter(node => {
          const nodeRight = node.position.x + 200;
          const nodeBottom = node.position.y + 100;
          
          return !(
            node.position.x > maxX ||
            nodeRight < minX ||
            node.position.y > maxY ||
            nodeBottom < minY
          );
        })
        .map(n => n.id);

      setSelectedNodeIds(selectedIds);
    }
    setSelectionBox(null);
  }, [nodes, setSelectedNodeIds]);

  const startTempConnection = useCallback((port: ConnectionPort) => {
    setTempConnection({
      from: port,
      to: { x: 0, y: 0 },
    });
  }, []);

  const updateTempConnection = useCallback((point: CanvasPoint) => {
    if (!tempConnection) return;
    setTempConnection({
      ...tempConnection,
      to: point,
    });
  }, [tempConnection]);

  const endTempConnection = useCallback((port?: ConnectionPort) => {
    if (!tempConnection) return;
    
    if (port) {
      handleConnectionCreate(tempConnection.from, port);
    }
    
    setTempConnection(null);
  }, [tempConnection, handleConnectionCreate]);

  const startSelectionBox = useCallback((point: CanvasPoint) => {
    setSelectionBox({
      start: point,
      end: point,
    });
  }, []);

  const updateSelectionBox = useCallback((point: CanvasPoint) => {
    if (!selectionBox) return;
    setSelectionBox({
      ...selectionBox,
      end: point,
    });
  }, [selectionBox]);

  const endSelectionBox = useCallback(() => {
    if (selectionBox) {
      handleMultiSelect(selectionBox);
    }
    setSelectionBox(null);
  }, [selectionBox, handleMultiSelect]);

  return {
    engine: {
      dragState,
      tempConnection,
      selectionBox,
      screenToCanvas,
      canvasToScreen,
    },
    dragState,
    handleNodeDragStart,
    handleNodeDragMove,
    handleNodeDragEnd,
    handleConnectionCreate,
    handleConnectionDelete,
    handleNodeDelete,
    handleNodeSelect,
    handleMultiSelect,
    startTempConnection,
    updateTempConnection,
    endTempConnection,
    startSelectionBox,
    updateSelectionBox,
    endSelectionBox,
  };
};