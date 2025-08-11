@echo off
echo === 完整清理Janus VSCode Extension冗余文件 ===
echo.
echo 开始时间: %date% %time%
echo ================================================
echo.

REM ==================== Canvas相关清理 ====================
echo [1/5] 清理Canvas相关冗余文件...
echo.

REM 删除整个 features/canvas 目录
if exist "webview-ui\src\features\canvas" (
    rmdir /s /q "webview-ui\src\features\canvas"
    echo   [删除] features/canvas 目录
)

REM 删除旧的 CanvasV2.tsx 文件
if exist "webview-ui\src\components\Canvas\CanvasV2.tsx" (
    del "webview-ui\src\components\Canvas\CanvasV2.tsx"
    echo   [删除] CanvasV2.tsx
)

REM 删除LayeredCanvas相关文件
if exist "webview-ui\src\components\Canvas\LayeredCanvas.tsx" (
    del "webview-ui\src\components\Canvas\LayeredCanvas.tsx"
    echo   [删除] LayeredCanvas.tsx
)
if exist "webview-ui\src\components\Canvas\LayeredCanvas.css" (
    del "webview-ui\src\components\Canvas\LayeredCanvas.css"
    echo   [删除] LayeredCanvas.css
)

REM 删除旧版layers
set "layers=BackgroundLayer ConnectionLayer InteractionLayer NodeLayer UILayer"
for %%L in (%layers%) do (
    if exist "webview-ui\src\components\Canvas\layers\%%L.tsx" (
        del "webview-ui\src\components\Canvas\layers\%%L.tsx"
        echo   [删除] %%L.tsx
    )
)

REM ==================== 重复组件清理 ====================
echo.
echo [2/5] 清理重复的Atom组件...
echo.

REM 删除根目录下的重复atom组件
if exist "webview-ui\src\components\atoms\Button.tsx" (
    del "webview-ui\src\components\atoms\Button.tsx"
    echo   [删除] atoms/Button.tsx - 使用Button/Button.tsx
)
if exist "webview-ui\src\components\atoms\Input.tsx" (
    del "webview-ui\src\components\atoms\Input.tsx"
    echo   [删除] atoms/Input.tsx - 使用Input/Input.tsx
)
if exist "webview-ui\src\components\atoms\Icon.tsx" (
    del "webview-ui\src\components\atoms\Icon.tsx"
    echo   [删除] atoms/Icon.tsx - 使用Icon/Icon.tsx
)

REM 删除重复的panel组件
if exist "webview-ui\src\components\organisms\panels\NodeDetailsPanel.tsx" (
    del "webview-ui\src\components\organisms\panels\NodeDetailsPanel.tsx"
    echo   [删除] panels/NodeDetailsPanel.tsx - 使用NodeDetailsPanel/NodeDetailsPanel.tsx
)
if exist "webview-ui\src\components\organisms\panels\CreateNodePanel.tsx" (
    del "webview-ui\src\components\organisms\panels\CreateNodePanel.tsx"
    echo   [删除] panels/CreateNodePanel.tsx - 使用CreateNodePanel/CreateNodePanel.tsx
)
if exist "webview-ui\src\components\organisms\panels\SettingsPanel.tsx" (
    del "webview-ui\src\components\organisms\panels\SettingsPanel.tsx"
    echo   [删除] panels/SettingsPanel.tsx - 使用SettingsPanel/SettingsPanel.tsx
)

REM ==================== 未使用的Hooks清理 ====================
echo.
echo [3/5] 清理未使用的Hooks...
echo.

if exist "webview-ui\src\hooks\useCanvasInteractionV2.ts" (
    del "webview-ui\src\hooks\useCanvasInteractionV2.ts"
    echo   [删除] useCanvasInteractionV2.ts
)
if exist "webview-ui\src\hooks\useCanvasCache.ts" (
    del "webview-ui\src\hooks\useCanvasCache.ts"
    echo   [删除] useCanvasCache.ts
)

REM ==================== 重复的控制组件清理 ====================
echo.
echo [4/5] 清理重复的控制组件...
echo.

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
if exist "webview-ui\src\components\organisms\controls\Minimap.tsx" (
    del "webview-ui\src\components\organisms\controls\Minimap.tsx"
    echo   [删除] controls/Minimap.tsx
)
if exist "webview-ui\src\components\organisms\controls\Minimap.css" (
    del "webview-ui\src\components\organisms\controls\Minimap.css"
    echo   [删除] controls/Minimap.css
)
if exist "webview-ui\src\components\organisms\canvas\CanvasContextMenu" (
    rmdir /s /q "webview-ui\src\components\organisms\canvas\CanvasContextMenu"
    echo   [删除] canvas/CanvasContextMenu 目录
)

REM ==================== 测试和临时文件清理 ====================
echo.
echo [5/5] 清理测试和临时文件...
echo.

REM 删除manual测试文件
if exist "webview-ui\src\services\CanvasCoordinateService.test.manual.ts" (
    del "webview-ui\src\services\CanvasCoordinateService.test.manual.ts"
    echo   [删除] CanvasCoordinateService.test.manual.ts
)
if exist "webview-ui\src\services\ConnectionValidationService.test.manual.ts" (
    del "webview-ui\src\services\ConnectionValidationService.test.manual.ts"
    echo   [删除] ConnectionValidationService.test.manual.ts
)

REM 删除测试文件BoundaryTest.ts
if exist "webview-ui\src\services\BoundaryTest.ts" (
    del "webview-ui\src\services\BoundaryTest.ts"
    echo   [删除] BoundaryTest.ts
)

REM 删除根目录的旧批处理文件
cd ..
if exist "cleanup-canvas-redundant.bat" (
    del "cleanup-canvas-redundant.bat"
    echo   [删除] 根目录的cleanup-canvas-redundant.bat
)
if exist "compile-extension.bat" (
    del "compile-extension.bat"
    echo   [删除] compile-extension.bat
)
cd janus-vscode

echo.
echo ================================================
echo === 清理完成 ===
echo 结束时间: %date% %time%
echo.
echo 下一步：
echo 1. 运行 npm run compile 重新编译项目
echo 2. 在VSCode中按F5测试扩展功能
echo.
pause