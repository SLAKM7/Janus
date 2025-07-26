import React, { useState, useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { vscode } from '@/lib/vscode';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: string;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isOpen,
  onClose,
  currentTheme,
}) => {
  const settings = useWorkflowStore((state) => state.settings);
  const setSettings = useWorkflowStore((state) => state.setSettings);
  const setTheme = useUIStore((state) => state.setTheme);

  const [localSettings, setLocalSettings] = useState(settings);
  const [templatePaths, setTemplatePaths] = useState(settings.templatePaths || {});

  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings);
      setTemplatePaths(settings.templatePaths || {});
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = () => {
    const finalSettings = { ...localSettings, templatePaths };
    setSettings(finalSettings);
    vscode.postMessage({ command: 'setSettings', data: finalSettings });
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setLocalSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? parseInt(value) || 0 : value)
    }));
  };

  const handleThemeChange = (theme: string) => {
    setTheme(theme);
    setLocalSettings(prev => ({ ...prev, theme }));
  };

  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={e => e.stopPropagation()}>
        <div className="panel-header">
          <h2 className="panel-title">设置</h2>
          <button className="btn btn-ghost" onClick={onClose}>✕</button>
        </div>
        
        <div className="panel-content">
          <div className="form-group">
            <label>UI 主题</label>
            <select
              value={currentTheme}
              onChange={(e) => handleThemeChange(e.target.value)}
              className="input"
            >
              <option value="nebula">Nebula (Dark)</option>
              <option value="daylight">Daylight (Light)</option>
              <option value="cyberpunk">Cyberpunk</option>
              <option value="glassmorphism">Glassmorphism</option>
              <option value="liquid-glass">Liquid Glass</option>
            </select>
          </div>

          <div className="form-group">
            <label>历史记录最大条数</label>
            <input
              type="number"
              name="historyMaxSize"
              value={localSettings.historyMaxSize || 50}
              onChange={handleInputChange}
              min="10"
              max="500"
              className="input"
            />
          </div>

          <div className="form-group">
            <label>节点定义目录</label>
            <input
              type="text"
              name="nodeDirectory"
              value={localSettings.nodeDirectory || ''}
              onChange={handleInputChange}
              placeholder="例如: ./nodes/definitions"
              className="input"
            />
          </div>

          <div className="form-group">
            <label>Janus引擎可执行文件</label>
            <input
              type="text"
              name="executablePath"
              value={localSettings.executablePath || ''}
              onChange={handleInputChange}
              placeholder="例如: /path/to/janus-engine"
              className="input"
            />
          </div>
        </div>

        <div className="panel-footer">
          <button onClick={onClose} className="btn btn-secondary">取消</button>
          <button onClick={handleSave} className="btn btn-primary">保存</button>
        </div>
      </div>
    </div>
  );
};