/**
 * 类型检查文件 - 用于验证所有类型导入是否正确
 * 这个文件不会在生产环境中使用，只用于编译时类型检查
 */

// 基础类型导入测试
import type { Position, Size, Node, Edge } from '@/types';

// Canvas相关类型导入测试
import type { 
  CanvasTransform, 
  CanvasInteractionState, 
  BoundingBox, 
  CanvasPoint, 
  ScreenPoint,
  GridLine,
  Viewport
} from '@/types/Canvas';

// 服务导入测试
import { CanvasCoordinateService } from '@/services/CanvasCoordinateService';
import { GridService } from '@/services/GridService';
import { CanvasBoundsService } from '@/services/CanvasBoundsService';

// Hook导入测试
import { useCanvasCache } from '@/hooks/useCanvasCache';
import { useCanvasInteractionV2 } from '@/hooks/useCanvasInteractionV2';

// 性能工具导入测试
import { debounce, throttle, rafThrottle, BatchProcessor } from '@/utils/performanceUtils';

// 常量导入测试
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';

// 组件导入测试
import { LayeredCanvas } from '@/components/Canvas/LayeredCanvas';
import { CoordinateDebugger } from '@/components/Debug/CoordinateDebugger';

// 类型验证函数（编译时检查，运行时不执行）
function typeValidation() {
  // 基础类型验证
  const position: Position = { x: 0, y: 0 };
  const size: Size = { width: 100, height: 100 };
  const node: Node = {
    id: 'test',
    type: 'TestNode',
    position,
    parameters: {}
  };

  // Canvas类型验证
  const transform: CanvasTransform = { pan: { x: 0, y: 0 }, zoom: 1 };
  const canvasPoint: CanvasPoint = { x: 0, y: 0, type: 'canvas' };
  const screenPoint: ScreenPoint = { x: 0, y: 0, type: 'screen' };

  // 服务实例化验证
  const coordinateService = new CanvasCoordinateService();
  const gridService = new GridService();
  const boundsService = new CanvasBoundsService();

  // 验证服务方法
  const converted = coordinateService.screenToCanvas(100, 200);
  const snapped = gridService.snapToGrid(position);
  const constrained = boundsService.constrainToWorkspace(position, size);

  console.log('类型检查通过', {
    position,
    size,
    node,
    transform,
    canvasPoint,
    screenPoint,
    converted,
    snapped,
    constrained
  });
}

export { typeValidation };