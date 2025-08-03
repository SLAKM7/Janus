import React, { useState, useEffect } from 'react';
import type { WorkflowSettings } from '@/types';
import { vscode } from '@/lib/vscode';
import '@/components/organisms/panels/CreateNodePanel/CreateNodePanel.css';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: WorkflowSettings) => void;
  initialSettings: WorkflowSettings;
  currentTheme: string;
  onThemeChange: (theme: string) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSettings,
  currentTheme,
  onThemeChange,
}) => {
  const [settings, setSettings] = useState<WorkflowSettings>(initialSettings);
  const [templatePaths, setTemplatePaths] = useState<{[key: string]: {path: string, fileExtension: string, outputPath: string, fileNamingRule?: string}}>(
    initialSettings.templatePaths || {}
  );
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [templateError, setTemplateError] = useState('');

  useEffect(() => {
    setSettings(initialSettings);
    setTemplatePaths(initialSettings.templatePaths || {});
  }, [initialSettings, isOpen]);

  useEffect(() => {
    console.log('Current templatePaths:', templatePaths);
  }, [templatePaths]);

  if (!isOpen) {
    return null;
  }

  const handleSave = async () => {
    // 确保自动保存始终为true
    const finalSettings = { ...settings, templatePaths, autoSave: true };
    
    // 检测模板文件是否存在
    try {
      vscode.postMessage({
        command: 'checkTemplateFiles',
        data: finalSettings
      });
    } catch (error) {
      console.error('Error checking template files:', error);
    }
    
    onSave(finalSettings);
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev: WorkflowSettings) => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : (type === 'number' ? parseInt(value) || 0 : value)
    }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSettings((prev: WorkflowSettings) => ({ 
      ...prev, 
      [name]: value
    }));
  };

  const handleTemplatePathChange = (templateName: string, field: 'path' | 'fileExtension' | 'outputPath' | 'fileNamingRule', value: string) => {
    setTemplatePaths(prev => ({
      ...prev,
      [templateName]: {
        ...prev[templateName],
        [field]: value
      }
    }));
  };

  const addTemplate = () => {
    console.log('addTemplate function called');
    setTemplateError('');
    setNewTemplateName('');
    setShowTemplateDialog(true);
  };

  const handleTemplateSubmit = () => {
    console.log('handleTemplateSubmit called with name:', newTemplateName);
    
    if (!newTemplateName || !newTemplateName.trim()) {
      setTemplateError('请输入模板名称');
      return;
    }
    
    const trimmedName = newTemplateName.trim();
    
    if (templatePaths[trimmedName]) {
      setTemplateError('模板名称已存在，请使用不同的名称');
      return;
    }
    
    const newTemplate = {
      path: '',
      fileExtension: '.go',
      outputPath: '',
      fileNamingRule: '{{node_name}}'
    };
    console.log('Adding template:', trimmedName, newTemplate);
    
    setTemplatePaths(prev => {
      const updated = {
        ...prev,
        [trimmedName]: newTemplate
      };
      console.log('Updated templatePaths state:', updated);
      return updated;
    });
    
    setShowTemplateDialog(false);
    setNewTemplateName('');
    setTemplateError('');
    console.log('Template added successfully');
  };

  const handleTemplateCancel = () => {
    setShowTemplateDialog(false);
    setNewTemplateName('');
    setTemplateError('');
  };

  const removeTemplate = (templateName: string) => {
    setTemplatePaths(prev => {
      const newPaths = { ...prev };
      delete newPaths[templateName];
      return newPaths;
    });
  };

  return (
    <div className="panel-overlay">
      <div 
        className="panel" 
        onClick={e => e.stopPropagation()} 
        onContextMenu={e => e.preventDefault()}
        style={{ maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' }}
      >
        <h2>设置</h2>
        
        <div className="form-group">
          <label htmlFor="themeSelector">UI 主题</label>
          <select
            id="themeSelector"
            name="themeSelector"
            value={currentTheme}
            onChange={(e) => onThemeChange(e.target.value)}
          >
            <option value="nebula">Nebula (Dark)</option>
            <option value="daylight">Daylight (Light)</option>
            <option value="cyberpunk">Cyberpunk</option>
            <option value="glassmorphism">Glassmorphism</option>
            <option value="liquid-glass">Liquid Glass</option>
          </select>
        </div>

        <h3>路径设置</h3>
        
        <div className="form-group">
          <label htmlFor="nodeDirectory">节点定义目录</label>
          <input
            type="text"
            id="nodeDirectory"
            name="nodeDirectory"
            value={settings.nodeDirectory || ''}
            onChange={handleInputChange}
            placeholder="例如: ./nodes/definitions"
          />
          <small style={{ color: 'var(--janus-color-text-secondary)', fontSize: 'var(--janus-font-size-s)' }}>
            存放节点JSON定义文件的目录
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="executablePath">Janus引擎可执行文件</label>
          <input
            type="text"
            id="executablePath"
            name="executablePath"
            value={settings.executablePath || ''}
            onChange={handleInputChange}
            placeholder="例如: /path/to/janus-engine"
          />
        </div>

        <h3>模板设置</h3>

        <div className="form-group">
          <label htmlFor="generateStrategy">文件生成策略</label>
          <select
            id="generateStrategy"
            name="generateStrategy"
            value={settings.generateStrategy || 'create'}
            onChange={handleSelectChange}
          >
            <option value="create">仅创建 (文件存在时跳过)</option>
            <option value="overwrite">覆盖 (总是覆盖现有文件)</option>
          </select>
          <small style={{ color: 'var(--janus-color-text-secondary)', fontSize: 'var(--janus-font-size-s)' }}>
            选择当目标文件已存在时的处理策略
          </small>
        </div>
        
        <div className="template-list">
          {Object.entries(templatePaths).map(([templateName, config]) => (
            <div key={templateName} className="template-item" style={{ 
              border: '1px solid var(--janus-color-border-default)', 
              padding: 'var(--janus-space-m)', 
              marginBottom: 'var(--janus-space-s)',
              borderRadius: 'var(--janus-radius-m)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--janus-space-s)' }}>
                <h4 style={{ margin: 0 }}>{templateName}</h4>
                <button 
                  type="button" 
                  onClick={() => removeTemplate(templateName)}
                  style={{ background: 'var(--janus-color-functional-danger)', border: 'none', padding: '4px 8px', borderRadius: '4px', color: 'white', cursor: 'pointer' }}
                >
                  删除
                </button>
              </div>
              <div className="form-group">
                <label>模板文件路径</label>
                <input
                  type="text"
                  value={config.path}
                  onChange={(e) => handleTemplatePathChange(templateName, 'path', e.target.value)}
                  placeholder={`例如: ./templates/${templateName}.tpl`}
                />
              </div>
              <div className="form-group">
                <label>输出文件扩展名</label>
                <input
                  type="text"
                  value={config.fileExtension}
                  onChange={(e) => handleTemplatePathChange(templateName, 'fileExtension', e.target.value)}
                  placeholder="例如: .go, .js, .py"
                />
              </div>
              <div className="form-group">
                <label>输出目录</label>
                <input
                  type="text"
                  value={config.outputPath}
                  onChange={(e) => handleTemplatePathChange(templateName, 'outputPath', e.target.value)}
                  placeholder="例如: ./internal/nodes, ./src/nodes"
                />
              </div>
              <div className="form-group">
                <label>文件命名规则</label>
                <input
                  type="text"
                  value={config.fileNamingRule || '{{node_name}}'}
                  onChange={(e) => handleTemplatePathChange(templateName, 'fileNamingRule', e.target.value)}
                  placeholder="例如: {{node_name}}, {{node_name}}_impl"
                />
                <small style={{ color: 'var(--janus-color-text-secondary)', fontSize: 'var(--janus-font-size-s)' }}>
                  支持的变量: {'{{node_name}}'}, {'{{node_type}}'}。例如: {'{{node_name}}'}_impl.go
                </small>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 'var(--janus-space-l)' }}>
          <button 
            type="button" 
            onClick={addTemplate}
            style={{ 
              background: 'var(--janus-color-accent-primary)', 
              border: 'none', 
              padding: 'var(--janus-space-s) var(--janus-space-l)', 
              borderRadius: 'var(--janus-radius-m)', 
              color: 'white', 
              cursor: 'pointer',
              fontSize: 'var(--janus-font-size-m)',
              fontWeight: 'var(--janus-font-weight-medium)',
              transition: 'all 0.2s ease',
              display: 'inline-block',
              minWidth: '120px'
            }}
          >
            添加模板
          </button>
        </div>

        {/* Template Dialog */}
        {showTemplateDialog && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: 'var(--janus-color-background-panel)',
              border: '1px solid var(--janus-color-border-default)',
              borderRadius: 'var(--janus-radius-l)',
              padding: 'var(--janus-space-xl)',
              minWidth: '400px',
              maxWidth: '500px'
            }}>
              <h3 style={{ marginTop: 0, marginBottom: 'var(--janus-space-l)', color: 'var(--janus-color-text-primary)' }}>
                添加新模板
              </h3>
              
              <div className="form-group" style={{ marginBottom: 'var(--janus-space-l)' }}>
                <label htmlFor="templateName" style={{ color: 'var(--janus-color-text-primary)' }}>
                  模板名称
                </label>
                <input
                  type="text"
                  id="templateName"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="例如: node, node_impl"
                  style={{
                    width: '100%',
                    padding: 'var(--janus-space-s) var(--janus-space-m)',
                    border: templateError ? '1px solid var(--janus-color-functional-danger)' : '1px solid var(--janus-color-border-default)',
                    borderRadius: 'var(--janus-radius-m)',
                    background: 'var(--janus-color-background-input)',
                    color: 'var(--janus-color-text-primary)',
                    fontSize: 'var(--janus-font-size-m)'
                  }}
                />
                {templateError && (
                  <small style={{ 
                    color: 'var(--janus-color-functional-danger)', 
                    fontSize: 'var(--janus-font-size-s)',
                    display: 'block',
                    marginTop: 'var(--janus-space-xs)'
                  }}>
                    {templateError}
                  </small>
                )}
              </div>

              <div style={{ display: 'flex', gap: 'var(--janus-space-m)', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={handleTemplateCancel}
                  style={{
                    background: 'var(--janus-color-background-interactive)',
                    border: '1px solid var(--janus-color-border-default)',
                    padding: 'var(--janus-space-s) var(--janus-space-l)',
                    borderRadius: 'var(--janus-radius-m)',
                    color: 'var(--janus-color-text-secondary)',
                    cursor: 'pointer',
                    fontSize: 'var(--janus-font-size-m)'
                  }}
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleTemplateSubmit}
                  style={{
                    background: 'var(--janus-color-accent-primary)',
                    border: 'none',
                    padding: 'var(--janus-space-s) var(--janus-space-l)',
                    borderRadius: 'var(--janus-radius-m)',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: 'var(--janus-font-size-m)',
                    fontWeight: 'var(--janus-font-weight-medium)'
                  }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        )}

        <h3>工作流设置</h3>
        
        <div className="form-group">
          <label htmlFor="historyMaxSize">历史记录最大条数</label>
          <input
            type="number"
            id="historyMaxSize"
            name="historyMaxSize"
            value={settings.historyMaxSize || 50}
            onChange={handleInputChange}
            min="10"
            max="500"
            placeholder="50"
          />
          <small style={{ color: 'var(--janus-color-text-secondary)', fontSize: 'var(--janus-font-size-s)' }}>
            最多保存的历史记录条数（单位：条），超出将删除最旧的记录
          </small>
        </div>

        <div className="panel-buttons">
          <button onClick={onClose} className="secondary">取消</button>
          <button onClick={handleSave} className="primary">保存并关闭</button>
        </div>
      </div>
    </div>
  );
}; 