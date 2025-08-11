/**
 * 连接路径计算
 */

export interface Point {
  x: number;
  y: number;
}

export interface PathOptions {
  source: Point;
  target: Point;
  curvature?: number;
  sourcePosition?: 'left' | 'right' | 'top' | 'bottom';
  targetPosition?: 'left' | 'right' | 'top' | 'bottom';
}

/**
 * 计算贝塞尔曲线路径
 */
export function calculateConnectionPath({
  source,
  target,
  curvature = 0.25,
  sourcePosition = 'right',
  targetPosition = 'left',
}: PathOptions): string {
  const distance = Math.abs(target.x - source.x);
  const curveDistance = distance * curvature;

  // 计算控制点偏移
  let sourceControlX = source.x;
  let sourceControlY = source.y;
  let targetControlX = target.x;
  let targetControlY = target.y;

  switch (sourcePosition) {
    case 'right':
      sourceControlX += curveDistance;
      break;
    case 'left':
      sourceControlX -= curveDistance;
      break;
    case 'top':
      sourceControlY -= curveDistance;
      break;
    case 'bottom':
      sourceControlY += curveDistance;
      break;
  }

  switch (targetPosition) {
    case 'left':
      targetControlX -= curveDistance;
      break;
    case 'right':
      targetControlX += curveDistance;
      break;
    case 'top':
      targetControlY -= curveDistance;
      break;
    case 'bottom':
      targetControlY += curveDistance;
      break;
  }

  // 创建贝塞尔曲线路径
  return `M ${source.x},${source.y} C ${sourceControlX},${sourceControlY} ${targetControlX},${targetControlY} ${target.x},${target.y}`;
}

/**
 * 计算直线路径
 */
export function calculateStraightPath({ source, target }: PathOptions): string {
  return `M ${source.x},${source.y} L ${target.x},${target.y}`;
}

/**
 * 计算阶梯路径（适用于流程图）
 */
export function calculateStepPath({
  source,
  target,
  sourcePosition = 'right',
  targetPosition = 'left',
}: PathOptions): string {
  const midX = (source.x + target.x) / 2;
  const midY = (source.y + target.y) / 2;

  if (sourcePosition === 'right' && targetPosition === 'left') {
    return `M ${source.x},${source.y} L ${midX},${source.y} L ${midX},${target.y} L ${target.x},${target.y}`;
  } else if (sourcePosition === 'bottom' && targetPosition === 'top') {
    return `M ${source.x},${source.y} L ${source.x},${midY} L ${target.x},${midY} L ${target.x},${target.y}`;
  }

  // 默认使用贝塞尔曲线
  return calculateConnectionPath({ source, target, sourcePosition, targetPosition });
}

/**
 * 计算智能路径（避障）
 */
export function calculateSmartPath(
  source: Point,
  target: Point,
  obstacles: { x: number; y: number; width: number; height: number }[]
): string {
  // 简化版本，实际应用中可以实现A*算法
  // 这里暂时返回贝塞尔曲线
  return calculateConnectionPath({ source, target });
}