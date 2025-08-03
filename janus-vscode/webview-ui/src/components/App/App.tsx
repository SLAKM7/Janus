import React, { useEffect, useRef } from 'react';
import { vscode } from '@/lib/vscode';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import type { WorkflowSettings, Node } from '@/types';
import { LayeredCanvas } from '@/components/Canvas/LayeredCanvas';
import { ContextMenu } from '@/features/canvas/components/ContextMenu';
import ThemeLoader from '@/components/ThemeLoader';
import { 
  LazySettingsPanel, 
  LazyCreateNodePanel, 
  LazyNodeSelectorPanel, 
  LazyNodeDetailsPanel,
  LazyCanvasControls,
  LazyMinimap,
  LoadingPlaceholder
} from '@/components/LazyComponents';

import '@/styles/semantic.css';
import '@/styles/global.css';
import '@/styles/utilities.css';
import './App.css';

const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = React.useState({ width: 800, height: 600 });

  // Global state
  const currentWorkflow = useWorkflowStore((state) => state.currentWorkflow);
  const loadWorkflow = useWorkflowStore((state) => state.loadWorkflow);
  const setSettings = useWorkflowStore((state) => state.setSettings);
  const setTheme = useUIStore((state) => state.setTheme);
  const theme = useUIStore((state) => state.theme);
  const nodeDefinitions = useWorkflowStore((state) => state.nodeDefinitions);
  const setNodeDefinitions = useWorkflowStore((state) => state.setNodeDefinitions);

  // UI state
  const isSettingsOpen = useUIStore((state) => state.isSettingsOpen);
  const isCreateNodeOpen = useUIStore((state) => state.isCreateNodeOpen);
  const isNodeSelectorOpen = useUIStore((state) => state.isNodeSelectorOpen);
  const isNodeDetailsOpen = useUIStore((state) => state.isNodeDetailsOpen);
  const selectedNode = useUIStore((state) => state.selectedNode);

  // Handle container resize
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerSize({ width, height });
      }
    });

    resizeObserver.observe(container);

    // Initial setup
    const rect = container.getBoundingClientRect();
    setContainerSize({ width: rect.width, height: rect.height });

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Handle VS Code messages
  useEffect(() => {
    const handleMessage = (message: any) => {
      switch (message.command) {
        case 'loadWorkflow':
          loadWorkflow(message.data);
          break;
        case 'setSettings':
          setSettings(message.data);
          if (message.data.theme) {
            setTheme(message.data.theme);
          }
          break;
        case 'loadNodeDefinitions':
          setNodeDefinitions(message.data);
          break;
        case 'showError':
          alert(message.data);
          break;
        case 'templateGenerationComplete':
          console.log('Template generation completed:', message.data);
          break;
        case 'templateGenerationError':
          console.error('Template generation failed:', message.data);
          alert(`模板生成失败: ${message.data}`);
          break;
      }
    };

    const removeListener = vscode.addMessageListener(handleMessage);
    
    vscode.postMessage({ command: 'ready' });
    vscode.postMessage({ command: 'getSettings' });

    return removeListener;
  }, [loadWorkflow, setSettings, setTheme, setNodeDefinitions]);

  if (!currentWorkflow) {
    return <div className="loading">正在加载工作流设计器...</div>;
  }

  return (
    <div className="workflow-designer" data-theme={theme} ref={containerRef}>
      <ThemeLoader theme={theme} />
      {/* Modal panels */}
      <LazySettingsPanel 
        isOpen={isSettingsOpen}
        onClose={() => useUIStore.getState().closeSettings()}
        onSave={(settings: WorkflowSettings) => {
          setSettings(settings);
          // Theme is handled separately through onThemeChange callback
        }}
        initialSettings={currentWorkflow?.settings || {
          nodeDirectory: '',
          executablePath: '',
          templatePaths: {},
          historyMaxSize: 50,
          autoSave: true,
          generateStrategy: 'create'
        }}
        currentTheme={theme}
        onThemeChange={(newTheme: string) => setTheme(newTheme)}
      />
      <LazyCreateNodePanel
        isOpen={isCreateNodeOpen}
        onClose={() => useUIStore.getState().closeCreateNode()}
      />
      <LazyNodeDetailsPanel
        isOpen={isNodeDetailsOpen}
        onClose={() => useUIStore.getState().closeNodeDetails()}
        node={selectedNode}
        nodeDefinition={selectedNode ? nodeDefinitions.find((def: any) => def.name === selectedNode.type) || null : null}
        onSave={(updatedNode: Node) => {
          // 更新节点数据
          const updateNode = useWorkflowStore.getState().updateNode;
          updateNode(updatedNode);
        }}
      />
      <LazyNodeSelectorPanel
        isOpen={isNodeSelectorOpen}
        onClose={() => useUIStore.getState().closeNodeSelector()}
        nodeDefinitions={nodeDefinitions}
      />

      {/* Main workspace */}
      <div className="workspace-container">
        <LayeredCanvas containerSize={containerSize} />

        {/* UI Controls Layer */}
        <div className="ui-controls-layer">
          {/* Settings button in top right */}
          <div className="settings-fab-top-right">
            <button 
              className="btn btn-ghost"
              onClick={() => useUIStore.getState().openSettings()}
              title="设置 (Settings)"
            >
              ⚙️
            </button>
          </div>

          {/* Minimap in bottom left */}
          <div className="bottom-left-controls">
            <LazyMinimap containerSize={containerSize} />
          </div>

          {/* Canvas Controls in bottom right */}
          <div className="bottom-right-controls">
            <LazyCanvasControls containerSize={containerSize} />
          </div>
        </div>

        {/* Context Menu */}
        <ContextMenu />
      </div>
    </div>
  );
};

export default App;