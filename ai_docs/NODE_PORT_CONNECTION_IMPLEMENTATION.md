# 节点端点连接功能实现文档

## 日期：2025-01-09

## 1. 功能概述

### 1.1 需求描述
为Janus工作流设计器中的节点实现端点（Port）功能，支持节点间的连接操作。端点分为输入端点和输出端点，用户可以通过拖拽创建连接线，实现工作流的数据流向定义。

### 1.2 核心功能
- **端点渲染**: 在节点上显示输入/输出端点
- **拖拽连接**: 从输出端点拖拽到输入端点创建连接
- **连接验证**: 验证连接的合法性（类型匹配、避免循环等）
- **连接管理**: 支持删除、高亮、选中连接线
- **视觉反馈**: 拖拽时的预览线、端点高亮、连接动画

## 2. 技术架构

### 2.1 数据结构设计

#### 端点（Port）定义
```typescript
// 端点类型
export type PortType = 'input' | 'output';

// 数据类型
export type DataType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'any';

// 端点定义
export interface Port {
  id: string;                    // 端点唯一标识
  nodeId: string;                 // 所属节点ID
  type: PortType;                 // 端点类型（输入/输出）
  dataType: DataType;             // 数据类型
  name: string;                   // 端点名称
  label?: string;                 // 显示标签
  required?: boolean;             // 是否必需（仅输入端点）
  multiple?: boolean;             // 是否支持多个连接
  position?: 'left' | 'right' | 'top' | 'bottom'; // 端点位置
  index?: number;                 // 端点顺序索引
  color?: string;                 // 端点颜色
  description?: string;           // 端点描述
}

// 节点端点配置
export interface NodePorts {
  inputs: Port[];
  outputs: Port[];
}
```

#### 连接（Connection）定义
```typescript
// 连接定义
export interface Connection {
  id: string;                     // 连接唯一标识
  source: {
    nodeId: string;               // 源节点ID
    portId: string;               // 源端点ID
  };
  target: {
    nodeId: string;               // 目标节点ID
    portId: string;               // 目标端点ID
  };
  data?: any;                     // 连接携带的数据
  style?: ConnectionStyle;        // 连接样式
  validated?: boolean;            // 是否已验证
  error?: string;                 // 错误信息
}

// 连接样式
export interface ConnectionStyle {
  stroke?: string;                // 线条颜色
  strokeWidth?: number;           // 线条宽度
  strokeDasharray?: string;       // 虚线样式
  animated?: boolean;             // 是否动画
  curvature?: number;             // 曲线弯曲度
  arrowSize?: number;             // 箭头大小
}
```

#### 扩展节点定义
```typescript
// 扩展现有Node类型
export interface NodeWithPorts extends Node {
  ports: NodePorts;               // 节点端点配置
  connections?: {
    inputs: Connection[];         // 输入连接
    outputs: Connection[];        // 输出连接
  };
}
```

### 2.2 组件架构

```
components/
├── Canvas/
│   ├── layers/
│   │   ├── CanvasNodes.tsx          # 节点层（包含端点）
│   │   └── CanvasConnections.tsx    # 连接线层
│   ├── components/
│   │   ├── NodePort/
│   │   │   ├── NodePort.tsx         # 端点组件
│   │   │   ├── NodePort.css         # 端点样式
│   │   │   └── PortTooltip.tsx      # 端点提示
│   │   ├── Connection/
│   │   │   ├── Connection.tsx       # 连接线组件
│   │   │   ├── Connection.css       # 连接线样式
│   │   │   └── ConnectionPath.tsx   # 连接路径计算
│   │   └── Node/
│   │       └── NodeWithPorts.tsx    # 带端点的节点组件
│   └── hooks/
│       ├── usePortConnection.ts     # 端点连接逻辑
│       └── useConnectionValidation.ts # 连接验证逻辑
├── services/
│   ├── PortService.ts              # 端点服务
│   ├── ConnectionService.ts        # 连接服务
│   └── ConnectionValidator.ts      # 连接验证器
└── store/
    └── connectionStore.ts           # 连接状态管理
```

## 3. 实现方案

### 3.1 端点组件实现

#### NodePort.tsx
```typescript
import React, { useCallback, useRef, useState } from 'react';
import { Port, PortType } from '@/types/port';
import { useConnectionStore } from '@/store/connectionStore';
import './NodePort.css';

interface NodePortProps {
  port: Port;
  nodePosition: { x: number; y: number };
  onConnectionStart?: (port: Port) => void;
  onConnectionEnd?: (port: Port) => void;
}

export const NodePort: React.FC<NodePortProps> = ({
  port,
  nodePosition,
  onConnectionStart,
  onConnectionEnd,
}) => {
  const portRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  
  const startConnection = useConnectionStore(state => state.startConnection);
  const endConnection = useConnectionStore(state => state.endConnection);
  const isValidTarget = useConnectionStore(state => state.isValidTarget);

  // 获取端点的绝对位置
  const getPortPosition = useCallback(() => {
    if (!portRef.current) return { x: 0, y: 0 };
    const rect = portRef.current.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }, []);

  // 处理拖拽开始（仅输出端点）
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (port.type !== 'output') return;
    
    e.preventDefault();
    e.stopPropagation();
    
    setIsConnecting(true);
    const position = getPortPosition();
    
    startConnection({
      sourcePort: port,
      sourcePosition: position,
    });
    
    onConnectionStart?.(port);
  }, [port, getPortPosition, startConnection, onConnectionStart]);

  // 处理拖拽结束（仅输入端点）
  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (port.type !== 'input') return;
    if (!isValidTarget(port)) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    endConnection(port);
    onConnectionEnd?.(port);
  }, [port, isValidTarget, endConnection, onConnectionEnd]);

  // 处理鼠标进入
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    
    // 如果正在连接，检查是否为有效目标
    const connectingState = useConnectionStore.getState().connectingState;
    if (connectingState && port.type === 'input') {
      // 高亮有效目标
      if (isValidTarget(port)) {
        setIsHovered(true);
      }
    }
  }, [port, isValidTarget]);

  // 端点样式类
  const portClassName = [
    'node-port',
    `node-port--${port.type}`,
    `node-port--${port.dataType}`,
    isHovered && 'node-port--hovered',
    isConnecting && 'node-port--connecting',
    isValidTarget(port) && 'node-port--valid-target',
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={portRef}
      className={portClassName}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
      data-port-id={port.id}
      data-node-id={port.nodeId}
      data-port-type={port.type}
      style={{
        '--port-color': port.color || getDataTypeColor(port.dataType),
      } as React.CSSProperties}
    >
      <div className="node-port__inner" />
      {isHovered && (
        <div className="node-port__tooltip">
          <div className="node-port__name">{port.label || port.name}</div>
          <div className="node-port__type">{port.dataType}</div>
          {port.description && (
            <div className="node-port__description">{port.description}</div>
          )}
        </div>
      )}
    </div>
  );
};

// 获取数据类型对应的颜色
function getDataTypeColor(dataType: DataType): string {
  const colors: Record<DataType, string> = {
    string: '#a8e6cf',
    number: '#ffd3b6',
    boolean: '#ffaaa5',
    object: '#ff8b94',
    array: '#b4a7d6',
    any: '#d7d7d7',
  };
  return colors[dataType] || colors.any;
}
```

### 3.2 连接线组件实现

#### Connection.tsx
```typescript
import React, { useMemo } from 'react';
import { Connection } from '@/types/connection';
import { useNodePosition } from '@/hooks/useNodePosition';
import { calculateConnectionPath } from './ConnectionPath';
import './Connection.css';

interface ConnectionProps {
  connection: Connection;
  selected?: boolean;
  animated?: boolean;
  onSelect?: (connection: Connection) => void;
  onDelete?: (connection: Connection) => void;
}

export const ConnectionComponent: React.FC<ConnectionProps> = ({
  connection,
  selected = false,
  animated = false,
  onSelect,
  onDelete,
}) => {
  // 获取源和目标节点位置
  const sourcePos = useNodePosition(connection.source.nodeId);
  const targetPos = useNodePosition(connection.target.nodeId);

  // 计算连接路径
  const pathData = useMemo(() => {
    if (!sourcePos || !targetPos) return '';
    
    return calculateConnectionPath({
      source: sourcePos,
      target: targetPos,
      curvature: connection.style?.curvature || 0.25,
    });
  }, [sourcePos, targetPos, connection.style]);

  // 处理选中
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(connection);
  }, [connection, onSelect]);

  // 处理删除（键盘快捷键）
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Delete' && selected) {
      onDelete?.(connection);
    }
  }, [connection, selected, onDelete]);

  const strokeColor = connection.style?.stroke || '#999';
  const strokeWidth = connection.style?.strokeWidth || 2;

  return (
    <g 
      className={`connection ${selected ? 'connection--selected' : ''}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={selected ? 0 : -1}
    >
      {/* 隐形的粗线条用于更容易选中 */}
      <path
        d={pathData}
        stroke="transparent"
        strokeWidth={20}
        fill="none"
        style={{ cursor: 'pointer' }}
      />
      
      {/* 实际的连接线 */}
      <path
        d={pathData}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeDasharray={connection.style?.strokeDasharray}
        fill="none"
        className={animated ? 'connection--animated' : ''}
        markerEnd="url(#arrowhead)"
      />
      
      {/* 选中时的高亮 */}
      {selected && (
        <path
          d={pathData}
          stroke={strokeColor}
          strokeWidth={strokeWidth + 2}
          strokeOpacity={0.3}
          fill="none"
        />
      )}
      
      {/* 删除按钮 */}
      {selected && (
        <foreignObject
          x={sourcePos.x + (targetPos.x - sourcePos.x) / 2 - 10}
          y={sourcePos.y + (targetPos.y - sourcePos.y) / 2 - 10}
          width={20}
          height={20}
        >
          <button
            className="connection__delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(connection);
            }}
          >
            ×
          </button>
        </foreignObject>
      )}
    </g>
  );
};
```

### 3.3 连接管理Store

#### connectionStore.ts
```typescript
import { create } from 'zustand';
import { Connection, Port } from '@/types';
import { ConnectionValidator } from '@/services/ConnectionValidator';

interface ConnectingState {
  sourcePort: Port;
  sourcePosition: { x: number; y: number };
  tempTarget?: { x: number; y: number };
}

interface ConnectionStore {
  connections: Connection[];
  selectedConnectionId: string | null;
  connectingState: ConnectingState | null;
  
  // Actions
  addConnection: (connection: Connection) => void;
  removeConnection: (connectionId: string) => void;
  updateConnection: (connectionId: string, updates: Partial<Connection>) => void;
  selectConnection: (connectionId: string | null) => void;
  
  // Connection creation
  startConnection: (state: ConnectingState) => void;
  updateTempTarget: (position: { x: number; y: number }) => void;
  endConnection: (targetPort: Port) => void;
  cancelConnection: () => void;
  
  // Validation
  isValidTarget: (targetPort: Port) => boolean;
  validateConnection: (source: Port, target: Port) => ValidationResult;
  
  // Queries
  getNodeConnections: (nodeId: string) => {
    inputs: Connection[];
    outputs: Connection[];
  };
  getPortConnections: (portId: string) => Connection[];
}

export const useConnectionStore = create<ConnectionStore>((set, get) => ({
  connections: [],
  selectedConnectionId: null,
  connectingState: null,
  
  addConnection: (connection) => {
    const validator = new ConnectionValidator();
    const validation = validator.validate(connection);
    
    if (validation.isValid) {
      set(state => ({
        connections: [...state.connections, {
          ...connection,
          validated: true,
        }],
      }));
    } else {
      console.error('Invalid connection:', validation.errors);
    }
  },
  
  removeConnection: (connectionId) => {
    set(state => ({
      connections: state.connections.filter(c => c.id !== connectionId),
      selectedConnectionId: state.selectedConnectionId === connectionId 
        ? null 
        : state.selectedConnectionId,
    }));
  },
  
  updateConnection: (connectionId, updates) => {
    set(state => ({
      connections: state.connections.map(c =>
        c.id === connectionId ? { ...c, ...updates } : c
      ),
    }));
  },
  
  selectConnection: (connectionId) => {
    set({ selectedConnectionId: connectionId });
  },
  
  startConnection: (state) => {
    set({ connectingState: state });
  },
  
  updateTempTarget: (position) => {
    set(state => ({
      connectingState: state.connectingState 
        ? { ...state.connectingState, tempTarget: position }
        : null,
    }));
  },
  
  endConnection: (targetPort) => {
    const state = get();
    if (!state.connectingState) return;
    
    const { sourcePort } = state.connectingState;
    
    // 验证连接
    const validation = get().validateConnection(sourcePort, targetPort);
    if (!validation.isValid) {
      console.error('Connection validation failed:', validation.errors);
      set({ connectingState: null });
      return;
    }
    
    // 创建连接
    const connection: Connection = {
      id: `connection_${Date.now()}`,
      source: {
        nodeId: sourcePort.nodeId,
        portId: sourcePort.id,
      },
      target: {
        nodeId: targetPort.nodeId,
        portId: targetPort.id,
      },
      validated: true,
    };
    
    get().addConnection(connection);
    set({ connectingState: null });
  },
  
  cancelConnection: () => {
    set({ connectingState: null });
  },
  
  isValidTarget: (targetPort) => {
    const state = get();
    if (!state.connectingState) return false;
    
    const validation = get().validateConnection(
      state.connectingState.sourcePort,
      targetPort
    );
    
    return validation.isValid;
  },
  
  validateConnection: (source, target) => {
    const validator = new ConnectionValidator();
    return validator.validatePorts(source, target);
  },
  
  getNodeConnections: (nodeId) => {
    const connections = get().connections;
    return {
      inputs: connections.filter(c => c.target.nodeId === nodeId),
      outputs: connections.filter(c => c.source.nodeId === nodeId),
    };
  },
  
  getPortConnections: (portId) => {
    const connections = get().connections;
    return connections.filter(
      c => c.source.portId === portId || c.target.portId === portId
    );
  },
}));
```

### 3.4 连接验证服务

#### ConnectionValidator.ts
```typescript
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class ConnectionValidator {
  // 验证端口连接
  validatePorts(source: Port, target: Port): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // 1. 检查端口类型
    if (source.type !== 'output' || target.type !== 'input') {
      errors.push('Invalid port types: must connect output to input');
    }
    
    // 2. 检查是否为同一节点
    if (source.nodeId === target.nodeId) {
      errors.push('Cannot connect a node to itself');
    }
    
    // 3. 检查数据类型兼容性
    if (!this.areTypesCompatible(source.dataType, target.dataType)) {
      errors.push(
        `Type mismatch: ${source.dataType} cannot connect to ${target.dataType}`
      );
    }
    
    // 4. 检查是否已存在连接
    if (this.connectionExists(source, target)) {
      errors.push('Connection already exists');
    }
    
    // 5. 检查多重连接限制
    if (!target.multiple && this.hasIncomingConnection(target)) {
      errors.push('Target port does not accept multiple connections');
    }
    
    // 6. 检查必需输入
    if (target.required && !this.hasIncomingConnection(target)) {
      warnings.push('This is a required input');
    }
    
    // 7. 检查循环依赖
    if (this.wouldCreateCycle(source.nodeId, target.nodeId)) {
      errors.push('Connection would create a cycle');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
  
  // 检查类型兼容性
  private areTypesCompatible(sourceType: DataType, targetType: DataType): boolean {
    // 'any' 类型兼容所有类型
    if (sourceType === 'any' || targetType === 'any') {
      return true;
    }
    
    // 相同类型兼容
    if (sourceType === targetType) {
      return true;
    }
    
    // 定义类型兼容性矩阵
    const compatibilityMatrix: Record<DataType, DataType[]> = {
      string: ['string'],
      number: ['number', 'string'], // number可以转换为string
      boolean: ['boolean', 'string'], // boolean可以转换为string
      object: ['object', 'any'],
      array: ['array', 'any'],
      any: ['string', 'number', 'boolean', 'object', 'array', 'any'],
    };
    
    return compatibilityMatrix[sourceType]?.includes(targetType) || false;
  }
  
  // 检查连接是否已存在
  private connectionExists(source: Port, target: Port): boolean {
    // 这里需要访问现有连接
    // 通过 connectionStore 检查
    const store = useConnectionStore.getState();
    return store.connections.some(
      c => c.source.portId === source.id && c.target.portId === target.id
    );
  }
  
  // 检查端口是否已有输入连接
  private hasIncomingConnection(port: Port): boolean {
    const store = useConnectionStore.getState();
    return store.connections.some(c => c.target.portId === port.id);
  }
  
  // 检查是否会创建循环
  private wouldCreateCycle(sourceNodeId: string, targetNodeId: string): boolean {
    // 使用DFS检测循环
    const store = useConnectionStore.getState();
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    const hasCycle = (nodeId: string): boolean => {
      visited.add(nodeId);
      recursionStack.add(nodeId);
      
      // 获取节点的所有输出连接
      const outgoingConnections = store.connections.filter(
        c => c.source.nodeId === nodeId
      );
      
      for (const conn of outgoingConnections) {
        const nextNodeId = conn.target.nodeId;
        
        // 如果要连接的目标节点可以到达源节点，则会创建循环
        if (nextNodeId === sourceNodeId) {
          return true;
        }
        
        if (!visited.has(nextNodeId)) {
          if (hasCycle(nextNodeId)) {
            return true;
          }
        } else if (recursionStack.has(nextNodeId)) {
          return true;
        }
      }
      
      recursionStack.delete(nodeId);
      return false;
    };
    
    return hasCycle(targetNodeId);
  }
}
```

### 3.5 拖拽连接交互

#### usePortConnection.ts
```typescript
import { useEffect, useCallback, useRef } from 'react';
import { useConnectionStore } from '@/store/connectionStore';

export function usePortConnection() {
  const isDragging = useRef(false);
  const startConnection = useConnectionStore(state => state.startConnection);
  const updateTempTarget = useConnectionStore(state => state.updateTempTarget);
  const cancelConnection = useConnectionStore(state => state.cancelConnection);
  
  // 处理鼠标移动（更新临时连接线）
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current) return;
    
    const canvasRect = document.querySelector('.canvas')?.getBoundingClientRect();
    if (!canvasRect) return;
    
    updateTempTarget({
      x: e.clientX - canvasRect.left,
      y: e.clientY - canvasRect.top,
    });
  }, [updateTempTarget]);
  
  // 处理鼠标释放（结束或取消连接）
  const handleMouseUp = useCallback((e: MouseEvent) => {
    if (!isDragging.current) return;
    
    isDragging.current = false;
    
    // 检查是否释放在有效的目标端口上
    const target = e.target as HTMLElement;
    const portElement = target.closest('[data-port-id]');
    
    if (!portElement) {
      // 没有释放在端口上，取消连接
      cancelConnection();
    }
    // 如果释放在端口上，由端口组件处理
  }, [cancelConnection]);
  
  // 全局事件监听
  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);
  
  // 开始拖拽
  const startDragging = useCallback(() => {
    isDragging.current = true;
  }, []);
  
  return {
    startDragging,
    isDragging: isDragging.current,
  };
}
```

## 4. 样式设计

### 4.1 端点样式

```css
/* NodePort.css */
.node-port {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--port-color, #999);
  border: 2px solid var(--janus-color-background);
  cursor: crosshair;
  transition: all 0.2s;
  z-index: 10;
}

/* 输入端点位于左侧 */
.node-port--input {
  left: -6px;
}

/* 输出端点位于右侧 */
.node-port--output {
  right: -6px;
}

/* 悬停效果 */
.node-port:hover,
.node-port--hovered {
  transform: scale(1.3);
  box-shadow: 0 0 8px var(--port-color);
}

/* 连接中状态 */
.node-port--connecting {
  animation: pulse 1s infinite;
}

/* 有效目标高亮 */
.node-port--valid-target {
  transform: scale(1.5);
  box-shadow: 0 0 12px var(--janus-color-success);
  animation: pulse-success 0.5s infinite;
}

/* 端点内圈 */
.node-port__inner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: white;
  opacity: 0.8;
}

/* 端点提示 */
.node-port__tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 10px;
  background: rgba(0, 0, 0, 0.9);
  border-radius: 4px;
  white-space: nowrap;
  font-size: 12px;
  color: white;
  pointer-events: none;
  margin-bottom: 4px;
  z-index: 1000;
}

/* 动画 */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

@keyframes pulse-success {
  0%, 100% { 
    transform: scale(1.5);
    box-shadow: 0 0 12px var(--janus-color-success);
  }
  50% { 
    transform: scale(1.3);
    box-shadow: 0 0 20px var(--janus-color-success);
  }
}
```

### 4.2 连接线样式

```css
/* Connection.css */
.connection {
  pointer-events: stroke;
  cursor: pointer;
}

.connection:hover {
  filter: brightness(1.2);
}

.connection--selected {
  filter: drop-shadow(0 0 8px rgba(100, 200, 255, 0.6));
}

.connection--animated {
  stroke-dasharray: 5 5;
  animation: dash 1s linear infinite;
}

@keyframes dash {
  to {
    stroke-dashoffset: -10;
  }
}

.connection__delete {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ff4444;
  color: white;
  border: none;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.connection__delete:hover {
  background: #ff6666;
  transform: scale(1.1);
}

/* 临时连接线（拖拽时） */
.connection--temp {
  stroke: #999;
  stroke-dasharray: 5 5;
  opacity: 0.6;
  pointer-events: none;
}
```

## 5. 使用示例

### 5.1 节点配置端点

```typescript
// 定义节点时配置端点
const httpRequestNode: NodeWithPorts = {
  id: 'http_request_1',
  type: 'HttpRequest',
  position: { x: 100, y: 100 },
  data: {
    label: 'HTTP Request',
    // ...其他数据
  },
  ports: {
    inputs: [
      {
        id: 'url_input',
        nodeId: 'http_request_1',
        type: 'input',
        dataType: 'string',
        name: 'url',
        label: 'URL',
        required: true,
      },
      {
        id: 'headers_input',
        nodeId: 'http_request_1',
        type: 'input',
        dataType: 'object',
        name: 'headers',
        label: 'Headers',
        required: false,
      },
    ],
    outputs: [
      {
        id: 'response_output',
        nodeId: 'http_request_1',
        type: 'output',
        dataType: 'object',
        name: 'response',
        label: 'Response',
      },
      {
        id: 'status_output',
        nodeId: 'http_request_1',
        type: 'output',
        dataType: 'number',
        name: 'status',
        label: 'Status Code',
      },
    ],
  },
};
```

### 5.2 渲染带端点的节点

```typescript
// NodeWithPorts.tsx
import React from 'react';
import { NodeWithPorts } from '@/types';
import { NodePort } from './NodePort';
import './Node.css';

export const NodeWithPortsComponent: React.FC<{ node: NodeWithPorts }> = ({ node }) => {
  return (
    <div className="node" style={{ left: node.position.x, top: node.position.y }}>
      <div className="node__header">
        {node.data.label}
      </div>
      
      <div className="node__ports">
        {/* 渲染输入端点 */}
        <div className="node__ports--input">
          {node.ports.inputs.map((port, index) => (
            <div key={port.id} className="node__port-row" style={{ top: index * 30 }}>
              <NodePort port={port} nodePosition={node.position} />
              <span className="node__port-label">{port.label}</span>
            </div>
          ))}
        </div>
        
        {/* 渲染输出端点 */}
        <div className="node__ports--output">
          {node.ports.outputs.map((port, index) => (
            <div key={port.id} className="node__port-row" style={{ top: index * 30 }}>
              <span className="node__port-label">{port.label}</span>
              <NodePort port={port} nodePosition={node.position} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```

## 6. 交互流程

### 6.1 创建连接流程
```mermaid
graph TD
    A[用户按下输出端点] --> B[开始连接状态]
    B --> C[显示临时连接线]
    C --> D[用户拖拽鼠标]
    D --> E[更新临时连接线终点]
    E --> F{鼠标悬停在端点上?}
    F -->|是| G[高亮端点]
    F -->|否| D
    G --> H{是有效目标?}
    H -->|是| I[显示可连接提示]
    H -->|否| J[显示不可连接提示]
    I --> K{用户释放鼠标?}
    J --> K
    K -->|在有效端点上| L[创建连接]
    K -->|在其他位置| M[取消连接]
    L --> N[验证连接]
    N -->|通过| O[保存连接]
    N -->|失败| P[显示错误]
```

### 6.2 删除连接流程
```mermaid
graph TD
    A[用户选中连接线] --> B[高亮显示连接]
    B --> C[显示删除按钮]
    C --> D{用户操作}
    D -->|点击删除按钮| E[删除连接]
    D -->|按Delete键| E
    D -->|点击其他位置| F[取消选中]
    E --> G[更新连接状态]
    G --> H[重新渲染]
```

## 7. 高级功能

### 7.1 连接动画
```typescript
// 数据流动画
export const DataFlowAnimation: React.FC<{ connection: Connection }> = ({ connection }) => {
  return (
    <circle r="4" fill="#00ff00">
      <animateMotion
        dur="2s"
        repeatCount="indefinite"
        path={connection.path}
      />
    </circle>
  );
};
```

### 7.2 智能路由
```typescript
// 自动避障路由算法
export function calculateSmartPath(
  source: Point,
  target: Point,
  obstacles: Rectangle[]
): string {
  // A*算法实现
  // 避开其他节点和连接线
  // 返回SVG路径字符串
}
```

### 7.3 批量连接
```typescript
// 快速连接多个节点
export function autoConnect(nodes: NodeWithPorts[]): Connection[] {
  const connections: Connection[] = [];
  
  // 基于数据类型自动匹配
  for (let i = 0; i < nodes.length - 1; i++) {
    const sourceNode = nodes[i];
    const targetNode = nodes[i + 1];
    
    // 查找兼容的端口
    const compatiblePorts = findCompatiblePorts(
      sourceNode.ports.outputs,
      targetNode.ports.inputs
    );
    
    // 创建连接
    compatiblePorts.forEach(({ source, target }) => {
      connections.push(createConnection(source, target));
    });
  }
  
  return connections;
}
```

## 8. 性能优化

### 8.1 虚拟化渲染
- 只渲染可视区域内的连接线
- 使用Canvas替代SVG渲染大量连接
- 实现连接线LOD（细节层次）

### 8.2 连接缓存
```typescript
// 缓存连接路径计算
const pathCache = new Map<string, string>();

function getCachedPath(key: string, calculator: () => string): string {
  if (!pathCache.has(key)) {
    pathCache.set(key, calculator());
  }
  return pathCache.get(key)!;
}
```

### 8.3 批量更新
```typescript
// 批量更新连接避免多次重渲染
export function batchUpdateConnections(updates: ConnectionUpdate[]) {
  requestAnimationFrame(() => {
    useConnectionStore.setState(state => ({
      connections: applyBatchUpdates(state.connections, updates),
    }));
  });
}
```

## 9. 测试要点

### 9.1 单元测试
- 端点组件渲染测试
- 连接验证逻辑测试
- 路径计算算法测试
- Store状态更新测试

### 9.2 集成测试
- 拖拽创建连接流程
- 连接删除流程
- 批量操作测试
- 性能压力测试

### 9.3 E2E测试
- 完整工作流创建
- 复杂连接场景
- 边界情况处理
- 浏览器兼容性

## 10. 注意事项

### 10.1 浏览器兼容性
- 使用Pointer Events API替代Mouse Events
- 确保触摸设备支持
- 处理不同DPI屏幕

### 10.2 可访问性
- 键盘导航支持
- 屏幕阅读器支持
- 高对比度模式

### 10.3 错误处理
- 连接验证失败提示
- 网络错误恢复
- 状态同步异常处理

## 11. 扩展规划

### 11.1 高级连接类型
- 条件连接（带条件表达式）
- 多路复用连接
- 广播连接（一对多）
- 聚合连接（多对一）

### 11.2 可视化增强
- 连接线标签
- 数据类型图标
- 连接强度可视化
- 实时数据流显示

### 11.3 交互增强
- 连接线编辑（添加中间点）
- 连接分组管理
- 快速连接模式
- 连接模板

## 12. 总结

通过实现完整的节点端点连接功能，Janus工作流设计器将具备：

1. **直观的连接操作**: 拖拽式创建连接，实时视觉反馈
2. **智能的验证机制**: 类型检查、循环检测、兼容性验证
3. **丰富的视觉效果**: 端点高亮、连接动画、状态指示
4. **高效的性能表现**: 优化渲染、缓存计算、批量更新
5. **良好的扩展性**: 模块化设计、插件架构、自定义连接类型

这套方案既满足了基础的连接需求，又为未来的功能扩展预留了空间，确保系统的可维护性和可扩展性。