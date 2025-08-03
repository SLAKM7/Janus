@echo off
echo Deleting redundant files...

echo Deleting Canvas layer redundant components...
del "webview-ui\src\components\Canvas\layers\NodeLayer.tsx" 2>nul
del "webview-ui\src\components\Canvas\layers\NodeLayerDebug.tsx" 2>nul
del "webview-ui\src\components\Canvas\layers\NodeLayerFixed.tsx" 2>nul

echo Deleting compiled JS files (will be regenerated)...
del "webview-ui\src\App.js" 2>nul
del "webview-ui\src\App.js.map" 2>nul
del "webview-ui\src\index.js" 2>nul
del "webview-ui\src\index.js.map" 2>nul
del "webview-ui\src\icons.js" 2>nul
del "webview-ui\src\icons.js.map" 2>nul
del "webview-ui\src\vscode.js" 2>nul
del "webview-ui\src\vscode.js.map" 2>nul

echo Deleting old Canvas components...
del "webview-ui\src\features\canvas\components\Canvas.tsx" 2>nul
del "webview-ui\src\features\canvas\components\CanvasV2.tsx" 2>nul

echo Deleting redundant hooks...
del "webview-ui\src\features\canvas\hooks\useCanvasInteraction.ts" 2>nul

echo Cleanup completed!
echo.
echo The following files have been deleted:
echo - Canvas layer components: NodeLayer.tsx, NodeLayerDebug.tsx, NodeLayerFixed.tsx
echo - Compiled JS files: App.js(.map), index.js(.map), icons.js(.map), vscode.js(.map)
echo - Old Canvas components: Canvas.tsx, CanvasV2.tsx
echo - Redundant hooks: useCanvasInteraction.ts
echo.
echo Kept files:
echo - NodeLayerSimple.tsx (as requested)
echo - useCanvasInteractionV2.ts (as requested)
pause