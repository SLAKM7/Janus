import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { vscode } from '@/lib/vscode';
import type { WorkflowDirectory, WorkflowMetadata } from '@/types/workflow';
import { WorkflowSearch } from './WorkflowSearch';
import { WorkflowTree } from './WorkflowTree';
import { WorkflowCard } from './WorkflowCard';
import './WorkflowBrowser.css';

interface WorkflowBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectWorkflow: (path: string) => void;
  onOpenNodeBrowser: () => void;
  hasWorkflow?: boolean; // Whether there's a workflow loaded in the canvas
}

export const WorkflowBrowser: React.FC<WorkflowBrowserProps> = ({
  isOpen,
  onClose,
  onSelectWorkflow,
  onOpenNodeBrowser,
  hasWorkflow = false,
}) => {
  const [workflowDirectory, setWorkflowDirectory] = useState<string>('');
  const [workflows, setWorkflows] = useState<WorkflowDirectory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // 初始化时请求工作流目录
  useEffect(() => {
    if (isOpen) {
      vscode.postMessage({ command: 'getWorkflowDirectory' });
      loadWorkflows();
    }
  }, [isOpen]);

  // 监听VSCode消息
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message = event.data;
      switch (message.command) {
        case 'workflowDirectoryLoaded':
          setWorkflowDirectory(message.data.directory);
          setWorkflows(message.data.workflows);
          setLoading(false);
          break;
        case 'workflowDirectoryNotSet':
          setError('请先设置工作流目录');
          setLoading(false);
          break;
        case 'workflowDirectorySelected':
          setWorkflowDirectory(message.data);
          loadWorkflows();
          break;
        case 'workflowsLoaded':
          setWorkflows(message.data);
          setLoading(false);
          break;
        case 'error':
          setError(message.data);
          setLoading(false);
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const loadWorkflows = useCallback(() => {
    setLoading(true);
    setError('');
    vscode.postMessage({ command: 'loadWorkflows' });
  }, []);

  const handleSelectDirectory = useCallback(() => {
    vscode.postMessage({ command: 'selectWorkflowDirectory' });
  }, []);

  const handleCreateWorkflow = useCallback(() => {
    vscode.postMessage({ command: 'createNewWorkflow' });
    onClose(); // Close browser after initiating creation
  }, [onClose]);

  const handleSelectWorkflow = useCallback((path: string) => {
    setSelectedPath(path);
    onSelectWorkflow(path);
    onClose();
  }, [onSelectWorkflow, onClose]);

  // 过滤工作流
  const filteredWorkflows = useMemo(() => {
    if (!searchQuery) return workflows;
    
    const query = searchQuery.toLowerCase();
    const filterRecursive = (items: WorkflowDirectory[]): WorkflowDirectory[] => {
      return items.reduce((acc, item) => {
        const nameMatch = item.name.toLowerCase().includes(query);
        const pathMatch = item.path.toLowerCase().includes(query);
        const descMatch = item.metadata?.description?.toLowerCase().includes(query);
        const tagMatch = item.metadata?.tags?.some(tag => 
          tag.toLowerCase().includes(query)
        );

        if (nameMatch || pathMatch || descMatch || tagMatch) {
          acc.push(item);
        } else if (item.children) {
          const filteredChildren = filterRecursive(item.children);
          if (filteredChildren.length > 0) {
            acc.push({ ...item, children: filteredChildren });
          }
        }
        return acc;
      }, [] as WorkflowDirectory[]);
    };

    return filterRecursive(workflows);
  }, [workflows, searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="workflow-browser-page" onContextMenu={(e) => e.preventDefault()}>
      <div className="workflow-browser">
        <div className="workflow-browser-header">
          {hasWorkflow && (
            <button className="back-button" onClick={onClose} title="返回画布">
              ←
            </button>
          )}
          <h2>工作流浏览器</h2>
          <div className="header-actions">
            <button 
              className="btn btn-secondary"
              onClick={onOpenNodeBrowser}
              title="节点浏览器"
            >
              📦 节点浏览器
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleCreateWorkflow}
            >
              + 新建工作流
            </button>
          </div>
        </div>

        {!workflowDirectory ? (
          <div className="workflow-browser-empty">
            <div className="empty-icon">📂</div>
            <h3>欢迎使用 Janus 工作流设计器</h3>
            <p>请先选择一个工作流目录来存储和管理您的工作流</p>
            <button 
              className="btn btn-primary"
              onClick={handleSelectDirectory}
            >
              选择工作流目录
            </button>
          </div>
        ) : (
          <>
            <div className="workflow-browser-toolbar">
              <WorkflowSearch 
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="搜索工作流（名称、路径、描述、标签）"
              />
              <div className="view-mode-toggle">
                <button 
                  className={`btn btn-ghost ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="列表视图"
                >
                  ☰
                </button>
                <button 
                  className={`btn btn-ghost ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="网格视图"
                >
                  ⊞
                </button>
              </div>
              <button 
                className="btn btn-ghost"
                onClick={handleSelectDirectory}
                title="更改工作流目录"
              >
                📁 更改目录
              </button>
            </div>

            <div className="workflow-browser-content">
              {loading ? (
                <div className="loading">加载中...</div>
              ) : error ? (
                <div className="error">{error}</div>
              ) : filteredWorkflows.length === 0 ? (
                <div className="empty">
                  {searchQuery ? '没有找到匹配的工作流' : '目录中没有工作流'}
                </div>
              ) : (
                <WorkflowTree 
                  items={filteredWorkflows}
                  selectedPath={selectedPath}
                  onSelect={handleSelectWorkflow}
                  viewMode={viewMode}
                />
              )}
            </div>

            <div className="workflow-browser-footer">
              <span className="directory-path">{workflowDirectory}</span>
              <span className="workflow-count">
                {workflows.length} 个工作流
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};