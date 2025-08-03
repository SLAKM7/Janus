/**
 * 边界测试工具 - 验证边界约束逻辑
 */
import { CanvasCoordinateService } from './CanvasCoordinateService';

export function testBoundaryConstraints() {
  if (process.env.NODE_ENV !== 'development') return;
  
  console.log('🧪 开始边界约束测试...');
  
  const service = new CanvasCoordinateService();
  const containerSize = { width: 1200, height: 800 };
  
  // 设置画布元素模拟
  const mockCanvas = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1200, height: 800 })
  } as HTMLElement;
  service.setCanvasElement(mockCanvas);
  
  // 测试不同缩放级别
  const testCases = [
    { zoom: 0.5, name: '0.5x 缩放' },
    { zoom: 1.0, name: '1.0x 缩放' },  
    { zoom: 2.0, name: '2.0x 缩放' }
  ];
  
  testCases.forEach(testCase => {
    console.log(`\n📏 ${testCase.name}:`);
    
    // 重置到中心位置
    service.setTransform({ pan: { x: 0, y: 0 }, zoom: testCase.zoom });
    const resetTransform = service.reset(containerSize);
    service.setTransform(resetTransform);
    
    // 测试边界移动
    const movements = [
      { name: '向左极限', deltaX: -10000, deltaY: 0 },
      { name: '向右极限', deltaX: 10000, deltaY: 0 },
      { name: '向上极限', deltaX: 0, deltaY: -10000 },
      { name: '向下极限', deltaX: 0, deltaY: 10000 },
    ];
    
    movements.forEach(move => {
      const result = service.pan(move.deltaX, move.deltaY, containerSize);
      service.setTransform(result);
      
      // 验证边界（新的工作区中心边界）
      const viewportBounds = service.getViewportBounds();
      const inBounds = 
        viewportBounds.left >= 299.9 && 
        viewportBounds.right <= 4700.1 &&
        viewportBounds.top >= 299.9 && 
        viewportBounds.bottom <= 3700.1;
      
      console.log(`  ${move.name}: ${inBounds ? '✅' : '❌'} 视口(${viewportBounds.left.toFixed(0)}, ${viewportBounds.top.toFixed(0)}) 到 (${viewportBounds.right.toFixed(0)}, ${viewportBounds.bottom.toFixed(0)})`);
      
      if (!inBounds) {
        console.warn(`    ⚠️ 边界违规: 允许范围 x:300-4700, y:300-3700 (工作区±200px)`);
      }
    });
  });
  
  console.log('\n✅ 边界约束测试完成');
}

// 自动运行测试
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // 延迟运行，等待其他模块加载
  setTimeout(testBoundaryConstraints, 2000);
}