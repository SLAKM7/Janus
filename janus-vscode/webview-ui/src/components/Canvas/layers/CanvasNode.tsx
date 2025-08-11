import React, { memo, useMemo } from 'react';
import type { Node } from '@/types';
import type { ConnectionPort } from '../types';
import { NodeIcon } from '@/components/atoms/Icon/Icon';
import { IconUtils } from '@/constants/icons';
import './CanvasNode.css';

interface CanvasNodeProps {
  node: Node;
  isSelected: boolean;
  onNodeClick: (nodeId: string, e: React.MouseEvent) => void;
  onNodeDoubleClick: (nodeId: string, e: React.MouseEvent) => void;
  onNodeDragStart: (nodeId: string, e: React.MouseEvent) => void;
  onNodeDragMove: (e: React.MouseEvent) => void;
  onNodeDragEnd: () => void;
  onPortClick: (port: ConnectionPort, e: React.MouseEvent) => void;
  onNodeContextMenu?: (nodeId: string, e: React.MouseEvent) => void;
}

export const CanvasNode: React.FC<CanvasNodeProps> = memo(({
  node,
  isSelected,
  onNodeClick,
  onNodeDoubleClick,
  onNodeDragStart,
  onNodeDragMove,
  onNodeDragEnd,
  onPortClick,
  onNodeContextMenu,
}) => {
  const nodeColor = useMemo(() => {
    const typeColors: Record<string, string> = {
      trigger: '#00b894',
      action: '#0984e3',
      condition: '#fdcb6e',
      transform: '#6c5ce7',
      output: '#e17055',
      http: '#00cec9',
      database: '#fab1a0',
      ai: '#a29bfe',
      // 实际节点类型映射
      SendMail: '#0984e3',
      HttpRequest: '#00cec9',
      End: '#e17055',
      Print: '#fdcb6e',
      Start: '#00b894',
    };
    const type = node.type.toLowerCase();
    return typeColors[node.type] || typeColors[type] || '#636e72';
  }, [node.type]);

  // 使用新的图标系统获取节点图标
  const nodeIcon = useMemo(() => {
    return IconUtils.getNodeIcon(node.type);
  }, [node.type]);

  const inputPorts = node.data?.inputs || [];
  const outputPorts = node.data?.outputs || [];

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onNodeDragStart(node.id, e);
  };

  // 计算节点高度
  const calculateNodeHeight = () => {
    let height = 80; // 基础高度（header + description）
    if (inputPorts.length > 0 || node.data?.canAddInputs) {
      height += 40 + inputPorts.length * 20; // 输入参数区域
      if (node.data?.canAddInputs) {
        height += 30; // 添加按钮高度
      }
    }
    if (outputPorts.length > 0 || node.data?.canAddOutputs) {
      height += 40 + outputPorts.length * 20; // 输出参数区域
      if (node.data?.canAddOutputs) {
        height += 30; // 添加按钮高度
      }
    }
    return Math.max(height, 100); // 最小高度100
  };

  return (
    <div
      className={`canvas-node ${isSelected ? 'selected' : ''} ${node.data?.status || ''}`}
      style={{
        position: 'absolute',
        left: node.position.x,
        top: node.position.y,
        width: 220,
        height: calculateNodeHeight(),
        borderColor: isSelected ? 'var(--janus-color-primary)' : nodeColor,
        backgroundColor: 'var(--janus-color-surface)',
        borderWidth: isSelected ? 2 : 1,
        borderStyle: 'solid',
        borderRadius: 8,
        boxShadow: isSelected 
          ? `0 0 0 4px ${nodeColor}20, 0 4px 12px rgba(0, 0, 0, 0.1)`
          : '0 2px 8px rgba(0, 0, 0, 0.1)',
        cursor: 'move',
        transition: 'box-shadow 0.2s, border-color 0.2s',
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
      }}
      onClick={(e) => onNodeClick(node.id, e)}
      onDoubleClick={(e) => onNodeDoubleClick(node.id, e)}
      onMouseDown={handleMouseDown}
      onContextMenu={(e) => onNodeContextMenu?.(node.id, e)}
    >
      <div className="node-header" style={{
        display: 'flex',
        alignItems: 'center',
        padding: '8px 12px',
        borderBottom: '1px solid var(--janus-color-border)',
        backgroundColor: `${nodeColor}10`,
        borderTopLeftRadius: 7,
        borderTopRightRadius: 7,
      }}>
        <NodeIcon type={node.type} size={20} />
        <span style={{
          flex: 1,
          fontSize: 14,
          fontWeight: 500,
          color: 'var(--janus-color-text)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {node.data?.label || node.type}
        </span>
        {node.data?.status === 'running' && (
          <div className="node-status-indicator" style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: '#00b894',
            animation: 'pulse 1.5s infinite',
          }} />
        )}
      </div>

      <div className="node-content" style={{
        padding: '8px 12px',
        fontSize: 12,
        color: 'var(--janus-color-text-secondary)',
      }}>
        {node.data?.description || 'No description'}
      </div>

      {/* 输入参数列表 */}
      {(inputPorts.length > 0 || node.data?.canAddInputs) && (
        <div className="node-params-section" style={{
          padding: '8px 12px',
          borderTop: '1px solid var(--janus-color-border)',
        }}>
          <div style={{
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--janus-color-text-secondary)',
            marginBottom: 6,
            opacity: 0.7,
          }}>
            输入参数
          </div>
          {inputPorts.length > 0 ? (
            <div className="node-params-list">
              {inputPorts.map((port: any, index: number) => (
              <div
                key={`input-${index}`}
                className="node-param-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: 4,
                  fontSize: 12,
                  color: 'var(--janus-color-text)',
                }}
              >
                <div
                  className="node-port input"
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: 'var(--janus-color-surface)',
                    border: '2px solid var(--janus-color-primary)',
                    marginRight: 8,
                    flexShrink: 0,
                    cursor: 'crosshair',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const baseY = 80; // header + description 的基础高度
                    const inputSectionY = baseY + 30; // 输入参数区域起始位置
                    onPortClick({
                      nodeId: node.id,
                      portId: `input-${index}`,
                      type: 'input',
                      position: {
                        x: node.position.x - 5,
                        y: node.position.y + inputSectionY + index * 20,
                      },
                    }, e);
                  }}
                />
                <span style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {port.label || port.name || `输入 ${index + 1}`}
                </span>
                {port.type && (
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: 10,
                    color: 'var(--janus-color-text-secondary)',
                    opacity: 0.6,
                  }}>
                    {port.type}
                  </span>
                )}
              </div>
            ))}
            </div>
          ) : null}
          {node.data?.canAddInputs && (
            <button
              className="node-add-param-btn"
              style={{
                marginTop: 8,
                padding: '4px 8px',
                fontSize: 11,
                backgroundColor: 'rgba(0, 122, 204, 0.1)',
                border: '1px dashed var(--janus-color-primary)',
                borderRadius: 4,
                color: 'var(--janus-color-primary)',
                cursor: 'pointer',
                width: '100%',
                textAlign: 'center',
                transition: 'all 0.2s',
              }}
              onClick={(e) => {
                e.stopPropagation();
                // 触发添加输入参数的操作
                console.log('Add input parameter');
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.backgroundColor = 'rgba(0, 122, 204, 0.2)';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.backgroundColor = 'rgba(0, 122, 204, 0.1)';
              }}
            >
              + 添加输入参数
            </button>
          )}
        </div>
      )}

      {/* 输出参数列表 */}
      {(outputPorts.length > 0 || node.data?.canAddOutputs) && (
        <div className="node-params-section" style={{
          padding: '8px 12px',
          borderTop: '1px solid var(--janus-color-border)',
        }}>
          <div style={{
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--janus-color-text-secondary)',
            marginBottom: 6,
            opacity: 0.7,
          }}>
            输出参数
          </div>
          {outputPorts.length > 0 ? (
            <div className="node-params-list">
              {outputPorts.map((port: any, index: number) => (
              <div
                key={`output-${index}`}
                className="node-param-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: 4,
                  fontSize: 12,
                  color: 'var(--janus-color-text)',
                }}
              >
                <div
                  className="node-port output"
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: 'var(--janus-color-surface)',
                    border: '2px solid var(--janus-color-success)',
                    marginRight: 8,
                    flexShrink: 0,
                    cursor: 'crosshair',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const baseY = 80; // header + description 的基础高度
                    const inputSectionHeight = inputPorts.length > 0 ? 40 + inputPorts.length * 20 : 0;
                    const outputSectionY = baseY + inputSectionHeight + 30; // 输出参数区域起始位置
                    onPortClick({
                      nodeId: node.id,
                      portId: `output-${index}`,
                      type: 'output',
                      position: {
                        x: node.position.x + 225,
                        y: node.position.y + outputSectionY + index * 20,
                      },
                    }, e);
                  }}
                />
                <span style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {port.label || port.name || `输出 ${index + 1}`}
                </span>
                {port.type && (
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: 10,
                    color: 'var(--janus-color-text-secondary)',
                    opacity: 0.6,
                  }}>
                    {port.type}
                  </span>
                )}
              </div>
            ))}
            </div>
          ) : null}
          {node.data?.canAddOutputs && (
            <button
              className="node-add-param-btn"
              style={{
                marginTop: 8,
                padding: '4px 8px',
                fontSize: 11,
                backgroundColor: 'rgba(0, 184, 148, 0.1)',
                border: '1px dashed var(--janus-color-success)',
                borderRadius: 4,
                color: 'var(--janus-color-success)',
                cursor: 'pointer',
                width: '100%',
                textAlign: 'center',
                transition: 'all 0.2s',
              }}
              onClick={(e) => {
                e.stopPropagation();
                // 触发添加输出参数的操作
                console.log('Add output parameter');
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.backgroundColor = 'rgba(0, 184, 148, 0.2)';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.backgroundColor = 'rgba(0, 184, 148, 0.1)';
              }}
            >
              + 添加输出参数
            </button>
          )}
        </div>
      )}

      {node.data?.badge && (
        <div className="node-badge" style={{
          position: 'absolute',
          top: -10,
          right: -10,
          backgroundColor: 'var(--janus-color-error)',
          color: 'white',
          borderRadius: '50%',
          width: 24,
          height: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 12,
          fontWeight: 'bold',
        }}>
          {node.data.badge}
        </div>
      )}
    </div>
  );
});