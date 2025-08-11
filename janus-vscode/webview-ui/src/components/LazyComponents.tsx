import React, { lazy, Suspense } from 'react';

// 加载占位符组件
const LoadingPlaceholder: React.FC = () => (
  <div className="loading-placeholder" style={{
    padding: '20px',
    textAlign: 'center',
    color: '#666'
  }}>
    <div>加载中...</div>
  </div>
);

// 错误边界组件
class LazyErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('懒加载组件错误:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          color: '#e74c3c',
          background: '#fdf2f2',
          border: '1px solid #fecaca',
          borderRadius: '5px'
        }}>
          组件加载失败
        </div>
      );
    }

    return this.props.children;
  }
}

// 安全的懒加载组件包装器
const createSafeLazyComponent = (importFn: () => Promise<any>, componentName: string) => {
  const LazyComponent = lazy(async () => {
    try {
      console.log(`正在加载组件: ${componentName}`);
      const module = await importFn();
      console.log(`组件 ${componentName} 加载成功:`, module);
      return module;
    } catch (error) {
      console.error(`懒加载组件 ${componentName} 失败:`, error);
      // 返回一个错误占位符组件，使用更清晰的错误信息
      return {
        default: () => (
          <div style={{
            padding: '20px',
            textAlign: 'center',
            color: '#e74c3c',
            background: '#fdf2f2',
            border: '1px solid #fecaca',
            borderRadius: '5px',
            margin: '10px'
          }}>
            <h4 style={{ margin: '0 0 10px 0' }}>组件加载失败</h4>
            <p style={{ margin: '0', fontSize: '14px' }}>
              {componentName} 组件无法加载
            </p>
            <p style={{ margin: '10px 0 0 0', fontSize: '12px', opacity: 0.7 }}>
              错误信息: {(error as Error)?.message || '未知错误'}
            </p>
          </div>
        )
      };
    }
  });

  return (props: any) => (
    <LazyErrorBoundary>
      <Suspense fallback={<LoadingPlaceholder />}>
        <LazyComponent {...props} />
      </Suspense>
    </LazyErrorBoundary>
  );
};

// 优化后的懒加载组件导出 - 统一版本
export const LazySettingsPanel = createSafeLazyComponent(
  () => import('@/components/organisms/panels/SettingsPanel/SettingsPanel').then(module => ({ default: module.SettingsPanel })),
  'SettingsPanel'
);


export const LazyCreateNodePanel = createSafeLazyComponent(
  () => import('@/components/organisms/panels/CreateNodePanel/CreateNodePanel').then(module => ({ default: module.CreateNodePanel })),
  'CreateNodePanel'
);

export const LazyNodeSelectorPanel = createSafeLazyComponent(
  () => import('@/components/organisms/panels/NodeSelectorPanel').then(module => ({ default: module.NodeSelectorPanel })),
  'NodeSelectorPanel'
);

export const LazyNodeDetailsPanel = createSafeLazyComponent(
  () => import('@/components/organisms/panels/NodeDetailsPanel/NodeDetailsPanel').then(module => ({ default: module.NodeDetailsPanel })),
  'NodeDetailsPanel'
);

export const LazyCanvasControls = createSafeLazyComponent(
  () => import('@/components/Canvas/layers/CanvasControls').then(module => ({ default: module.CanvasControls })),
  'CanvasControls'
);

export const LazyMinimap = createSafeLazyComponent(
  () => import('@/components/Canvas/layers/CanvasMinimap').then(module => ({ default: module.CanvasMinimap })),
  'Minimap'
);

// 导出工具组件
export { LoadingPlaceholder };