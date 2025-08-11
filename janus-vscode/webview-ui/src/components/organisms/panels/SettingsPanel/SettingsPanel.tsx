import React, { useState, useEffect } from 'react';
import { ThemedModal } from '@/components/molecules/Modal/ThemedModal';
import { Input } from '@/components/atoms/Input/Input';
import { Button } from '@/components/atoms/Button/Button';
import { useUIStore } from '@/store/uiStore';
import type { WorkflowSettings } from '@/types';
import './SettingsPanel.css';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: WorkflowSettings) => void;
  initialSettings: WorkflowSettings;
  currentTheme: string;
  onThemeChange: (theme: string) => void;
}

interface TemplateConfig {
  id: string;
  name: string;
  templatePath: string;
  outputPath: string;
  fileExtension: string;
  fileNamingRule: string;
  generateStrategy: 'create' | 'overwrite' | 'skip';
}

const AVAILABLE_THEMES = [
  { value: 'nebula', label: '🌌 星云', description: '深色主题，紫色渐变' },
  { value: 'daylight', label: '☀️ 日光', description: '明亮主题，清爽配色' },
  { value: 'cyberpunk', label: '🌃 赛博朋克', description: '霓虹主题，未来科技' },
  { value: 'glassmorphism', label: '🔮 玻璃形态', description: '透明质感，毛玻璃效果' },
  { value: 'liquid-glass', label: '💎 液态玻璃', description: '流体质感，动态光效' }
];

const DEFAULT_TEMPLATES: TemplateConfig[] = [
  {
    id: 'node',
    name: '节点接口',
    templatePath: './workflow/templates/node.go.tpl',
    outputPath: 'internal\\nodes\\{{category}}\\{{node_name}}.go',
    fileExtension: '.go',
    fileNamingRule: '{{node_name}}',
    generateStrategy: 'overwrite'
  },
  {
    id: 'node_impl',
    name: '节点实现',
    templatePath: './workflow/templates/node_impl.go.tpl',
    outputPath: 'internal\\nodes\\{{category}}\\{{node_name}}_impl.go',
    fileExtension: '.go',
    fileNamingRule: '{{node_name}}_impl',
    generateStrategy: 'skip'
  }
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSettings,
  currentTheme,
  onThemeChange,
}) => {
  const [settings, setSettings] = useState<WorkflowSettings>(initialSettings);
  const [templates, setTemplates] = useState<TemplateConfig[]>(DEFAULT_TEMPLATES);
  const [hasChanges, setHasChanges] = useState(false);
  const { setTheme } = useUIStore();

  useEffect(() => {
    setSettings(initialSettings);
    setHasChanges(false);
  }, [initialSettings]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleTemplateChange = (templateId: string, field: string, value: string) => {
    setTemplates(prev => prev.map(t => 
      t.id === templateId ? { ...t, [field]: value } : t
    ));
    setHasChanges(true);
  };

  const handleAddTemplate = () => {
    const newTemplate: TemplateConfig = {
      id: `template_${Date.now()}`,
      name: '新模板',
      templatePath: '',
      outputPath: '',
      fileExtension: '.go',
      fileNamingRule: '{{node_name}}',
      generateStrategy: 'create'
    };
    setTemplates(prev => [...prev, newTemplate]);
    setHasChanges(true);
  };

  const handleRemoveTemplate = (templateId: string) => {
    // 不允许删除默认模板
    if (templateId === 'node' || templateId === 'node_impl') {
      return;
    }
    setTemplates(prev => prev.filter(t => t.id !== templateId));
    setHasChanges(true);
  };

  const handleSave = () => {
    // 将模板数组转换为对象格式
    const templatePaths: any = {};
    templates.forEach(template => {
      templatePaths[template.id] = {
        templatePath: template.templatePath,
        outputPath: template.outputPath,
        fileExtension: template.fileExtension,
        fileNamingRule: template.fileNamingRule,
        generateStrategy: template.generateStrategy
      };
    });
    
    onSave({ ...settings, templatePaths });
    setHasChanges(false);
  };

  const handleThemeChange = (theme: string) => {
    console.log('Theme changed to:', theme);
    onThemeChange(theme);
    setTheme(theme); // 更新UI store的主题
    // 动态加载主题CSS
    const existingTheme = document.getElementById('theme-css');
    if (existingTheme) {
      existingTheme.remove();
    }
    const link = document.createElement('link');
    link.id = 'theme-css';
    link.rel = 'stylesheet';
    link.href = `/styles/themes/${theme}.css`;
    document.head.appendChild(link);
  };

  return (
    <ThemedModal
      isOpen={isOpen}
      onClose={onClose}
      title="⚙️ 工作流配置"
      size="large"
    >
      <div className="settings-panel-wrapper">
        <div className="settings-panel-content">
          {/* 项目配置 */}
          <div className="settings-section">
            <div className="section-header">
              <h3>🏗️ 项目配置</h3>
              <p>配置工作区的基本设置和文件路径</p>
            </div>
            <div className="settings-grid">
              <div className="form-field">
                <label>节点定义目录</label>
                <Input
                  value={settings.nodeDirectory || './workflow/nodes'}
                  onChange={(e) => handleInputChange('nodeDirectory', e.target.value)}
                  placeholder="节点定义目录路径"
                />
              </div>
              <div className="form-field">
                <label>工作流目录</label>
                <Input
                  value={settings.workflowDirectory || './workflows'}
                  onChange={(e) => handleInputChange('workflowDirectory', e.target.value)}
                  placeholder="工作流文件存储目录"
                />
              </div>
              <div className="form-field">
                <label>可执行文件路径</label>
                <Input
                  value={settings.executablePath || './janus.exe'}
                  onChange={(e) => handleInputChange('executablePath', e.target.value)}
                  placeholder="Janus可执行文件路径"
                />
              </div>
              <div className="form-field">
                <label>历史记录限制</label>
                <Input
                  type="number"
                  value={settings.historyMaxSize?.toString() || '50'}
                  onChange={(e) => handleInputChange('historyMaxSize', e.target.value)}
                  placeholder="50"
                />
              </div>
              <div className="form-field checkbox-field">
                <label>
                  <input
                    type="checkbox"
                    checked={settings.autoSave || false}
                    onChange={(e) => handleInputChange('autoSave', e.target.checked)}
                  />
                  自动保存
                </label>
              </div>
            </div>
          </div>

          {/* 界面主题 */}
          <div className="settings-section">
            <div className="section-header">
              <h3>🎨 界面主题</h3>
              <p>个性化您的工作流设计器外观</p>
            </div>
            <div className="theme-grid">
              {AVAILABLE_THEMES.map(theme => (
                <div
                  key={theme.value}
                  className={`theme-card ${currentTheme === theme.value ? 'active' : ''}`}
                  onClick={() => handleThemeChange(theme.value)}
                >
                  <div className="theme-preview">
                    <div className={`theme-color theme-${theme.value}`}></div>
                  </div>
                  <div className="theme-info">
                    <div className="theme-name">{theme.label}</div>
                    <div className="theme-description">{theme.description}</div>
                  </div>
                  {currentTheme === theme.value && (
                    <div className="theme-check">✓</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 代码生成模板 */}
          <div className="settings-section">
            <div className="section-header">
              <h3>🔧 代码生成模板</h3>
              <p>配置节点代码自动生成的模板和规则，支持多模板管理</p>
            </div>
            <div className="template-header-actions">
              <div className="template-count">
                <span>📄 {templates.length} 个模板</span>
              </div>
              <Button 
                variant="primary" 
                size="sm"
                onClick={handleAddTemplate}
              >
                ➕ 添加模板
              </Button>
            </div>
            
            <div className="templates-list">
              {templates.map((template, index) => (
                <div key={template.id} className="template-card">
                  <div className="template-card-header">
                    <span className="template-icon">
                      {index === 0 ? '⚡' : index === 1 ? '🚀' : '📝'}
                    </span>
                    <Input
                      value={template.name}
                      onChange={(e) => handleTemplateChange(template.id, 'name', e.target.value)}
                      className="template-name-input"
                      placeholder="模板名称"
                    />
                    {template.id !== 'node' && template.id !== 'node_impl' && (
                      <button 
                        className="btn-remove-template"
                        onClick={() => handleRemoveTemplate(template.id)}
                        title="删除模板"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                  <div className="template-config">
                    <div className="template-config-grid">
                      <div className="form-field">
                        <label>模板文件路径</label>
                        <Input
                          value={template.templatePath}
                          onChange={(e) => handleTemplateChange(template.id, 'templatePath', e.target.value)}
                          placeholder="模板文件路径"
                        />
                      </div>
                      <div className="form-field">
                        <label>输出路径模板</label>
                        <Input
                          value={template.outputPath}
                          onChange={(e) => handleTemplateChange(template.id, 'outputPath', e.target.value)}
                          placeholder="输出路径模板"
                        />
                      </div>
                      <div className="form-field">
                        <label>文件扩展名</label>
                        <Input
                          value={template.fileExtension}
                          onChange={(e) => handleTemplateChange(template.id, 'fileExtension', e.target.value)}
                          placeholder=".go"
                        />
                      </div>
                      <div className="form-field">
                        <label>生成策略</label>
                        <select 
                          value={template.generateStrategy}
                          onChange={(e) => handleTemplateChange(template.id, 'generateStrategy', e.target.value)}
                          className="template-select"
                        >
                          <option value="create">创建</option>
                          <option value="overwrite">覆盖</option>
                          <option value="skip">跳过</option>
                        </select>
                      </div>
                      <div className="form-field full-width">
                        <label>文件命名规则</label>
                        <Input
                          value={template.fileNamingRule}
                          onChange={(e) => handleTemplateChange(template.id, 'fileNamingRule', e.target.value)}
                          placeholder="文件命名规则"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 底部按钮 - 固定在底部 */}
        <div className="settings-panel-footer">
          <div className="footer-status">
            {hasChanges && <span className="unsaved-indicator">● 有未保存的更改</span>}
          </div>
          <div className="footer-buttons">
            <Button variant="secondary" onClick={onClose}>
              取消
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={!hasChanges}>
              {hasChanges ? '保存' : '✓ 已保存'}
            </Button>
          </div>
        </div>
      </div>
    </ThemedModal>
  );
};