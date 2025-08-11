import React, { useEffect, useRef, useState } from 'react';
import { vscode } from '@/lib/vscode';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { ConfirmationProvider } from '@/hooks/useConfirmationDialog';
import { ThemeProvider } from '@/contexts/ThemeContext';
import type { WorkflowSettings, Node } from '@/types';
import { Canvas } from '@/components/Canvas/Canvas';
import { ContextMenu } from '@/components/Canvas/ContextMenu';
import ThemeLoader from '@/components/ThemeLoader';
import { WorkflowBrowser } from '@/components/WorkflowBrowser/WorkflowBrowser';
import { NodeBrowser } from '@/components/NodeBrowser/NodeBrowser';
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
  const [isWorkflowBrowserOpen, setIsWorkflowBrowserOpen] = useState(false);
  const [isNodeBrowserOpen, setIsNodeBrowserOpen] = useState(false);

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
        case 'openWorkflowBrowser':
          setIsWorkflowBrowserOpen(true);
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
    <ThemeProvider>
      <ConfirmationProvider>
        <div className="workflow-designer" data-theme={theme} ref={containerRef}>
          <ThemeLoader theme={theme} />
      {/* Modal panels */}
      <LazySettingsPanel 
        isOpen={isSettingsOpen}
        onClose={() => useUIStore.getState().closeSettings()}
        onSave={(settings: WorkflowSettings) => {
          console.log('SettingsPanel onSave called with:', settings);
          
          // Update local state
          setSettings(settings);
          
          // Ensure theme is synced with UI store
          if (settings.theme && settings.theme !== theme) {
            console.log('Syncing theme from settings:', settings.theme);
            setTheme(settings.theme);
          }
          
          // Notify VSCode extension to save settings
          console.log('Sending updateSettings message to VSCode extension');
          vscode.postMessage({
            command: 'updateSettings',
            data: settings
          });
        }}
        initialSettings={currentWorkflow?.settings || {
          nodeDirectory: '',
          executablePath: '',
          templatePaths: {},
          historyMaxSize: 50,
          autoSave: true,
          theme: theme
        }}
        currentTheme={theme}
        onThemeChange={(newTheme: string) => {
          console.log('Theme change requested:', newTheme);
          console.log('Current theme before change:', theme);
          
          // Update the theme immediately in the UI store
          setTheme(newTheme);
          
          // Also update the current workflow settings to include the new theme
          const currentSettings = currentWorkflow?.settings || {};
          const updatedSettings = { ...currentSettings, theme: newTheme };
          setSettings(updatedSettings);
          
          // Notify VSCode extension to save theme setting
          console.log('Sending updateTheme message to VSCode extension');
          vscode.postMessage({
            command: 'updateTheme',
            data: newTheme
          });
          
          console.log('Theme change completed:', newTheme);
        }}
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
          updateNode(updatedNode.id, updatedNode);
        }}
      />
      <LazyNodeSelectorPanel
        isOpen={isNodeSelectorOpen}
        onClose={() => useUIStore.getState().closeNodeSelector()}
        nodeDefinitions={nodeDefinitions}
      />

      {/* Main workspace */}
      <div className="workspace-container">
        <Canvas className="workflow-canvas" />

        {/* UI Controls Layer */}
        <div className="ui-controls-layer">
          {/* Settings button in top right */}
          <div className="settings-fab-top-right">
            <button 
              className="btn btn-ghost"
              onClick={() => setIsWorkflowBrowserOpen(true)}
              title="打开工作流"
              style={{ marginRight: '8px' }}
            >
              📂
            </button>
            <button 
              className="btn btn-ghost"
              onClick={() => {
                // 重新从文件加载设置
                vscode.postMessage({ command: 'getSettings' });
                // 打开设置面板
                useUIStore.getState().openSettings();
              }}
              title="设置 (Settings)"
            >
              ⚙️
            </button>
          </div>
        </div>

        {/* Context Menu */}
        <ContextMenu />
      </div>

      {/* Workflow Browser */}
      <WorkflowBrowser
        isOpen={isWorkflowBrowserOpen}
        onClose={() => setIsWorkflowBrowserOpen(false)}
        onSelectWorkflow={(path) => {
          vscode.postMessage({
            command: 'openWorkflow',
            data: path
          });
        }}
        onOpenNodeBrowser={() => {
          setIsWorkflowBrowserOpen(false);
          setIsNodeBrowserOpen(true);
        }}
        hasWorkflow={currentWorkflow && currentWorkflow.nodes && currentWorkflow.nodes.length > 0}
      />

      {/* Node Browser */}
      <NodeBrowser
        isOpen={isNodeBrowserOpen}
        onClose={() => setIsNodeBrowserOpen(false)}
      />
      </div>
      </ConfirmationProvider>
    </ThemeProvider>
  );
};

export default App;