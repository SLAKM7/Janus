import React, { useState, useCallback } from 'react';
import type { WorkflowDirectory } from '@/types/workflow';
import { WorkflowCard } from './WorkflowCard';

interface WorkflowTreeProps {
  items: WorkflowDirectory[];
  selectedPath: string;
  onSelect: (path: string) => void;
  viewMode?: 'list' | 'grid';
}

export const WorkflowTree: React.FC<WorkflowTreeProps> = ({
  items,
  selectedPath,
  onSelect,
  viewMode = 'list',
}) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const toggleFolder = useCallback((path: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  }, []);

  const renderItem = (item: WorkflowDirectory, level: number = 0) => {
    const isExpanded = expandedFolders.has(item.path);
    const isSelected = selectedPath === item.path;

    if (item.type === 'folder') {
      return (
        <div key={item.path} className="tree-folder">
          <div
            className={`tree-folder-header ${isSelected ? 'selected' : ''}`}
            style={{ paddingLeft: `${level * 20}px` }}
            onClick={() => toggleFolder(item.path)}
          >
            <span className="folder-icon">
              {isExpanded ? '📂' : '📁'}
            </span>
            <span className="folder-name">{item.name}</span>
            {item.children && (
              <span className="folder-count">
                ({item.children.length})
              </span>
            )}
          </div>
          {isExpanded && item.children && (
            <div className="tree-folder-children">
              {item.children.map(child => renderItem(child, level + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <WorkflowCard
        key={item.path}
        item={item}
        isSelected={isSelected}
        level={level}
        onSelect={onSelect}
      />
    );
  };

  // For grid view, flatten all workflows
  if (viewMode === 'grid') {
    const allWorkflows: WorkflowDirectory[] = [];
    const collectWorkflows = (items: WorkflowDirectory[]) => {
      items.forEach(item => {
        if (item.type === 'workflow') {
          allWorkflows.push(item);
        } else if (item.children) {
          collectWorkflows(item.children);
        }
      });
    };
    collectWorkflows(items);

    return (
      <div className="workflow-grid">
        {allWorkflows.map(workflow => (
          <WorkflowCard
            key={workflow.path}
            item={workflow}
            isSelected={selectedPath === workflow.path}
            level={0}
            onSelect={onSelect}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="workflow-tree">
      {items.map(item => renderItem(item))}
    </div>
  );
};