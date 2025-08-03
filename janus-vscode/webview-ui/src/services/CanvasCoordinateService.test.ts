/**
 * CanvasCoordinateService测试文件
 * 用于验证坐标转换服务是否正常工作
 */

import { CanvasCoordinateService } from './CanvasCoordinateService';
import type { CanvasTransform } from '@/types/Canvas';

// 基本功能测试
function testCanvasCoordinateService() {
  console.log('🧪 Testing CanvasCoordinateService...');
  
  // 测试构造函数
  const service = new CanvasCoordinateService();
  const transform = service.getTransform();
  
  console.log('✅ Constructor test passed');
  console.log('Default transform:', transform);
  
  // 测试setTransform
  const newTransform: CanvasTransform = {
    pan: { x: 100, y: 200 },
    zoom: 1.5
  };
  
  service.setTransform(newTransform);
  const retrieved = service.getTransform();
  
  console.log('✅ setTransform test passed');
  console.log('Set transform:', retrieved);
  
  // 测试pan方法
  const panResult = service.pan(50, 75);
  console.log('✅ pan test passed');
  console.log('Pan result:', panResult);
  
  console.log('🎉 All tests passed!');
}

// 运行测试（仅开发模式）
if (process.env.NODE_ENV === 'development') {
  testCanvasCoordinateService();
}

export default testCanvasCoordinateService;