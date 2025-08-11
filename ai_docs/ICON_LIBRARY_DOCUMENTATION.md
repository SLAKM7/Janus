# 图标库规范化文档

## 日期：2025-01-09

### 概述
为整个Janus项目建立了统一的图标管理系统，规范化所有图标的使用，提供一致的视觉体验和易于维护的图标管理方案。

## 系统架构

### 1. 图标常量库
**文件**: `src/constants/icons.ts`

集中管理所有图标，分为以下类别：
- **NODE_TYPE_ICONS**: 节点类型图标
- **PARAM_TYPE_ICONS**: 参数类型图标  
- **UI_ICONS**: UI操作图标
- **PANEL_ICONS**: 面板图标
- **CATEGORY_ICONS**: 分类图标

### 2. Icon组件
**文件**: `src/components/atoms/Icon/Icon.tsx`

统一的图标渲染组件，提供：
- 多种尺寸支持（xs, sm, md, lg, xl）
- 颜色主题支持
- 点击交互
- 旋转动画
- 键盘访问性

### 3. 图标库查看器
**文件**: `src/components/organisms/panels/IconLibrary/`

可视化图标选择器，功能包括：
- 分类浏览
- 搜索过滤
- 一键复制
- 实时预览

## 使用指南

### 基础用法

```tsx
import { Icon } from '@/components/atoms/Icon/Icon';

// 使用图标名称
<Icon name="settings" size="md" />

// 使用特定类型图标
<NodeIcon type="trigger" size="lg" />
<ParamTypeIcon type="string" size="sm" />
<UIIcon name="save" onClick={handleSave} />
```

### 图标属性

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| name | string | - | 图标名称或emoji |
| size | 'xs'\|'sm'\|'md'\|'lg'\|'xl'\|number | 'md' | 图标大小 |
| color | string | - | 图标颜色 |
| className | string | '' | 自定义CSS类 |
| onClick | function | - | 点击事件处理 |
| clickable | boolean | false | 是否显示可点击样式 |
| spin | boolean | false | 是否旋转动画 |
| type | string | - | 图标类型（node/param/ui等） |
| value | string | - | 配合type使用的值 |

### 添加新图标

1. 在 `constants/icons.ts` 相应分类中添加：
```typescript
export const UI_ICONS = {
  // ... existing icons
  newIcon: '🆕',  // 添加新图标
}
```

2. 图标会自动在Icon组件和图标库中可用

### 图标命名规范

1. **节点类型**: 使用动词或名词，如 `trigger`, `action`, `database`
2. **参数类型**: 使用数据类型名，如 `string`, `number`, `boolean`
3. **UI操作**: 使用动作词，如 `save`, `delete`, `copy`
4. **面板**: 使用功能名称，如 `settings`, `workflow`, `minimap`

## 迁移指南

### 从硬编码emoji迁移

**之前**:
```tsx
<span>⚙️</span>
```

**现在**:
```tsx
<Icon name="settings" size="md" />
```

### 从旧Icon组件迁移

旧组件已兼容，但建议使用新API：

**之前**:
```tsx
<Icon name="gear" size="md" />
```

**现在**:
```tsx
<Icon name="settings" size="md" />
// 或使用类型化组件
<UIIcon name="settings" size="md" />
```

## 图标分类详情

### 节点类型图标 (NODE_TYPE_ICONS)
- trigger: ⚡ - 触发器节点
- action: ⚙️ - 行为节点
- condition: 🔀 - 条件节点
- transform: 🔄 - 转换节点
- output: 📤 - 输出节点
- http: 🌐 - HTTP请求节点
- database: 🗄️ - 数据库节点
- ai: 🤖 - AI节点

### 参数类型图标 (PARAM_TYPE_ICONS)
- string: 📝 - 字符串
- number: 🔢 - 数字
- boolean: ✅ - 布尔值
- object: 📋 - 对象
- array: 📚 - 数组
- any: 🔄 - 任意类型
- function: 🎯 - 函数
- date: 📅 - 日期

### UI操作图标 (UI_ICONS)
- add: ➕ - 添加
- remove: ❌ - 删除
- edit: ✏️ - 编辑
- save: 💾 - 保存
- copy: 📋 - 复制
- search: 🔍 - 搜索
- settings: ⚙️ - 设置
- refresh: 🔄 - 刷新

## 性能优化

1. **图标缓存**: Icon组件使用React.memo优化重渲染
2. **懒加载**: 图标库查看器按需加载
3. **CSS优化**: 使用CSS变量实现主题切换，避免重复样式

## 可访问性

1. **键盘支持**: 可点击图标支持Enter和Space键
2. **ARIA属性**: 自动添加role和tabIndex
3. **标题提示**: 支持title属性显示提示文本
4. **焦点样式**: 明确的焦点指示器

## 主题支持

图标自动适应当前主题：
```css
.icon--primary { color: var(--janus-color-primary); }
.icon--success { color: var(--janus-color-success); }
.icon--error { color: var(--janus-color-error); }
.icon--warning { color: var(--janus-color-warning); }
```

## 最佳实践

1. **语义化使用**: 选择符合功能语义的图标
2. **一致性**: 同类功能使用相同图标
3. **大小适配**: 根据使用场景选择合适大小
4. **颜色对比**: 确保图标在背景上清晰可见
5. **备用方案**: 为重要功能提供文字说明

## 扩展建议

1. **SVG图标支持**: 未来可添加SVG图标支持
2. **图标字体**: 考虑创建自定义图标字体
3. **动画库**: 添加更多动画效果
4. **图标组合**: 支持多个图标组合显示
5. **自定义图标**: 允许用户上传自定义图标

## 故障排除

### 图标不显示
- 检查图标名称是否正确
- 确认已导入Icon组件
- 验证图标在constants/icons.ts中存在

### 样式问题
- 检查CSS文件是否正确导入
- 确认主题变量已定义
- 使用开发者工具检查样式冲突

### 性能问题
- 减少不必要的图标重渲染
- 使用React.memo包装父组件
- 考虑虚拟列表显示大量图标