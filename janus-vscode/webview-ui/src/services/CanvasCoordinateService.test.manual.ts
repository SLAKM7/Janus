/**
 * 手动测试CanvasCoordinateService的边界限制
 */

import { CanvasCoordinateService } from './CanvasCoordinateService';
import type { CanvasTransform } from '@/types/Canvas';

// 测试平移边界限制
function testPanBoundaries() {
  console.log('🧪 Testing Pan Boundaries...');
  
  const service = new CanvasCoordinateService();
  const containerSize = { width: 1200, height: 800 };
  
  // 测试不同缩放级别下的边界限制
  const zoomLevels = [0.2, 0.5, 1.0, 1.5, 2.0];
  
  zoomLevels.forEach(zoom => {
    console.log(`\n📏 Testing zoom level: ${zoom}`);
    
    // 设置缩放
    service.setTransform({ pan: { x: 0, y: 0 }, zoom });
    
    // 测试极端平移值
    const testCases = [
      { name: '向左平移大量', deltaX: -10000, deltaY: 0 },
      { name: '向右平移大量', deltaX: 10000, deltaY: 0 },
      { name: '向上平移大量', deltaX: 0, deltaY: -10000 },
      { name: '向下平移大量', deltaX: 0, deltaY: 10000 },
      { name: '右下角极端', deltaX: 10000, deltaY: 10000 },
      { name: '左上角极端', deltaX: -10000, deltaY: -10000 },
    ];
    
    testCases.forEach(testCase => {
      const result = service.pan(testCase.deltaX, testCase.deltaY, containerSize);
      console.log(`  ${testCase.name}: (${result.pan.x.toFixed(0)}, ${result.pan.y.toFixed(0)})`);
      
      // 验证是否在合理范围内
      const scaledBgWidth = 5000 * zoom;
      const scaledBgHeight = 4000 * zoom;
      
      let expectedMinX = containerSize.width - scaledBgWidth;
      let expectedMaxX = 0;
      let expectedMinY = containerSize.height - scaledBgHeight;  
      let expectedMaxY = 0;
      
      if (scaledBgWidth < containerSize.width) {
        expectedMinX = expectedMaxX = (containerSize.width - scaledBgWidth) / 2;
      }
      
      if (scaledBgHeight < containerSize.height) {
        expectedMinY = expectedMaxY = (containerSize.height - scaledBgHeight) / 2;
      }
      
      const isXInRange = result.pan.x >= expectedMinX && result.pan.x <= expectedMaxX;
      const isYInRange = result.pan.y >= expectedMinY && result.pan.y <= expectedMaxY;
      
      console.log(`    Expected X: [${expectedMinX.toFixed(0)}, ${expectedMaxX.toFixed(0)}] ✓${isXInRange ? '✅' : '❌'}`);
      console.log(`    Expected Y: [${expectedMinY.toFixed(0)}, ${expectedMaxY.toFixed(0)}] ✓${isYInRange ? '✅' : '❌'}`);
    });
  });
}

// 测试缩放边界限制
function testZoomBoundaries() {
  console.log('\n🔍 Testing Zoom Boundaries...');
  
  const service = new CanvasCoordinateService();
  const containerSize = { width: 1200, height: 800 };
  const centerPoint = { x: containerSize.width / 2, y: containerSize.height / 2 };
  
  // 测试极端缩放值
  const testCases = [
    { name: '极小缩放', factor: 0.01 },
    { name: '很小缩放', factor: 0.1 },
    { name: '放大', factor: 1.5 },
    { name: '极大放大', factor: 10 },  
    { name: '超级放大', factor: 100 },
  ];
  
  testCases.forEach(testCase => {
    service.setTransform({ pan: { x: 0, y: 0 }, zoom: 1.0 }); // 重置
    const result = service.zoomToPoint(centerPoint, testCase.factor, containerSize);
    
    console.log(`${testCase.name} (${testCase.factor}x): 结果缩放 = ${result.zoom.toFixed(3)}`);
    
    // 验证缩放是否在合理范围内
    const minZoom = Math.max(0.1, containerSize.height / 4000);
    const maxZoom = Math.min(
      containerSize.width / 1000,
      containerSize.height / 800,  
      3.0
    );
    
    const isInRange = result.zoom >= minZoom && result.zoom <= maxZoom;
    console.log(`  范围: [${minZoom.toFixed(3)}, ${maxZoom.toFixed(3)}] ${isInRange ? '✅' : '❌'}`);
  });
}

// 运行测试（仅开发模式）
if (process.env.NODE_ENV === 'development') {
  testPanBoundaries();
  testZoomBoundaries();
}

export { testPanBoundaries, testZoomBoundaries };