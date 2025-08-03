import React from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { Node } from '@/features/canvas/components/Node';
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';
import type { Size } from '@/types';
import type { CanvasTransform, CanvasInteractionState } from '@/types/Canvas';
import type { Node as NodeType } from '@/types';

interface NodeLayerProps {
  containerSize: Size;
  canvasTransform: CanvasTransform;
  interactionState: CanvasInteractionState;
  coordinateService: CanvasCoordinateService;
  gridService: GridService;
  className?: string;
  onNodeDoubleClick?: (node: NodeType) => void;
  onNodeContextMenu?: (e: React.MouseEvent, nodeId: string) => void;
}

/**
 * 节点层组件，负责渲染所有工作流节点
 */
export const NodeLayer: React.FC<NodeLayerProps> = ({
  containerSize,
  canvasTransform,
  interactionState,
  coordinateService,
  gridService,
  className = '',
  onNodeDoubleClick,
  onNodeContextMenu,
}) => {
  const nodes = useWorkflowStore((state) => state.nodes);
  const selectedNodeIds = useUIStore((state) => state.selectedNodeIds);
  
  // 计算动态工作区尺寸 - 与背景层保持一致
  const { BACKGROUND } = CANVAS_CONFIG;
  const dynamicWorkspaceSize = {
    width: Math.max(containerSize.width * 4, BACKGROUND.WIDTH),
    height: Math.max(containerSize.height * 4, BACKGROUND.HEIGHT),
  };

  // 调试信息
  if (process.env.NODE_ENV === 'development') {
    console.log('🔍 NodeLayer - Current nodes positions (新坐标系统):', {
      nodesCount: nodes.length,
      canvasTransform,
      containerSize,
      firstNodePosition: nodes[0]?.position
    });
  }

  if (!nodes.length) {
    return null;
  }

  const handleNodeClick = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // 处理多选
    if (e.ctrlKey || e.metaKey) {
      const newSelection = selectedNodeIds.includes(nodeId)
        ? selectedNodeIds.filter((id: string) => id !== nodeId)
        : [...selectedNodeIds, nodeId];
      useUIStore.getState().setSelectedNodeIds(newSelection);
    } else {
      useUIStore.getState().setSelectedNodeIds([nodeId]);
    }
  };

  const handleNodeDoubleClick = (node: NodeType, e: React.MouseEvent) => {
    e.stopPropagation();
    onNodeDoubleClick?.(node);
  };

  const handleNodeContextMenu = (nodeId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onNodeContextMenu?.(e, nodeId);
  };

  return (
    <div className={`node-layer ${className}`}>
      {/* 工作区变换容器 - 动态尺寸，这里应用缩放和平移变换 */}
      <div 
        className="canvas-workspace"
        style={{
          transform: `translate(${canvasTransform.pan.x}px, ${canvasTransform.pan.y}px) scale(${canvasTransform.zoom})`,
          transformOrigin: '0 0',
          width: `${dynamicWorkspaceSize.width}px`,
          height: `${dynamicWorkspaceSize.height}px`,
          position: 'absolute',
        }}
      >
        {nodes.map((node) => {
          const isSelected = selectedNodeIds.includes(node.id);
          const isDragging = interactionState.draggingNodeId === node.id;
          const isActive = false; // TODO: 从状态管理中获取节点活动状态
          
          return (
            <div
              key={node.id}
              onClick={(e) => handleNodeClick(node.id, e)}
              onDoubleClick={(e) => handleNodeDoubleClick(node, e)}
              onContextMenu={(e) => handleNodeContextMenu(node.id, e)}
              style={{ position: 'absolute' }}
            >
              <Node
                node={node}
                isSelected={isSelected}
                isActive={isActive}
                isDragging={isDragging}
                onDoubleClick={onNodeDoubleClick}
                onContextMenu={onNodeContextMenu}
                coordinateService={coordinateService}
                gridService={gridService}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};