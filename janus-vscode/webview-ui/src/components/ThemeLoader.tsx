import React, { useEffect, useState } from 'react';

interface ThemeLoaderProps {
  theme: string;
}

// 预定义主题映射
const themeImports: Record<string, () => Promise<any>> = {
  nebula: () => import('@/styles/themes/nebula.css'),
  daylight: () => import('@/styles/themes/daylight.css'),
  cyberpunk: () => import('@/styles/themes/cyberpunk.css'),
  glassmorphism: () => import('@/styles/themes/glassmorphism.css'),
  'liquid-glass': () => import('@/styles/themes/liquid-glass.css'),
};

const ThemeLoader: React.FC<ThemeLoaderProps> = ({ theme }) => {
  const [loadedThemes, setLoadedThemes] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!theme || loadedThemes.has(theme)) return;

    const loadTheme = async () => {
      try {
        const themeImport = themeImports[theme];
        if (themeImport) {
          await themeImport();
          setLoadedThemes(prev => new Set([...prev, theme]));
        }
      } catch (error) {
        console.warn(`Failed to load theme: ${theme}`, error);
      }
    };

    loadTheme();
  }, [theme, loadedThemes]);

  return null; // 这是一个无渲染组件
};

export default ThemeLoader; 