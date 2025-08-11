/**
 * Utility functions for positioning elements within viewport boundaries
 */

export interface Position {
  x: number;
  y: number;
}

export interface Dimensions {
  width: number;
  height: number;
}

/**
 * Calculate the best position for a popup/menu to ensure it stays within viewport
 * @param desiredPos - The desired position (usually mouse position)
 * @param elementSize - The size of the element to position
 * @param viewportSize - The viewport dimensions
 * @param padding - Optional padding from viewport edges (default: 10)
 * @returns Adjusted position that keeps element within viewport
 */
export function getConstrainedPosition(
  desiredPos: Position,
  elementSize: Dimensions,
  viewportSize: Dimensions = {
    width: window.innerWidth,
    height: window.innerHeight
  },
  padding: number = 10
): Position {
  let { x, y } = desiredPos;
  
  // Check right boundary
  if (x + elementSize.width + padding > viewportSize.width) {
    // Try to position to the left of the cursor
    x = Math.max(padding, desiredPos.x - elementSize.width);
    
    // If still doesn't fit, align with right edge
    if (x + elementSize.width + padding > viewportSize.width) {
      x = viewportSize.width - elementSize.width - padding;
    }
  }
  
  // Check left boundary
  if (x < padding) {
    x = padding;
  }
  
  // Check bottom boundary
  if (y + elementSize.height + padding > viewportSize.height) {
    // Try to position above the cursor
    y = Math.max(padding, desiredPos.y - elementSize.height);
    
    // If still doesn't fit, align with bottom edge
    if (y + elementSize.height + padding > viewportSize.height) {
      y = viewportSize.height - elementSize.height - padding;
    }
  }
  
  // Check top boundary
  if (y < padding) {
    y = padding;
  }
  
  return { x, y };
}

/**
 * Calculate position for a submenu relative to its parent menu item
 * @param parentPos - Position of the parent menu
 * @param parentItemRect - Rectangle of the specific menu item
 * @param submenuSize - Size of the submenu
 * @param viewportSize - The viewport dimensions
 * @returns Best position for the submenu
 */
export function getSubmenuPosition(
  parentPos: Position,
  parentItemRect: DOMRect,
  submenuSize: Dimensions,
  viewportSize: Dimensions = {
    width: window.innerWidth,
    height: window.innerHeight
  }
): Position {
  // Default: position to the right of parent item
  let x = parentItemRect.right;
  let y = parentItemRect.top;
  
  // If submenu would go off right edge, position to the left of parent
  if (x + submenuSize.width > viewportSize.width - 10) {
    x = parentItemRect.left - submenuSize.width;
  }
  
  // If submenu would go off bottom edge, adjust vertical position
  if (y + submenuSize.height > viewportSize.height - 10) {
    y = Math.max(10, viewportSize.height - submenuSize.height - 10);
  }
  
  // Ensure minimum distance from edges
  x = Math.max(10, Math.min(x, viewportSize.width - submenuSize.width - 10));
  y = Math.max(10, y);
  
  return { x, y };
}

/**
 * Get the maximum available space in each direction from a point
 * @param point - The reference point
 * @param viewportSize - The viewport dimensions
 * @returns Available space in each direction
 */
export function getAvailableSpace(
  point: Position,
  viewportSize: Dimensions = {
    width: window.innerWidth,
    height: window.innerHeight
  }
) {
  return {
    top: point.y,
    right: viewportSize.width - point.x,
    bottom: viewportSize.height - point.y,
    left: point.x
  };
}

/**
 * Determine the best direction to open a popup based on available space
 * @param anchor - The anchor point
 * @param size - The popup size
 * @param viewportSize - The viewport dimensions
 * @returns The best direction to open
 */
export function getBestPopupDirection(
  anchor: Position,
  size: Dimensions,
  viewportSize: Dimensions = {
    width: window.innerWidth,
    height: window.innerHeight
  }
): 'top' | 'right' | 'bottom' | 'left' {
  const space = getAvailableSpace(anchor, viewportSize);
  
  // Check which directions have enough space
  const canFit = {
    top: space.top >= size.height,
    right: space.right >= size.width,
    bottom: space.bottom >= size.height,
    left: space.left >= size.width
  };
  
  // Prefer bottom-right (most natural for context menus)
  if (canFit.bottom && canFit.right) return 'bottom';
  if (canFit.bottom && canFit.left) return 'bottom';
  if (canFit.top && canFit.right) return 'top';
  if (canFit.top && canFit.left) return 'top';
  
  // Fallback to any available direction
  if (canFit.bottom) return 'bottom';
  if (canFit.right) return 'right';
  if (canFit.top) return 'top';
  if (canFit.left) return 'left';
  
  // Default if no perfect fit
  return 'bottom';
}