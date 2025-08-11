import { create } from 'zustand';

interface UIState {
  // Panel states
  isSettingsOpen: boolean;
  isCreateNodeOpen: boolean;
  isNodeSelectorOpen: boolean;
  isNodeDetailsOpen: boolean;
  
  // Theme state
  theme: string;
  
  // Recent nodes tracking
  recentNodeTypes: string[];
  nodeUsageStats: Map<string, number>;
  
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
  
  // Dragging state
  isDragging: boolean;
  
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
  setIsDragging: (isDragging: boolean) => void;
  
  // Clipboard
  copiedNodes: any[];
  setCopiedNodes: (nodes: any[]) => void;
  
  // Mouse tracking
  mousePosition: { x: number; y: number };
  setMousePosition: (position: { x: number; y: number }) => void;
  
  // Connection state
  connectionState: {
    isCreatingConnection: boolean;
    sourceNodeId: string | null;
    hoveredNodeId: string | null;
    validTarget: boolean;
  };
  setConnectionState: (state: Partial<UIState['connectionState']>) => void;
  resetConnectionState: () => void;
  
  // Recent nodes actions
  addRecentNodeType: (nodeType: string) => void;
  clearRecentNodeTypes: () => void;
  incrementNodeUsage: (nodeType: string) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  // Initial state
  isSettingsOpen: false,
  isCreateNodeOpen: false,
  isNodeSelectorOpen: false,
  isNodeDetailsOpen: false,
  
  theme: 'nebula',
  
  // Recent nodes initial state
  recentNodeTypes: [],
  nodeUsageStats: new Map(),
  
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
  isDragging: false,
  
  copiedNodes: [],
  mousePosition: { x: 200, y: 200 },
  
  connectionState: {
    isCreatingConnection: false,
    sourceNodeId: null,
    hoveredNodeId: null,
    validTarget: false,
  },
  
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
  setIsDragging: (isDragging: boolean) => set({ isDragging }),
  
  setCopiedNodes: (nodes) => set({ copiedNodes: nodes }),
  setMousePosition: (position) => set({ mousePosition: position }),
  
  // Connection state actions
  setConnectionState: (newState) => set((state) => ({
    connectionState: { ...state.connectionState, ...newState }
  })),
  resetConnectionState: () => set({
    connectionState: {
      isCreatingConnection: false,
      sourceNodeId: null,
      hoveredNodeId: null,
      validTarget: false,
    }
  }),
  
  // Recent nodes actions
  addRecentNodeType: (nodeType) => set((state) => {
    const recent = [...state.recentNodeTypes];
    // Remove if already exists
    const index = recent.indexOf(nodeType);
    if (index > -1) {
      recent.splice(index, 1);
    }
    // Add to beginning
    recent.unshift(nodeType);
    // Keep only last 10
    return { recentNodeTypes: recent.slice(0, 10) };
  }),
  
  clearRecentNodeTypes: () => set({ recentNodeTypes: [] }),
  
  incrementNodeUsage: (nodeType) => set((state) => {
    const stats = new Map(state.nodeUsageStats);
    const current = stats.get(nodeType) || 0;
    stats.set(nodeType, current + 1);
    return { nodeUsageStats: stats };
  }),
}));