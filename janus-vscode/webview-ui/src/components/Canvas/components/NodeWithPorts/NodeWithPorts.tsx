import React, { memo, useMemo, useCallback } from 'react';
import { NodePort } from '../NodePort/NodePort';
import { NodeIcon } from '@/components/atoms/NodeIcon/NodeIcon';
import { Port, NodeCategory, PortDefinition, getDataTypeColor } from '@/types/port';
import { getNodeCategory, getNodePortConfig, PortUIConfig } from '@/config/nodePortRules';
import './NodeWithPorts.css';

export interface NodeWithPortsData {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    label?: string;
    description?: string;
    status?: string;
    [key: string]: any;
  };
  ports?: {
    inputs: Port[];
    outputs: Port[];
  };
}

interface NodeWithPortsProps {
  node: NodeWithPortsData;
  isSelected: boolean;
  onNodeClick: (nodeId: string, e: React.MouseEvent) => void;
  onNodeDoubleClick: (nodeId: string, e: React.MouseEvent) => void;
  onNodeDragStart: (nodeId: string, e: React.MouseEvent) => void;
  onNodeContextMenu?: (nodeId: string, e: React.MouseEvent) => void;
}

export const NodeWithPorts: React.FC<NodeWithPortsProps> = memo(({
  node,
  isSelected,
  onNodeClick,
  onNodeDoubleClick,
  onNodeDragStart,
  onNodeContextMenu,
}) => {
  // 获取节点类别和UI配置
  const nodeCategory = useMemo(() => getNodeCategory(node.type), [node.type]);
  const uiConfig = useMemo(() => PortUIConfig[nodeCategory], [nodeCategory]);
  
  // 获取或创建端口配置
  const ports = useMemo(() => {
    if (node.ports) {
      return node.ports;
    }
    
    // 根据节点类型生成默认端口
    const portConfig = getNodePortConfig(node.type);
    const inputs: Port[] = portConfig.inputs.map((def: PortDefinition, index: number) => ({
      id: `${node.id}_input_${def.name}`,
      nodeId: node.id,
      type: 'input' as const,
      name: def.name,
      label: def.label,
      dataType: def.dataType,
      required: def.required,
      multiple: def.multiple,
      description: def.description,
      index,
      position: 'left' as const,
    }));
    
    const outputs: Port[] = portConfig.outputs.map((def: PortDefinition, index: number) => ({
      id: `${node.id}_output_${def.name}`,
      nodeId: node.id,
      type: 'output' as const,
      name: def.name,
      label: def.label,
      dataType: def.dataType,
      multiple: true, // 输出端口默认支持多连接
      description: def.description,
      index,
      position: 'right' as const,
    }));
    
    return { inputs, outputs };
  }, [node.id, node.type, node.ports]);
  
  // 节点颜色
  const nodeColor = useMemo(() => {
    const categoryColors: Record<NodeCategory, string> = {
      [NodeCategory.TRIGGER]: '#00b894',
      [NodeCategory.ACTION]: '#0984e3',
      [NodeCategory.CONDITION]: '#fdcb6e',
      [NodeCategory.TRANSFORM]: '#6c5ce7',
      [NodeCategory.TERMINATOR]: '#e17055',
      [NodeCategory.AGGREGATOR]: '#a29bfe',
      [NodeCategory.SPLITTER]: '#00cec9',
    };
    return categoryColors[nodeCategory] || '#636e72';
  }, [nodeCategory]);
  
  // 处理鼠标按下事件
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onNodeDragStart(node.id, e);
  }, [node.id, onNodeDragStart]);
  
  // 处理点击事件
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onNodeClick(node.id, e);
  }, [node.id, onNodeClick]);
  
  // 处理双击事件
  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onNodeDoubleClick(node.id, e);
  }, [node.id, onNodeDoubleClick]);
  
  // 处理右键菜单
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onNodeContextMenu?.(node.id, e);
  }, [node.id, onNodeContextMenu]);
  
  // 计算节点高度
  const nodeHeight = useMemo(() => {
    const baseHeight = 60; // 标题栏高度
    const portHeight = 30; // 每个端口的高度
    const maxPorts = Math.max(ports.inputs.length, ports.outputs.length);
    return Math.max(baseHeight + maxPorts * portHeight, 100);
  }, [ports]);
  
  return (
    <div
      className={`node-with-ports ${isSelected ? 'selected' : ''} node-category-${nodeCategory}`}
      style={{
        position: 'absolute',
        left: node.position.x,
        top: node.position.y,
        width: 240,
        minHeight: nodeHeight,
        '--node-color': nodeColor,
      } as React.CSSProperties}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseDown={handleMouseDown}
      onContextMenu={handleContextMenu}
    >
      {/* 节点头部 */}
      <div className="node-header" style={{ backgroundColor: nodeColor }}>
        <NodeIcon type={node.type} size="sm" />
        <span className="node-label">{node.data.label || node.type}</span>
        {nodeCategory === NodeCategory.TRIGGER && (
          <span className="node-badge">触发器</span>
        )}
        {nodeCategory === NodeCategory.TERMINATOR && (
          <span className="node-badge">终止</span>
        )}
      </div>
      
      {/* 节点内容 */}
      <div className="node-content">
        {node.data.description && (
          <div className="node-description">{node.data.description}</div>
        )}
        
        {/* 输入端口 */}
        {uiConfig.showInputPorts && ports.inputs.length > 0 && (
          <div className="node-ports node-ports--input">
            {ports.inputs.map((port, index) => (
              <div 
                key={port.id} 
                className="node-port-row"
                style={{ top: 60 + index * 30 }}
              >
                <NodePort 
                  port={port} 
                  nodePosition={node.position}
                />
                <span className="node-port-label">{port.label}</span>
              </div>
            ))}
          </div>
        )}
        
        {/* 输出端口 */}
        {uiConfig.showOutputPorts && ports.outputs.length > 0 && (
          <div className="node-ports node-ports--output">
            {ports.outputs.map((port, index) => (
              <div 
                key={port.id} 
                className="node-port-row"
                style={{ top: 60 + index * 30 }}
              >
                <span className="node-port-label">{port.label}</span>
                <NodePort 
                  port={port} 
                  nodePosition={node.position}
                />
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* 状态指示器 */}
      {node.data.status && (
        <div className={`node-status node-status--${node.data.status}`}>
          {node.data.status === 'running' && '运行中...'}
          {node.data.status === 'completed' && '已完成'}
          {node.data.status === 'failed' && '失败'}
        </div>
      )}
    </div>
  );
});