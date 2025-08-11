import { create } from 'zustand';
import { Connection, Port, ValidationResult } from '@/types/port';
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
  clearSelection: () => void;
  
  // Connection creation
  startConnection: (state: ConnectingState) => void;
  updateTempTarget: (position: { x: number; y: number }) => void;
  endConnection: (targetPort: Port) => void;
  cancelConnection: () => void;
  
  // Validation
  isValidConnectionTarget: (targetPort: Port) => boolean;
  validateConnection: (source: Port, target: Port) => ValidationResult;
  
  // Queries
  getNodeConnections: (nodeId: string) => {
    inputs: Connection[];
    outputs: Connection[];
  };
  getPortConnections: (portId: string) => Connection[];
  hasConnection: (sourcePortId: string, targetPortId: string) => boolean;
  
  // Batch operations
  removeNodeConnections: (nodeId: string) => void;
  removeMultipleConnections: (connectionIds: string[]) => void;
}

const validator = new ConnectionValidator();

export const useConnectionStore = create<ConnectionStore>((set, get) => ({
  connections: [],
  selectedConnectionId: null,
  connectingState: null,
  
  addConnection: (connection) => {
    const validation = validator.validate(connection, get().connections);
    
    if (validation.isValid) {
      set(state => ({
        connections: [...state.connections, {
          ...connection,
          validated: true,
        }],
      }));
      console.log('Connection added:', connection);
      
      // 同步到 workflowStore
      try {
        const workflowStore = require('@/store/workflowStore').useWorkflowStore.getState();
        workflowStore.addConnection({
          id: connection.id,
          source: connection.source.nodeId,
          target: connection.target.nodeId,
          sourceHandle: connection.source.portId,
          targetHandle: connection.target.portId,
          sourcePort: connection.source.portId,
          targetPort: connection.target.portId,
        });
      } catch (error) {
        console.error('Failed to sync connection to workflowStore:', error);
      }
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
  
  clearSelection: () => {
    set({ selectedConnectionId: null });
  },
  
  startConnection: (state) => {
    console.log('Starting connection from port:', state.sourcePort);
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
    console.log('Connection created:', connection);
  },
  
  cancelConnection: () => {
    console.log('Connection cancelled');
    set({ connectingState: null });
  },
  
  isValidConnectionTarget: (targetPort) => {
    const state = get();
    if (!state.connectingState) return false;
    
    const validation = get().validateConnection(
      state.connectingState.sourcePort,
      targetPort
    );
    
    return validation.isValid;
  },
  
  validateConnection: (source, target) => {
    return validator.validatePorts(source, target, get().connections);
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
  
  hasConnection: (sourcePortId, targetPortId) => {
    const connections = get().connections;
    return connections.some(
      c => c.source.portId === sourcePortId && c.target.portId === targetPortId
    );
  },
  
  removeNodeConnections: (nodeId) => {
    set(state => ({
      connections: state.connections.filter(
        c => c.source.nodeId !== nodeId && c.target.nodeId !== nodeId
      ),
    }));
  },
  
  removeMultipleConnections: (connectionIds) => {
    set(state => ({
      connections: state.connections.filter(c => !connectionIds.includes(c.id)),
      selectedConnectionId: connectionIds.includes(state.selectedConnectionId || '') 
        ? null 
        : state.selectedConnectionId,
    }));
  },
}));