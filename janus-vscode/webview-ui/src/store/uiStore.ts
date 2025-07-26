import { create } from 'zustand';

interface UIState {
  // Panel states
  isSettingsOpen: boolean;
  isCreateNodeOpen: boolean;
  isNodeSelectorOpen: boolean;
  isNodeDetailsOpen: boolean;
  
  // Theme state
  theme: string;
  
  // Context menu state
  contextMenu: {
    x: number;
    y: number;
    canvasX: number;
    canvasY: number;
    show: boolean;
    type: 'canvas' | 'node' | null;
    nodeId: string | null;
  };
  
  // Canvas state
  canvasScale: number;
  canvasPosition: { x: number; y: number };
  
  // Zoom and pan state
  zoom: number;
  pan: { x: number; y: number };
  
  // Selection state
  selectedNodeIds: string[];
  selectedNodeId: string | null;
  
  // Selected node for details panel
  selectedNode: any | null;
  
  // Actions
  openSettings: () => void;
  closeSettings: () => void;
  openCreateNode: () => void;
  closeCreateNode: () => void;
  openNodeSelector: () => void;
  closeNodeSelector: () => void;
  openNodeDetails: () => void;
  closeNodeDetails: () => void;
  setIsNodeDetailsOpen: (open: boolean) => void;
  
  setTheme: (theme: string) => void;
  
  showContextMenu: (x: number, y: number, canvasX: number, canvasY: number, type: 'canvas' | 'node', nodeId?: string) => void;
  hideContextMenu: () => void;
  
  setCanvasScale: (scale: number) => void;
  setCanvasPosition: (position: { x: number; y: number }) => void;
  
  // Zoom and pan actions
  setZoom: (zoom: number) => void;
  setPan: (pan: { x: number; y: number }) => void;
  
  setSelectedNodeIds: (ids: string[]) => void;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedNode: (node: any | null) => void;
  
  // Clipboard
  copiedNodes: any[];
  setCopiedNodes: (nodes: any[]) => void;
  
  // Mouse tracking
  mousePosition: { x: number; y: number };
  setMousePosition: (position: { x: number; y: number }) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  // Initial state
  isSettingsOpen: false,
  isCreateNodeOpen: false,
  isNodeSelectorOpen: false,
  isNodeDetailsOpen: false,
  
  theme: 'nebula',
  
  contextMenu: {
    x: 0,
    y: 0,
    canvasX: 0,
    canvasY: 0,
    show: false,
    type: null,
    nodeId: null,
  },
  
  canvasScale: 1,
  canvasPosition: { x: 0, y: 0 },
  
  zoom: 1,
  pan: { x: 0, y: 0 },
  
  selectedNodeIds: [],
  selectedNodeId: null,
  selectedNode: null,
  
  copiedNodes: [],
  mousePosition: { x: 200, y: 200 },
  
  // Actions
  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),
  
  openCreateNode: () => set({ isCreateNodeOpen: true }),
  closeCreateNode: () => set({ isCreateNodeOpen: false }),
  
  openNodeSelector: () => set({ isNodeSelectorOpen: true }),
  closeNodeSelector: () => set({ isNodeSelectorOpen: false }),
  
  openNodeDetails: () => set({ isNodeDetailsOpen: true }),
  closeNodeDetails: () => set({ isNodeDetailsOpen: false }),
  setIsNodeDetailsOpen: (open) => set({ isNodeDetailsOpen: open }),
  
  setTheme: (theme) => set({ theme }),
  
  showContextMenu: (x, y, canvasX, canvasY, type, nodeId) => 
    set({
      contextMenu: {
        x,
        y,
        canvasX,
        canvasY,
        show: true,
        type,
        nodeId: nodeId || null,
      },
    }),
  
  hideContextMenu: () => set({
    contextMenu: {
      x: 0,
      y: 0,
      canvasX: 0,
      canvasY: 0,
      show: false,
      type: null,
      nodeId: null,
    },
  }),
  
  setCanvasScale: (scale) => set({ canvasScale: scale }),
  setCanvasPosition: (position) => set({ canvasPosition: position }),
  
  setZoom: (zoom) => set({ zoom }),
  setPan: (pan) => set({ pan }),
  
  setSelectedNodeIds: (ids) => set({ selectedNodeIds: ids }),
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  setSelectedNode: (node) => set({ selectedNode: node }),
  
  setCopiedNodes: (nodes) => set({ copiedNodes: nodes }),
  setMousePosition: (position) => set({ mousePosition: position }),
}));