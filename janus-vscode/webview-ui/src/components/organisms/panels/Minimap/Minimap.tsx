import React, { useMemo, useRef, useCallback } from 'react';
import { CANVAS_CONFIG } from '@/constants/CanvasConstants';
import { Node } from '@/types';
import './Minimap.css';

interface MinimapProps {
    nodes: Node[];
    canvasPosition: { x: number; y: number };
    canvasScale: number;
    onViewportMove: (position: { x: number; y: number }) => void;
    containerWidth?: number;
    containerHeight?: number;
}

export const Minimap: React.FC<MinimapProps> = ({
    nodes,
    canvasPosition,
    canvasScale,
    onViewportMove,
    containerWidth = 800,
    containerHeight = 600
}) => {
    const minimapRef = useRef<HTMLDivElement>(null);
    const isDraggingRef = useRef(false);

    // Canvas-workspace实际尺寸常量
    const CANVAS_WORKSPACE_WIDTH = CANVAS_CONFIG.WORKSPACE.WIDTH;
    const CANVAS_WORKSPACE_HEIGHT = CANVAS_CONFIG.WORKSPACE.HEIGHT;

    // 缩略图边界 - 固定为canvas-workspace实际大小
    const bounds = useMemo(() => {
        // 始终显示完整的canvas-workspace区域
        return { minX: 0, minY: 0, maxX: CANVAS_WORKSPACE_WIDTH, maxY: CANVAS_WORKSPACE_HEIGHT, width: CANVAS_WORKSPACE_WIDTH, height: CANVAS_WORKSPACE_HEIGHT };
    }, [CANVAS_WORKSPACE_WIDTH, CANVAS_WORKSPACE_HEIGHT]);

    // Minimap dimensions
    const minimapWidth = 200;
    const minimapHeight = 150;

    // Calculate scale factor
    const scaleX = bounds.width > 0 ? minimapWidth / bounds.width : 1;
    const scaleY = bounds.height > 0 ? minimapHeight / bounds.height : 1;
    const minimapScale = Math.min(scaleX, scaleY);

    // Convert canvas coordinates to minimap coordinates
    const toMinimapCoords = useCallback((x: number, y: number) => {
        return {
            x: (x - bounds.minX) * minimapScale,
            y: (y - bounds.minY) * minimapScale
        };
    }, [bounds, minimapScale]);

    // Convert minimap coordinates to canvas coordinates
    const fromMinimapCoords = useCallback((x: number, y: number) => {
        return {
            x: x / minimapScale + bounds.minX,
            y: y / minimapScale + bounds.minY
        };
    }, [bounds, minimapScale]);

    // 计算视口矩形在缩略图中的位置
    const viewportRect = useMemo(() => {
        // canvas-workspace在容器中的实际位置是居中的：
        // left: 50%, top: 50%, marginLeft: -2000px, marginTop: -1500px
        // 这意味着canvas-workspace的左上角在容器中的位置是：
        // x = containerWidth/2 - CANVAS_WORKSPACE_WIDTH/2
        // y = containerHeight/2 - CANVAS_WORKSPACE_HEIGHT/2
        
        const workspaceLeftInContainer = containerWidth / 2 - CANVAS_WORKSPACE_WIDTH / 2;
        const workspaceTopInContainer = containerHeight / 2 - CANVAS_WORKSPACE_HEIGHT / 2;
        
        // 考虑canvas的transform: translate(canvasPosition.x, canvasPosition.y) scale(canvasScale)
        // canvas-workspace在容器中的实际位置
        const actualWorkspaceLeft = workspaceLeftInContainer + canvasPosition.x;
        const actualWorkspaceTop = workspaceTopInContainer + canvasPosition.y;
        
        // 视口边界（容器的可见区域）
        const viewportLeft = 0;
        const viewportTop = 0;
        const viewportRight = containerWidth;
        const viewportBottom = containerHeight;
        
        // 计算视口与canvas-workspace的交集在canvas-workspace坐标系中的位置
        // 从容器坐标转换到canvas-workspace坐标
        const canvasViewportLeft = (viewportLeft - actualWorkspaceLeft) / canvasScale;
        const canvasViewportTop = (viewportTop - actualWorkspaceTop) / canvasScale;
        const canvasViewportRight = (viewportRight - actualWorkspaceLeft) / canvasScale;
        const canvasViewportBottom = (viewportBottom - actualWorkspaceTop) / canvasScale;
        
        // 限制在canvas-workspace边界内
        const clampedLeft = Math.max(0, Math.min(CANVAS_WORKSPACE_WIDTH, canvasViewportLeft));
        const clampedTop = Math.max(0, Math.min(CANVAS_WORKSPACE_HEIGHT, canvasViewportTop));
        const clampedRight = Math.max(0, Math.min(CANVAS_WORKSPACE_WIDTH, canvasViewportRight));
        const clampedBottom = Math.max(0, Math.min(CANVAS_WORKSPACE_HEIGHT, canvasViewportBottom));

        // 转换到缩略图坐标
        const topLeft = toMinimapCoords(clampedLeft, clampedTop);
        const bottomRight = toMinimapCoords(clampedRight, clampedBottom);

        const result = {
            x: topLeft.x,
            y: topLeft.y,
            width: Math.max(0, bottomRight.x - topLeft.x),
            height: Math.max(0, bottomRight.y - topLeft.y)
        };

        return result;
    }, [canvasPosition, canvasScale, toMinimapCoords, containerWidth, containerHeight, CANVAS_WORKSPACE_WIDTH, CANVAS_WORKSPACE_HEIGHT]);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        isDraggingRef.current = true;

        const handleMouseMove = (e: MouseEvent) => {
            if (!isDraggingRef.current || !minimapRef.current) return;

            const rect = minimapRef.current.getBoundingClientRect();
            const minimapX = e.clientX - rect.left;
            const minimapY = e.clientY - rect.top;

            const canvasCoords = fromMinimapCoords(minimapX, minimapY);
            
            // Canvas-workspace居中偏移
            const workspaceOffsetX = CANVAS_WORKSPACE_WIDTH / 2;
            const workspaceOffsetY = CANVAS_WORKSPACE_HEIGHT / 2;
            
            // 计算新的canvas位置，使得指定的canvas坐标点显示在视口中心
            const newPosition = {
                x: containerWidth / 2 - (canvasCoords.x - workspaceOffsetX) * canvasScale,
                y: containerHeight / 2 - (canvasCoords.y - workspaceOffsetY) * canvasScale
            };

            onViewportMove(newPosition);
        };

        const handleMouseUp = () => {
            isDraggingRef.current = false;
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        // Handle initial click
        const rect = minimapRef.current?.getBoundingClientRect();
        if (rect) {
            const minimapX = e.clientX - rect.left;
            const minimapY = e.clientY - rect.top;
            const canvasCoords = fromMinimapCoords(minimapX, minimapY);
            
            // Canvas-workspace居中偏移
            const workspaceOffsetX = CANVAS_WORKSPACE_WIDTH / 2;
            const workspaceOffsetY = CANVAS_WORKSPACE_HEIGHT / 2;
            
            const newPosition = {
                x: containerWidth / 2 - (canvasCoords.x - workspaceOffsetX) * canvasScale,
                y: containerHeight / 2 - (canvasCoords.y - workspaceOffsetY) * canvasScale
            };

            onViewportMove(newPosition);
        }
    }, [fromMinimapCoords, canvasScale, onViewportMove, containerWidth, containerHeight, CANVAS_WORKSPACE_WIDTH, CANVAS_WORKSPACE_HEIGHT]);

    return (
        <div className="minimap-container">
            <div
                ref={minimapRef}
                className="minimap"
                style={{
                    width: minimapWidth,
                    height: minimapHeight
                }}
                onMouseDown={handleMouseDown}
            >
                {/* Render nodes */}
                {nodes.map(node => {
                    const minimapPos = toMinimapCoords(node.position.x, node.position.y);
                    const nodeWidth = 200 * minimapScale;
                    const nodeHeight = 80 * minimapScale;

                    return (
                        <div
                            key={node.id}
                            className="minimap-node"
                            style={{
                                left: minimapPos.x,
                                top: minimapPos.y,
                                width: nodeWidth,
                                height: nodeHeight
                            }}
                        />
                    );
                })}

                {/* Render viewport */}
                <div
                    className="minimap-viewport"
                    style={{
                        left: Math.max(0, viewportRect.x),
                        top: Math.max(0, viewportRect.y),
                        width: Math.min(minimapWidth - Math.max(0, viewportRect.x), viewportRect.width),
                        height: Math.min(minimapHeight - Math.max(0, viewportRect.y), viewportRect.height)
                    }}
                />
            </div>
        </div>
    );
};