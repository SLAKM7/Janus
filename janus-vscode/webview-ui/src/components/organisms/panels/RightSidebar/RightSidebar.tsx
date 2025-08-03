import React from 'react';
import { useNodeManagementStore } from '@/store/nodeManagementStore';
import { Button } from '@/components/atoms/Button/Button';
import { NodePicker } from '@/components/organisms/panels/NodePicker/NodePicker';
import './RightSidebar.css';

export const RightSidebar: React.FC = () => {
  const { 
    sidebarView, 
    setSidebarView, 
    openNewNodeTypeModal 
  } = useNodeManagementStore();

  const handleAddNodeType = () => {
    openNewNodeTypeModal();
  };

  const handleAddNode = () => {
    setSidebarView('nodePicker');
  };

  const handleBackToMain = () => {
    setSidebarView('main');
  };

  return (
    <div className="right-sidebar">
      {sidebarView === 'main' ? (
        <div className="sidebar-main">
          <div className="sidebar-header">
            <h3>节点管理</h3>
          </div>
          <div className="sidebar-content">
            <Button 
              variant="primary" 
              onClick={handleAddNodeType}
              className="sidebar-button"
            >
              + 新增节点类型
            </Button>
            <Button 
              variant="secondary" 
              onClick={handleAddNode}
              className="sidebar-button"
            >
              + 添加节点
            </Button>
          </div>
        </div>
      ) : (
        <div className="sidebar-node-picker">
          <div className="sidebar-header">
            <Button 
              variant="ghost" 
              onClick={handleBackToMain}
              className="back-button"
            >
              ← 返回
            </Button>
            <h3>选择节点</h3>
          </div>
          <NodePicker />
        </div>
      )}
    </div>
  );
};