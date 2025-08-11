# 主题系统架构文档

## 概述

新的主题系统采用了更优雅、可扩展的架构，彻底解决了之前 Portal 渲染组件无法继承主题的问题。

## 核心组件

### 1. ThemeContext (`/contexts/ThemeContext.tsx`)

提供全局主题管理的 Context Provider：

```tsx
// 使用示例
import { useTheme } from '@/contexts/ThemeContext';

const MyComponent = () => {
  const { theme, setTheme } = useTheme();
  // ...
};
```

**功能特性：**
- 自动在 `document.documentElement` 和 `document.body` 设置 `data-theme` 属性
- 动态加载主题 CSS 文件
- 派发 `themechange` 自定义事件
- 提供 `getCurrentTheme()` 辅助函数
- 提供 `onThemeChange()` 监听器

### 2. ThemedModal (`/components/molecules/Modal/ThemedModal.tsx`)

主题感知的 Modal 组件，自动处理 Portal 渲染的主题问题：

```tsx
// 使用示例
<ThemedModal
  isOpen={isOpen}
  onClose={onClose}
  title="标题"
  size="large"
>
  {/* 内容会自动获取当前主题 */}
</ThemedModal>
```

### 3. 统一的 CSS 变量系统 (`/styles/themes/theme-variables.css`)

所有主题共享统一的 CSS 变量名，只需要覆盖值：

```css
/* 颜色系统 */
--theme-bg-primary: #1e1e2e;
--theme-bg-secondary: #2a2a3e;
--theme-bg-panel: rgba(255, 255, 255, 0.05);
--theme-bg-hover: rgba(255, 255, 255, 0.08);
--theme-bg-active: rgba(123, 104, 238, 0.1);

/* 文本颜色 */
--theme-text-primary: #ffffff;
--theme-text-secondary: rgba(255, 255, 255, 0.6);
--theme-text-tertiary: rgba(255, 255, 255, 0.4);

/* 边框 */
--theme-border-default: rgba(255, 255, 255, 0.1);
--theme-border-hover: rgba(123, 104, 238, 0.3);
--theme-border-active: #7b68ee;

/* 强调色 */
--theme-accent-primary: #7b68ee;
--theme-accent-secondary: #9370db;
--theme-accent-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* 阴影、动画、圆角、间距等 */
```

## 使用方式

### 1. 在根组件包裹 ThemeProvider

```tsx
// App.tsx
import { ThemeProvider } from '@/contexts/ThemeContext';

export const App = () => {
  return (
    <ThemeProvider>
      {/* 所有子组件都可以访问主题 */}
      <YourComponents />
    </ThemeProvider>
  );
};
```

### 2. 在组件中使用主题

```tsx
import { useTheme } from '@/contexts/ThemeContext';

const MyComponent = () => {
  const { theme, setTheme } = useTheme();
  
  return (
    <div className="my-component">
      当前主题: {theme}
      <button onClick={() => setTheme('daylight')}>
        切换到日光主题
      </button>
    </div>
  );
};
```

### 3. 编写主题感知的 CSS

```css
/* 使用 CSS 变量 */
.my-component {
  background: var(--theme-bg-primary);
  color: var(--theme-text-primary);
  border: 1px solid var(--theme-border-default);
  border-radius: var(--theme-radius-md);
  transition: all var(--theme-transition-normal);
}

.my-component:hover {
  border-color: var(--theme-border-hover);
  box-shadow: var(--theme-shadow-md);
}
```

### 4. 使用 ThemedModal 代替普通 Modal

```tsx
// 之前（主题不会生效）
import { Modal } from '@/components/molecules/Modal/Modal';

// 现在（自动应用主题）
import { ThemedModal } from '@/components/molecules/Modal/ThemedModal';

<ThemedModal isOpen={isOpen} onClose={onClose}>
  {/* 内容会自动获取主题 */}
</ThemedModal>
```

## 支持的主题

1. **Nebula（星云）** - 默认深紫色主题
2. **Daylight（日光）** - 明亮白色主题
3. **Cyberpunk（赛博朋克）** - 霓虹紫色主题
4. **Glassmorphism（玻璃形态）** - 毛玻璃效果主题
5. **Liquid Glass（液态玻璃）** - 流动渐变主题

## 架构优势

### 1. 解决了 Portal 问题
- 通过在 `document.body` 设置 `data-theme`，Portal 渲染的内容也能获取主题
- ThemedModal 组件自动处理主题注入

### 2. 统一的变量系统
- 所有组件使用相同的 CSS 变量名
- 添加新主题只需要覆盖变量值
- 减少重复代码

### 3. 更好的开发体验
- 使用 React Context，符合 React 最佳实践
- TypeScript 类型支持
- 自动主题切换动画

### 4. 易于扩展
- 添加新主题只需创建新的 CSS 文件
- 组件自动支持所有主题
- 无需修改组件代码

## 添加新主题

1. 在 `theme-variables.css` 中添加新主题的变量覆盖：

```css
:root[data-theme="my-theme"],
body[data-theme="my-theme"] {
  --theme-bg-primary: #your-color;
  --theme-bg-secondary: #your-color;
  /* ... 覆盖所有需要的变量 */
}
```

2. 在设置面板中添加主题选项：

```tsx
const AVAILABLE_THEMES = [
  // ...
  { value: 'my-theme', label: '我的主题', description: '主题描述' }
];
```

## 迁移指南

### 从旧系统迁移

1. **替换 Modal 组件**
   - 将 `Modal` 替换为 `ThemedModal`
   - 移除手动的 `data-theme` 属性设置

2. **更新 CSS**
   - 将硬编码的颜色替换为 CSS 变量
   - 移除主题特定的选择器（如 `[data-theme="..."] .component`）

3. **移除冗余代码**
   - 移除组件中手动获取和设置主题的代码
   - 使用 `useTheme` hook 代替直接访问 store

## 最佳实践

1. **始终使用 CSS 变量**而不是硬编码颜色
2. **使用 ThemedModal** 处理所有弹窗组件
3. **在根组件使用 ThemeProvider** 包裹应用
4. **避免在组件内部直接操作 DOM** 设置主题属性
5. **利用 CSS 过渡动画** 使主题切换更平滑

## 故障排除

### 主题不生效？

1. 检查是否使用了 `ThemeProvider` 包裹应用
2. 确认使用的是 `ThemedModal` 而不是普通 `Modal`
3. 检查 CSS 是否使用了正确的变量名
4. 确认主题 CSS 文件是否正确加载

### Portal 内容主题不对？

- 确保使用 `ThemedModal` 组件
- 检查 `document.body` 是否有 `data-theme` 属性

### 添加新主题后不显示？

1. 检查 CSS 变量覆盖是否完整
2. 确认主题选项已添加到设置面板
3. 检查主题名称是否一致

## 总结

新的主题系统通过以下关键改进，彻底解决了之前的问题：

1. **ThemeContext** - 提供全局主题管理
2. **ThemedModal** - 解决 Portal 渲染问题
3. **CSS 变量系统** - 统一且易于维护
4. **自动主题注入** - 在根元素设置属性

这个架构为后续开发提供了坚实的基础，让添加新的主题和组件变得简单高效。