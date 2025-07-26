import { create } from 'zustand';
import { vscode } from '@/lib/vscode';
import type { WorkflowState, Node, Edge, Workflow, WorkflowSettings, NodeDefinition } from '@/types';

interface WorkflowStore extends WorkflowState {
  // State
  currentWorkflow: Workflow | null;
  settings: WorkflowSettings;
  nodeDefinitions: NodeDefinition[];
  
  // Actions
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (node: Node) => void;
  updateNode: (updates: Partial<Node>) => void;
  deleteNode: (id: string) => void;
  deleteNodes: (ids: string[]) => void;
  addEdge: (edge: Edge) => void;
  deleteEdge: (id: string) => void;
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
    
    updateNode: (updates) => {
      const nodes = get().nodes.map((node: Node) => 
        node.id === updates.id ? { ...node, ...updates } : node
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
    
    deleteNode: (id) => {
      const nodes = get().nodes.filter((node: Node) => node.id !== id);
      const edges = get().edges.filter((edge: Edge) => 
        edge.source !== id && edge.target !== id
      );
      set({ nodes, edges });
      immediateSave();
    },
    
    deleteNodes: (ids) => {
      const nodes = get().nodes.filter((node: Node) => !ids.includes(node.id));
      const edges = get().edges.filter((edge: Edge) => 
        !ids.includes(edge.source) && !ids.includes(edge.target)
      );
      set({ nodes, edges });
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
      set({ 
        currentWorkflow: workflow,
        nodes: workflow.nodes || [], 
        edges: workflow.edges || [] 
      });
    },
    
    setSettings: (settings) => set({ settings }),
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
        lastModified: new Date().toISOString()
      };
      
      vscode.postMessage({
        command: 'saveWorkflow',
        data: workflow
      });
      
      lastSaveTime = Date.now();
    },
  };
});