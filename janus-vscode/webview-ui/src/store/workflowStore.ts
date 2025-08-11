import { create } from 'zustand';
import { vscode } from '@/lib/vscode';
import type { WorkflowState, Node, Edge, Connection, Workflow, WorkflowSettings, NodeDefinition } from '@/types';

interface WorkflowStore extends WorkflowState {
  // State
  currentWorkflow: Workflow | null;
  settings: WorkflowSettings;
  nodeDefinitions: NodeDefinition[];
  connections: Connection[];
  
  // Actions
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  setConnections: (connections: Connection[]) => void;
  addNode: (node: Node) => void;
  updateNode: (id: string, updates: Partial<Node>) => void;
  removeNode: (id: string) => void;
  deleteNode: (id: string) => void;
  deleteNodes: (ids: string[]) => void;
  addEdge: (edge: Edge) => void;
  deleteEdge: (id: string) => void;
  addConnection: (connection: Connection) => void;
  removeConnection: (id: string) => void;
  loadWorkflow: (workflow: Workflow) => void;
  setSettings: (settings: WorkflowSettings) => void;
  setNodeDefinitions: (definitions: NodeDefinition[]) => void;
  setSelectedNode: (node: Node) => void;
  setWorkflowState: (state: WorkflowState) => void;
  saveWorkflow: () => void;
}

export const useWorkflowStore = create<WorkflowStore>((set, get) => {
  let debounceTimeout: NodeJS.Timeout | null = null;
  let lastSaveTime = 0;
  const DEBOUNCE_DELAY = 1000; // 1 second debounce

  const debouncedSave = () => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    
    debounceTimeout = setTimeout(() => {
      get().saveWorkflow();
    }, DEBOUNCE_DELAY);
  };

  const immediateSave = () => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    get().saveWorkflow();
  };

  return {
    // Initial state
    nodes: [],
    edges: [],
    connections: [],
    currentWorkflow: null,
    settings: {},
    nodeDefinitions: [],
    
    // Actions
    setNodes: (nodes) => {
      set({ nodes });
      debouncedSave();
    },
    
    setEdges: (edges) => {
      set({ edges });
      debouncedSave();
    },
    
    addNode: (node) => {
      const nodes = [...get().nodes, node];
      set({ nodes });
      debouncedSave();
    },
    
    setConnections: (connections) => {
      set({ connections });
      debouncedSave();
    },
    
    updateNode: (id, updates) => {
      const nodes = get().nodes.map((node: Node) => 
        node.id === id ? { ...node, ...updates } : node
      );
      set({ nodes });
      
      // For position changes, use debounced save
      if ('position' in updates) {
        debouncedSave();
      } else {
        // For other attribute changes, save immediately
        immediateSave();
      }
    },
    
    removeNode: (id) => {
      const nodes = get().nodes.filter((node: Node) => node.id !== id);
      const edges = get().edges.filter((edge: Edge) => 
        edge.source !== id && edge.target !== id
      );
      const connections = get().connections.filter((conn: Connection) => 
        conn.source !== id && conn.target !== id
      );
      set({ nodes, edges, connections });
      immediateSave();
    },
    
    deleteNode: (id) => {
      const nodes = get().nodes.filter((node: Node) => node.id !== id);
      const edges = get().edges.filter((edge: Edge) => 
        edge.source !== id && edge.target !== id
      );
      const connections = get().connections.filter((conn: Connection) => 
        conn.source !== id && conn.target !== id
      );
      set({ nodes, edges, connections });
      immediateSave();
    },
    
    deleteNodes: (ids) => {
      const nodes = get().nodes.filter((node: Node) => !ids.includes(node.id));
      const edges = get().edges.filter((edge: Edge) => 
        !ids.includes(edge.source) && !ids.includes(edge.target)
      );
      const connections = get().connections.filter((conn: Connection) => 
        !ids.includes(conn.source) && !ids.includes(conn.target)
      );
      set({ nodes, edges, connections });
      immediateSave();
    },
    
    addConnection: (connection) => {
      const connections = [...get().connections, connection];
      set({ connections });
      immediateSave();
    },
    
    removeConnection: (id) => {
      const connections = get().connections.filter((conn: Connection) => conn.id !== id);
      set({ connections });
      immediateSave();
    },
    
    addEdge: (edge) => {
      const edges = [...get().edges, edge];
      set({ edges });
      immediateSave();
    },
    
    deleteEdge: (id) => {
      const edges = get().edges.filter((edge: Edge) => edge.id !== id);
      set({ edges });
      immediateSave();
    },
    
    loadWorkflow: (workflow) => {
      // 调整节点位置，确保它们在新的工作区坐标系统内
      const adjustedNodes = (workflow.nodes || []).map(node => {
        // 检查节点是否在新的坐标系统范围内（工作区：500到4500，500到3500）
        const isInWorkspace = node.position.x >= 500 && node.position.x <= 4500 && 
                             node.position.y >= 500 && node.position.y <= 3500;
        
        if (!isInWorkspace) {
          // 如果节点在旧坐标系统中，将其移动到工作区内
          console.log(`🔧 Adjusting node ${node.id} position from (${node.position.x}, ${node.position.y}) to new workspace`);
          
          // 将旧坐标系统的节点移动到新坐标系统
          // 旧节点大致在 300-1640 x 380-600 范围内
          // 移动到工作区中心附近：(2500, 2000)
          const newX = 2500 + ((node.position.x - 1000) * 0.8); // 保持相对位置，缩放到合适范围
          const newY = 2000 + ((node.position.y - 400) * 0.8);
          
          return {
            ...node,
            position: {
              x: Math.max(600, Math.min(4400, newX)), // 确保在工作区内，留边距
              y: Math.max(600, Math.min(3400, newY))
            }
          };
        }
        
        return node;
      });
      
      set({ 
        currentWorkflow: workflow,
        nodes: adjustedNodes, 
        edges: workflow.edges || [],
        connections: workflow.connections || [] // 加载连接
      });
      
      console.log('Workflow loaded with connections:', workflow.connections?.length || 0);
    },
    
    setSettings: (settings) => {
      console.log('WorkflowStore setSettings called with:', settings);
      const state = get();
      const updatedWorkflow = state.currentWorkflow ? {
        ...state.currentWorkflow,
        settings
      } : null;
      
      console.log('Updated workflow:', updatedWorkflow);
      
      set({ 
        settings,
        currentWorkflow: updatedWorkflow
      });
      
      console.log('WorkflowStore settings updated successfully');
    },
    setNodeDefinitions: (definitions) => set({ nodeDefinitions: definitions }),
    setSelectedNode: (node) => {
      // This is for compatibility with Canvas.tsx, actual selection is handled by UIStore
      // We could optionally sync this with UIStore if needed
    },
    
    setWorkflowState: (state) => set(state),
    
    saveWorkflow: () => {
      const state = get();
      if (!state.currentWorkflow) return;
      
      const workflow = {
        ...state.currentWorkflow,
        nodes: state.nodes,
        edges: state.edges,
        connections: state.connections, // 添加连接到保存的数据中
        lastModified: new Date().toISOString()
      };
      
      vscode.postMessage({
        command: 'saveWorkflow',
        data: workflow
      });
      
      lastSaveTime = Date.now();
      console.log('Workflow saved with connections:', state.connections.length);
    },
  };
});