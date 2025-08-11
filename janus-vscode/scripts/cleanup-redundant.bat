@echo off
echo === 清理Janus VSCode Extension冗余文件 ===
echo.

REM 删除整个 features/canvas 目录
echo 删除整个 features/canvas 目录...
if exist "webview-ui\src\features\canvas" (
    rmdir /s /q "webview-ui\src\features\canvas"
    echo   [删除] features/canvas 目录
)

REM 删除旧的 CanvasV2.tsx 文件
echo 删除旧的 CanvasV2.tsx 文件...
if exist "webview-ui\src\components\Canvas\CanvasV2.tsx" (
    del "webview-ui\src\components\Canvas\CanvasV2.tsx"
    echo   [删除] CanvasV2.tsx
)

REM 删除components/Canvas下的旧版层文件
echo 删除 components/Canvas/layers 下的旧版文件...
if exist "webview-ui\src\components\Canvas\LayeredCanvas.tsx" (
    del "webview-ui\src\components\Canvas\LayeredCanvas.tsx"
    echo   [删除] LayeredCanvas.tsx
)
if exist "webview-ui\src\components\Canvas\LayeredCanvas.css" (
    del "webview-ui\src\components\Canvas\LayeredCanvas.css"
    echo   [删除] LayeredCanvas.css
)
if exist "webview-ui\src\components\Canvas\layers\BackgroundLayer.tsx" (
    del "webview-ui\src\components\Canvas\layers\BackgroundLayer.tsx"
    echo   [删除] BackgroundLayer.tsx
)
if exist "webview-ui\src\components\Canvas\layers\ConnectionLayer.tsx" (
    del "webview-ui\src\components\Canvas\layers\ConnectionLayer.tsx"
    echo   [删除] ConnectionLayer.tsx
)
if exist "webview-ui\src\components\Canvas\layers\InteractionLayer.tsx" (
    del "webview-ui\src\components\Canvas\layers\InteractionLayer.tsx"
    echo   [删除] InteractionLayer.tsx
)
if exist "webview-ui\src\components\Canvas\layers\NodeLayer.tsx" (
    del "webview-ui\src\components\Canvas\layers\NodeLayer.tsx"
    echo   [删除] NodeLayer.tsx
)
if exist "webview-ui\src\components\Canvas\layers\UILayer.tsx" (
    del "webview-ui\src\components\Canvas\layers\UILayer.tsx"
    echo   [删除] UILayer.tsx
)

REM 删除未使用的hooks
echo 删除未使用的 hooks...
if exist "webview-ui\src\hooks\useCanvasInteractionV2.ts" (
    del "webview-ui\src\hooks\useCanvasInteractionV2.ts"
    echo   [删除] useCanvasInteractionV2.ts
)
if exist "webview-ui\src\hooks\useCanvasCache.ts" (
    del "webview-ui\src\hooks\useCanvasCache.ts"
    echo   [删除] useCanvasCache.ts
)

REM 删除重复的控制组件
echo 删除重复的控制组件...
if exist "webview-ui\src\components\organisms\panels\CanvasControls" (
    rmdir /s /q "webview-ui\src\components\organisms\panels\CanvasControls"
    echo   [删除] panels/CanvasControls 目录
)
if exist "webview-ui\src\components\organisms\controls\CanvasControls.tsx" (
    del "webview-ui\src\components\organisms\controls\CanvasControls.tsx"
    echo   [删除] controls/CanvasControls.tsx
)
if exist "webview-ui\src\components\organisms\controls\CanvasControls.css" (
    del "webview-ui\src\components\organisms\controls\CanvasControls.css"
    echo   [删除] controls/CanvasControls.css
)
if exist "webview-ui\src\components\organisms\canvas\CanvasContextMenu" (
    rmdir /s /q "webview-ui\src\components\organisms\canvas\CanvasContextMenu"
    echo   [删除] canvas/CanvasContextMenu 目录
)

echo.
echo === 清理完成 ===
echo 请运行 npm run compile 重新编译项目
pause