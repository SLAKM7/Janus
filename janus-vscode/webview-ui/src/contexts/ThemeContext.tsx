import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useUIStore } from '@/store/uiStore';

interface ThemeContextValue {
  theme: string;
  setTheme: (theme: string) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { theme, setTheme } = useUIStore();

  useEffect(() => {
    // 设置根元素的 data-theme 属性
    document.documentElement.setAttribute('data-theme', theme);
    
    // 同时设置 body 以确保 Portal 内容也能获取主题
    document.body.setAttribute('data-theme', theme);
    
    // 动态加载主题 CSS 文件
    const loadThemeCSS = () => {
      const themeId = 'theme-css';
      const existingLink = document.getElementById(themeId);
      
      if (existingLink) {
        existingLink.remove();
      }
      
      const link = document.createElement('link');
      link.id = themeId;
      link.rel = 'stylesheet';
      link.href = `/styles/themes/${theme}.css`;
      document.head.appendChild(link);
    };
    
    loadThemeCSS();
    
    // 派发自定义事件，让其他组件知道主题已改变
    const event = new CustomEvent('themechange', { detail: { theme } });
    window.dispatchEvent(event);
    
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// 用于类组件或非 React 组件的辅助函数
export const getCurrentTheme = () => {
  return document.documentElement.getAttribute('data-theme') || 'nebula';
};

// 主题变化监听器
export const onThemeChange = (callback: (theme: string) => void) => {
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent;
    callback(customEvent.detail.theme);
  };
  
  window.addEventListener('themechange', handler);
  
  return () => {
    window.removeEventListener('themechange', handler);
  };
};