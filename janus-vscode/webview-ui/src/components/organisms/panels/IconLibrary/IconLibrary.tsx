import React, { useState } from 'react';
import { Icon } from '@/components/atoms/Icon/Icon';
import { IconUtils, NODE_TYPE_ICONS, PARAM_TYPE_ICONS, UI_ICONS, PANEL_ICONS, CATEGORY_ICONS } from '@/constants/icons';
import './IconLibrary.css';

interface IconLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectIcon?: (icon: string, category: string) => void;
}

export const IconLibrary: React.FC<IconLibraryProps> = ({ isOpen, onClose, onSelectIcon }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedIcon, setCopiedIcon] = useState<string | null>(null);

  if (!isOpen) return null;

  const categories = [
    { id: 'all', label: '全部图标', count: 0 },
    { id: 'nodeType', label: '节点类型', icons: NODE_TYPE_ICONS },
    { id: 'paramType', label: '参数类型', icons: PARAM_TYPE_ICONS },
    { id: 'ui', label: 'UI操作', icons: UI_ICONS },
    { id: 'panel', label: '面板', icons: PANEL_ICONS },
    { id: 'category', label: '分类', icons: CATEGORY_ICONS }
  ];

  // 获取要显示的图标
  const getDisplayIcons = () => {
    let icons: Record<string, string> = {};
    
    if (selectedCategory === 'all') {
      categories.slice(1).forEach(cat => {
        if (cat.icons) {
          icons = { ...icons, ...cat.icons };
        }
      });
    } else {
      const category = categories.find(cat => cat.id === selectedCategory);
      if (category && category.icons) {
        icons = category.icons;
      }
    }

    // 过滤搜索
    if (searchTerm) {
      const filtered: Record<string, string> = {};
      Object.entries(icons).forEach(([key, value]) => {
        if (key.toLowerCase().includes(searchTerm.toLowerCase())) {
          filtered[key] = value;
        }
      });
      return filtered;
    }

    return icons;
  };

  const handleIconClick = (iconName: string, iconValue: string) => {
    // 复制到剪贴板
    navigator.clipboard.writeText(iconValue).then(() => {
      setCopiedIcon(iconName);
      setTimeout(() => setCopiedIcon(null), 2000);
    });

    // 调用选择回调
    if (onSelectIcon) {
      onSelectIcon(iconValue, selectedCategory);
    }
  };

  const displayIcons = getDisplayIcons();
  const iconEntries = Object.entries(displayIcons);

  return (
    <div className="icon-library-overlay" onClick={onClose}>
      <div className="icon-library-panel" onClick={(e) => e.stopPropagation()}>
        <div className="icon-library-header">
          <h2 className="icon-library-title">
            <Icon name="package" size="lg" /> 图标库
          </h2>
          <button className="icon-library-close" onClick={onClose}>
            <Icon name="close" size="md" />
          </button>
        </div>

        <div className="icon-library-controls">
          <div className="icon-library-search">
            <Icon name="search" size="sm" className="search-icon" />
            <input
              type="text"
              placeholder="搜索图标..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="icon-library-search-input"
            />
          </div>
        </div>

        <div className="icon-library-categories">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`icon-library-category ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label}
              {cat.icons && (
                <span className="category-count">
                  {Object.keys(cat.icons).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="icon-library-content">
          {iconEntries.length > 0 ? (
            <div className="icon-library-grid">
              {iconEntries.map(([name, icon]) => (
                <div
                  key={name}
                  className={`icon-library-item ${copiedIcon === name ? 'copied' : ''}`}
                  onClick={() => handleIconClick(name, icon)}
                  title={`点击复制: ${name}`}
                >
                  <div className="icon-library-item-icon">
                    <span style={{ fontSize: '24px' }}>{icon}</span>
                  </div>
                  <div className="icon-library-item-name">{name}</div>
                  {copiedIcon === name && (
                    <div className="icon-library-item-copied">已复制!</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="icon-library-empty">
              <Icon name="search" size="xl" />
              <p>没有找到匹配的图标</p>
            </div>
          )}
        </div>

        <div className="icon-library-footer">
          <div className="icon-library-stats">
            共 {iconEntries.length} 个图标
          </div>
          <div className="icon-library-hint">
            点击图标复制到剪贴板
          </div>
        </div>
      </div>
    </div>
  );
};