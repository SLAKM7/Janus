import React from 'react';
import { LayeredCanvas } from '@/components/Canvas/LayeredCanvas';
import type { Size } from '@/types';

interface CanvasV2Props {
  containerSize: Size;
}

/**
 * 新版画布组件 - 使用多层架构
 * 向后兼容原有 Canvas 组件的接口
 */
export const CanvasV2: React.FC<CanvasV2Props> = ({ containerSize }) => {
  return <LayeredCanvas containerSize={containerSize} />;
};

// 保持向后兼容性
export { CanvasV2 as Canvas };