import React, { useCallback } from 'react';
import type { WorkflowDirectory } from '@/types/workflow';
import { vscode } from '@/lib/vscode';

interface WorkflowCardProps {
  item: WorkflowDirectory;
  isSelected: boolean;
  level: number;
  onSelect: (path: string) => void;
}

export const WorkflowCard: React.FC<WorkflowCardProps> = ({
  item,
  isSelected,
  level,
  onSelect,
}) => {
  const handleOpen = useCallback(() => {
    onSelect(item.path);
  }, [item.path, onSelect]);

  const handleConfig = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    // Send message to VSCode to edit the workflow's YAML file
    vscode.postMessage({ 
      command: 'editWorkflowMetadata', 
      data: item.path 
    });
  }, [item.path]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  return (
    <div
      className={`workflow-card ${isSelected ? 'selected' : ''}`}
      style={{ marginLeft: `${level * 20}px` }}
    >
      <div className="workflow-card-icon">
        {item.metadata?.thumbnail ? (
          <img src={item.metadata.thumbnail} alt={item.name} />
        ) : (
          <span>📋</span>
        )}
      </div>
      
      <div className="workflow-card-content">
        <div className="workflow-card-header">
          <h3 className="workflow-card-title">{item.name}</h3>
          {item.metadata?.version && (
            <span className="workflow-card-version">
              v{item.metadata.version}
            </span>
          )}
        </div>
        
        {item.metadata?.description && (
          <p className="workflow-card-description">
            {item.metadata.description}
          </p>
        )}
        
        <div className="workflow-card-meta">
          {item.metadata?.author && (
            <span className="meta-item">
              <span className="meta-icon">👤</span>
              {item.metadata.author}
            </span>
          )}
          
          {item.metadata?.updatedAt && (
            <span className="meta-item">
              <span className="meta-icon">📅</span>
              {formatDate(item.metadata.updatedAt)}
            </span>
          )}
          
          {item.metadata?.tags && item.metadata.tags.length > 0 && (
            <div className="workflow-card-tags">
              {item.metadata.tags.map(tag => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="workflow-card-actions">
        <button 
          className="btn btn-primary btn-sm"
          onClick={handleOpen}
          title="打开工作流"
        >
          打开
        </button>
        <button 
          className="btn btn-ghost btn-sm"
          onClick={handleConfig}
          title="配置工作流"
        >
          ⚙️
        </button>
      </div>
    </div>
  );
};