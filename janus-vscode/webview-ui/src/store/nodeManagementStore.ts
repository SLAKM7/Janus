import { create } from 'zustand';
import { NodeType, CanvasNode, RightClickPosition } from '@/types/nodeTypes';

interface NodeManagementStore {
  // State
  nodeTypes: NodeType[];
  canvasNodes: CanvasNode[];
  rightClickPosition: RightClickPosition | null;
  sidebarView: 'main' | 'nodePicker';
  
  // Modals
  newNodeTypeModal: {
    isOpen: boolean;
  };
  implementPromptModal: {
    isOpen: boolean;
    nodeTypeId: string | null;
  };
  
  // Actions
  setNodeTypes: (nodeTypes: NodeType[]) => void;
  addNodeType: (nodeType: NodeType) => void;
  removeNodeType: (id: string) => void;
  
  addCanvasNode: (canvasNode: CanvasNode) => void;
  updateCanvasNode: (id: string, updates: Partial<CanvasNode>) => void;
  removeCanvasNode: (id: string) => void;
  
  setRightClickPosition: (position: RightClickPosition | null) => void;
  setSidebarView: (view: 'main' | 'nodePicker') => void;
  
  openNewNodeTypeModal: () => void;
  closeNewNodeTypeModal: () => void;
  
  openImplementPromptModal: (nodeTypeId: string) => void;
  closeImplementPromptModal: () => void;
  
  loadNodeTypes: () => Promise<NodeType[]>;
}

export const useNodeManagementStore = create<NodeManagementStore>((set, get) => ({
  // Initial state
  nodeTypes: [],
  canvasNodes: [],
  rightClickPosition: null,
  sidebarView: 'main',
  newNodeTypeModal: {
    isOpen: false,
  },
  implementPromptModal: {
    isOpen: false,
    nodeTypeId: null,
  },

  // Actions
  setNodeTypes: (nodeTypes) => set({ nodeTypes }),
  
  addNodeType: (nodeType) => {
    const { nodeTypes } = get();
    set({ nodeTypes: [...nodeTypes, nodeType] });
  },
  
  removeNodeType: (id) => {
    const { nodeTypes } = get();
    set({ nodeTypes: nodeTypes.filter(nt => nt.id !== id) });
  },
  
  setCanvasNodes: (canvasNodes: CanvasNode[]) => set({ canvasNodes }),
  
  addCanvasNode: (canvasNode) => {
    const { canvasNodes } = get();
    set({ canvasNodes: [...canvasNodes, canvasNode] });
  },
  
  updateCanvasNode: (id, updates) => {
    const { canvasNodes } = get();
    set({
      canvasNodes: canvasNodes.map(node =>
        node.instanceId === id ? { ...node, ...updates } : node
      )
    });
  },
  
  removeCanvasNode: (id) => {
    const { canvasNodes } = get();
    set({ canvasNodes: canvasNodes.filter(node => node.instanceId !== id) });
  },
  
  setRightClickPosition: (position) => set({ rightClickPosition: position }),
  setSidebarView: (view) => set({ sidebarView: view }),
  
  openNewNodeTypeModal: () => set({
    newNodeTypeModal: { isOpen: true }
  }),
  
  closeNewNodeTypeModal: () => set({
    newNodeTypeModal: { isOpen: false }
  }),
  
  openImplementPromptModal: (nodeTypeId) => set({
    implementPromptModal: { isOpen: true, nodeTypeId }
  }),
  
  closeImplementPromptModal: () => set({
    implementPromptModal: { isOpen: false, nodeTypeId: null }
  }),
  
  loadNodeTypes: async (): Promise<NodeType[]> => {
    // This will be implemented to load node types from definitions directory
    // For now, we'll start with an empty array
    set({ nodeTypes: [] });
    return [];
  },
}));