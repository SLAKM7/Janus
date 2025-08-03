import React from 'react';
import { useUIStore } from '@/store/uiStore';
import { useWorkflowStore } from '@/store/workflowStore';
import { useContextMenu } from '../hooks/useContextMenu';

export const ContextMenu: React.FC = () => {
  const contextMenu = useUIStore((state) => state.contextMenu);
  const hideContextMenu = useUIStore((state) => state.hideContextMenu);
  
  const selectedNodeIds = useUIStore((state) => state.selectedNodeIds);
  const copiedNodes = useUIStore((state) => state.copiedNodes);
  
  const nodes = useWorkflowStore((state) => state.nodes);
  const addNode = useWorkflowStore((state) => state.addNode);
  const deleteNodes = useWorkflowStore((state) => state.deleteNodes);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const setCopiedNodes = useUIStore((state) => state.setCopiedNodes);
  const setSelectedNodeIds = useUIStore((state) => state.setSelectedNodeIds);
  const setSelectedNodeId = useUIStore((state) => state.setSelectedNodeId);
  const mousePosition = useUIStore((state) => state.mousePosition);

  const handleAddNodeFromContext = () => {
    hideContextMenu();
    // This would open the node selector panel
    useUIStore.getState().openNodeSelector();
  };

  const handleCreateNodeFromContext = () => {
    hideContextMenu();
    // This would open the create node panel
    useUIStore.getState().openCreateNode();
  };

  const handleCopyNode = () => {
    if (selectedNodeIds.length > 0) {
      const nodesToCopy = nodes.filter(n => selectedNodeIds.includes(n.id));
      setCopiedNodes(nodesToCopy);
    } else if (contextMenu.nodeId) {
      const node = nodes.find(n => n.id === contextMenu.nodeId);
      if (node) {
        setCopiedNodes([node]);
      }
    }
    hideContextMenu();
  };

  const handlePasteNode = () => {
    if (copiedNodes.length === 0) return;

    const nodeWidth = 200;
    const nodeHeight = 80;
    
    const pastePosition = { x: mousePosition.x || 200, y: mousePosition.y || 200 };
    
    // Ensure boundaries (新坐标系统：工作区 500-4500 x 500-3500)
    const minX = 500;
    const maxX = 4500 - nodeWidth;
    const minY = 500;
    const maxY = 3500 - nodeHeight;
    
    const originalMinX = Math.min(...copiedNodes.map(n => n.position.x));
    const originalMinY = Math.min(...copiedNodes.map(n => n.position.y));
    
    const offsetX = pastePosition.x - originalMinX;
    const offsetY = pastePosition.y - originalMinY;
    
    const newNodes = copiedNodes.map((node, index) => ({
      ...node,
      id: 'node-' + Date.now() + '-' + index,
      position: {
        x: Math.round(Math.max(minX, Math.min(maxX, node.position.x + offsetX))),
        y: Math.round(Math.max(minY, Math.min(maxY, node.position.y + offsetY)))
      },
      parameters: {
        ...node.parameters,
        name: `${node.parameters.name || node.type}`
      }
    }));
    
    // Add nodes to workflow
    newNodes.forEach(node => addNode(node));
    
    // Select new nodes
    const newNodeIds = newNodes.map(n => n.id);
    setSelectedNodeIds(newNodeIds);
    setSelectedNodeId(newNodeIds[0]);
    
    hideContextMenu();
  };

  const handleDeleteNode = () => {
    if (selectedNodeIds.length > 0) {
      deleteNodes(selectedNodeIds);
      setSelectedNodeIds([]);
      setSelectedNodeId(null);
    } else if (contextMenu.nodeId) {
      deleteNode(contextMenu.nodeId);
      setSelectedNodeId(null);
    }
    hideContextMenu();
  };

  const handleEditNode = () => {
    if (contextMenu.nodeId) {
      const node = nodes.find(n => n.id === contextMenu.nodeId);
      if (node) {
        useUIStore.getState().setSelectedNode(node);
        useUIStore.getState().openNodeDetails();
      }
    }
    hideContextMenu();
  };

  if (!contextMenu.show) return null;

  return (
    <div 
      className="context-menu"
      style={{
        position: 'fixed',
        left: contextMenu.x,
        top: contextMenu.y,
        background: 'var(--janus-color-background-panel)',
        border: '1px solid var(--janus-color-border-default)',
        borderRadius: 'var(--janus-radius-m)',
        padding: 'var(--janus-space-s)',
        boxShadow: 'var(--janus-shadow-panel)',
        zIndex: 10000,
        minWidth: '140px',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {contextMenu.type === 'canvas' && (
        <>
          <div 
            className="context-menu-item"
            onClick={handleAddNodeFromContext}
          >
            添加节点
          </div>
          <div 
            className="context-menu-item"
            onClick={handleCreateNodeFromContext}
          >
            创建节点类型
          </div>
          {copiedNodes.length > 0 && (
            <div 
              className="context-menu-item"
              onClick={handlePasteNode}
            >
              {copiedNodes.length > 1 ? `粘贴 ${copiedNodes.length} 个节点` : '粘贴节点'}
            </div>
          )}
        </>
      )}
      
      {contextMenu.type === 'node' && (
        <>
          {selectedNodeIds.length <= 1 && (
            <div 
              className="context-menu-item"
              onClick={handleEditNode}
            >
              编辑节点
            </div>
          )}
          <div 
            className="context-menu-item"
            onClick={handleCopyNode}
          >
            {selectedNodeIds.length > 1 ? `复制 ${selectedNodeIds.length} 个节点` : '复制节点'}
          </div>
          <hr style={{ 
            margin: 'var(--janus-space-s) 0', 
            border: 'none', 
            borderTop: '1px solid var(--janus-color-border-default)' 
          }} />
          <div 
            className="context-menu-item"
            onClick={handleCreateNodeFromContext}
          >
            创建节点类型
          </div>
          <div 
            className="context-menu-item"
            onClick={handleDeleteNode}
            style={{ color: 'var(--janus-color-functional-danger)' }}
          >
            {selectedNodeIds.length > 1 ? `删除 ${selectedNodeIds.length} 个节点` : '删除节点'}
          </div>
        </>
      )}
    </div>
  );
};