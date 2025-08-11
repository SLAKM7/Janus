@echo off
echo === Janus VSCode 扩展编译工具 ===
echo.

echo [1/4] 移动备份文件...
cd webview-ui
if not exist backup mkdir backup
if not exist backup\organisms mkdir backup\organisms

REM 移动所有备份文件
move /Y src\components\organisms\panels\CreateNodePanel\*.old.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\CreateNodePanel\*.refactored.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\CreateNodePanel\*.new.css backup\organisms\ 2>nul
move /Y src\components\organisms\panels\SettingsPanel\*.old.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\SettingsPanel\*.refactored.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\SettingsPanel\*.new.css backup\organisms\ 2>nul
move /Y src\components\organisms\panels\NodeDetailsPanel\*.old.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\NodeDetailsPanel\*.refactored.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\NodeDetailsPanel\*.new.css backup\organisms\ 2>nul

cd ..

echo   [✓] 备份文件已移动到 backup 目录
echo.

echo [2/4] 安装依赖...
call npm install --silent
echo   [✓] 依赖安装完成
echo.

echo [3/4] 编译项目...
call npm run compile
echo.

echo [4/4] 检查编译结果...
if exist "out\extension.js" (
    echo   [✓] Extension 编译成功
) else (
    echo   [✗] Extension 编译失败
)

if exist "webview-ui\dist\bundle.js" (
    echo   [✓] WebView UI 编译成功
) else (
    echo   [✗] WebView UI 编译失败
)

echo.
echo === 编译完成 ===
echo.
echo 下一步：
echo 1. 在 VSCode 中按 F5 启动调试
echo 2. 测试重构后的面板功能：
echo    - CreateNodePanel（创建节点）
echo    - SettingsPanel（设置面板）
echo    - NodeDetailsPanel（节点详情）
echo.
pause