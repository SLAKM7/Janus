import React from 'react';
import { getNodeIcon } from '@/lib/icons';
import { useUIStore } from '@/store/uiStore';
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';
import type { Node as NodeType } from '@/types';
import '../Node.css';

interface NodeProps {
  node: NodeType;
  isSelected: boolean;
  isActive: boolean;
  isDragging: boolean;
  onDoubleClick?: (node: NodeType) => void;
  onContextMenu?: (e: React.MouseEvent, nodeId: string) => void;
  coordinateService?: CanvasCoordinateService;
  gridService?: GridService;
}

export const Node: React.FC<NodeProps> = ({
  node,
  isSelected,
  isActive,
  isDragging,
  onDoubleClick,
  onContextMenu,
  coordinateService,
  gridService,
}) => {
  const connectionState = useUIStore((state) => state.connectionState);
  // 计算节点样式，支持网格吸附视觉提示
  const getNodeStyle = () => {
    const baseStyle = {
      transform: `translate(${node.position.x}px, ${node.position.y}px)`,
      width: CANVAS_CONFIG.NODE.WIDTH,
      height: CANVAS_CONFIG.NODE.HEIGHT,
      // 修复: 确保节点有基本的可见性
      minWidth: '180px',
      display: 'flex',
      alignItems: 'center',
      position: 'absolute' as const,
    };

    // 如果启用了网格吸附并且正在拖拽，显示吸附提示
    if (gridService?.isSnapEnabled() && isDragging) {
      const snappedPos = gridService.snapToGrid(node.position);
      if (snappedPos.x !== node.position.x || snappedPos.y !== node.position.y) {
        return {
          ...baseStyle,
          boxShadow: '0 0 10px rgba(255, 107, 107, 0.5)',
        };
      }
    }

    return baseStyle;
  };

  // 计算连接状态相关的CSS类
  const getConnectionClasses = () => {
    const classes = [];
    
    if (connectionState.isCreatingConnection) {
      if (connectionState.sourceNodeId === node.id) {
        classes.push('connection-source');
      } else if (connectionState.hoveredNodeId === node.id) {
        classes.push(connectionState.validTarget ? 'connection-target' : 'connection-invalid');
      }
    }
    
    return classes.join(' ');
  };

  return (
    <div
      className={`node ${
        isSelected ? 'selected' : ''
      } ${isDragging ? 'dragging' : ''} ${
        isActive ? 'active' : ''
      } ${gridService?.isSnapEnabled() && isDragging ? 'snap-enabled' : ''} ${getConnectionClasses()}`}
      data-node-id={node.id}
      data-node-type={node.type}
      style={getNodeStyle()}
      onDoubleClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onDoubleClick?.(node);
      }}
      onContextMenu={(e) => onContextMenu?.(e, node.id)}
    >
      {/* 节点图标区域 */}
      <div className="node-icon-area">
        {getNodeIcon(node.type)}
      </div>
      
      {/* 节点内容区域 */}
      <div className="node-content-area">
        <div className="node-title">{node.parameters.name || node.type}</div>
        <div className="node-type">{node.type}</div>
      </div>

      {/* 连接点 */}
      <div className="node-handles">
        <div className="node-handle source" title="输出端口" />
        <div className="node-handle target" title="输入端口" />
      </div>

      {/* 状态指示器 */}
      {isActive && <div className="node-status-indicator running" title="运行中" />}
    </div>
  );
};