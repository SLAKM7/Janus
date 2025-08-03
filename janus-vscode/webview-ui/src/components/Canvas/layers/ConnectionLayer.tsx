import React from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import type { Size } from '@/types';
import type { CanvasTransform, CanvasInteractionState } from '@/types/Canvas';

interface ConnectionLayerProps {
  containerSize: Size;
  canvasTransform: CanvasTransform;
  interactionState: CanvasInteractionState;
  coordinateService: CanvasCoordinateService;
  gridService: GridService;
  className?: string;
}

/**
 * 连接线层组件
 * 负责渲染节点之间的连接线
 */
export const ConnectionLayer: React.FC<ConnectionLayerProps> = ({
  containerSize,
  canvasTransform,
  interactionState,
  coordinateService,
  className = '',
}) => {
  const edges = useWorkflowStore((state) => state.edges);
  const nodes = useWorkflowStore((state) => state.nodes);

  // 创建节点ID到位置的映射
  const nodePositions = React.useMemo(() => {
    const positions = new Map();
    nodes.forEach(node => {
      positions.set(node.id, node.position);
    });
    return positions;
  }, [nodes]);

  // 生成连接线路径
  const generateConnectionPath = (sourceId: string, targetId: string) => {
    const sourcePos = nodePositions.get(sourceId);
    const targetPos = nodePositions.get(targetId);
    
    if (!sourcePos || !targetPos) return '';

    // 简化的贝塞尔曲线连接
    const sourceX = sourcePos.x + 200; // 节点宽度
    const sourceY = sourcePos.y + 40;  // 节点高度的一半
    const targetX = targetPos.x;
    const targetY = targetPos.y + 40;

    const controlPointOffset = Math.min(100, Math.abs(targetX - sourceX) * 0.5);
    const controlPoint1X = sourceX + controlPointOffset;
    const controlPoint2X = targetX - controlPointOffset;

    return `M ${sourceX} ${sourceY} C ${controlPoint1X} ${sourceY} ${controlPoint2X} ${targetY} ${targetX} ${targetY}`;
  };

  return (
    <div className={className}>
      <svg
        className="canvas-workspace"
        style={{
          transform: `translate(${canvasTransform.pan.x}px, ${canvasTransform.pan.y}px) scale(${canvasTransform.zoom})`,
          transformOrigin: '0 0',
          position: 'absolute',
          width: 4000,
          height: 3000,
          left: '50%',
          top: '50%',
          marginLeft: -2000,
          marginTop: -1500,
          overflow: 'visible',
        }}
      >
        {edges.map((edge) => (
          <path
            key={edge.id}
            d={generateConnectionPath(edge.source, edge.target)}
            className="connection-line"
            style={{
              stroke: '#999',
              strokeWidth: 2,
              fill: 'none',
              pointerEvents: 'none',
            }}
          />
        ))}
        
        {/* 正在创建的连接线 - 可选功能 */}
        {interactionState.isCreatingConnection && interactionState.connectionPreview && (
          <path
            d={interactionState.connectionPreview.path || ''}
            className="connection-line creating"
            style={{
              stroke: '#ff6b6b',
              strokeWidth: 2,
              strokeDasharray: '5,5',
              fill: 'none',
              pointerEvents: 'none',
            }}
          />
        )}
      </svg>
    </div>
  );
};