import React, { memo, useMemo } from 'react';
import type { Node, Connection } from '@/types';
import { useConnectionStore } from '@/store/connectionStore';
import { ConnectionLine } from '../components/ConnectionLine/ConnectionLine';

interface CanvasConnectionsProps {
  connections: Connection[];
  nodes: Node[];
  scale: number;
  onConnectionDelete?: (connectionId: string) => void;
}

export const CanvasConnections: React.FC<CanvasConnectionsProps> = memo(({
  connections,
  nodes,
  scale,
  onConnectionDelete,
}) => {
  // 从 connectionStore 获取连接
  const storeConnections = useConnectionStore(state => state.connections);
  const selectedConnectionId = useConnectionStore(state => state.selectedConnectionId);
  const selectConnection = useConnectionStore(state => state.selectConnection);
  const removeConnection = useConnectionStore(state => state.removeConnection);
  
  // 合并 workflow 连接和 store 连接
  const allConnections = useMemo(() => {
    const connectionMap = new Map();
    
    // 添加 workflow 连接
    connections.forEach(conn => {
      connectionMap.set(conn.id, {
        id: conn.id,
        sourceNodeId: conn.source,
        targetNodeId: conn.target,
        sourcePortId: conn.sourceHandle || `${conn.source}_output`,
        targetPortId: conn.targetHandle || `${conn.target}_input`,
      });
    });
    
    // 添加 store 连接
    storeConnections.forEach(conn => {
      connectionMap.set(conn.id, {
        id: conn.id,
        sourceNodeId: conn.source.nodeId,
        targetNodeId: conn.target.nodeId,
        sourcePortId: conn.source.portId,
        targetPortId: conn.target.portId,
      });
    });
    
    return Array.from(connectionMap.values());
  }, [connections, storeConnections]);
  
  const connectionPaths = useMemo(() => {
    return allConnections.map(connection => {
      const sourceNode = nodes.find(n => n.id === connection.sourceNodeId);
      const targetNode = nodes.find(n => n.id === connection.targetNodeId);
      
      if (!sourceNode || !targetNode) return null;

      // 节点尺寸
      const nodeWidth = 180;
      const nodeHeight = 60;
      
      const sourceX = sourceNode.position.x + nodeWidth;
      const sourceY = sourceNode.position.y + nodeHeight / 2;
      const targetX = targetNode.position.x;
      const targetY = targetNode.position.y + nodeHeight / 2;

      const controlPointOffset = Math.abs(targetX - sourceX) * 0.5;
      const path = `M ${sourceX},${sourceY} C ${sourceX + controlPointOffset},${sourceY} ${targetX - controlPointOffset},${targetY} ${targetX},${targetY}`;

      return {
        id: connection.id,
        path,
        sourceX,
        sourceY,
        targetX,
        targetY,
      };
    }).filter(Boolean);
  }, [allConnections, nodes]);

  const handleConnectionClick = (connectionId: string) => {
    selectConnection(connectionId);
  };
  
  const handleConnectionDelete = (connectionId: string) => {
    removeConnection(connectionId);
    onConnectionDelete?.(connectionId);
  };

  return (
    <svg
      className="canvas-connections-layer"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill="var(--janus-color-text-secondary)"
            opacity="0.6"
          />
        </marker>

        <filter id="connection-glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <g className="connections">
        {connectionPaths.map((connection) => {
          if (!connection) return null;
          
          return (
            <ConnectionLine
              key={connection.id}
              id={connection.id}
              source={{ x: connection.sourceX, y: connection.sourceY }}
              target={{ x: connection.targetX, y: connection.targetY }}
              isSelected={connection.id === selectedConnectionId}
              onSelect={handleConnectionClick}
              onDelete={handleConnectionDelete}
            />
          );
        })}
      </g>

      <style>{`
        .connection-line {
          transition: stroke 0.2s, stroke-width 0.2s;
        }
        
        .connection-group:hover .connection-line {
          stroke: var(--janus-color-primary-light);
          stroke-width: 3;
          filter: url(#connection-glow);
        }
        
        @keyframes flow {
          from {
            stroke-dashoffset: 0;
          }
          to {
            stroke-dashoffset: -10;
          }
        }
        
        .connection-group:hover path:nth-child(2) {
          animation: flow 0.5s linear infinite;
        }
      `}</style>
    </svg>
  );
});