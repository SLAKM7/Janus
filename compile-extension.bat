@echo off
echo === 编译 Janus VSCode 扩展 ===
echo.

cd janus-vscode

echo [1/3] 安装依赖...
call npm install

echo.
echo [2/3] 编译 TypeScript 和 WebView...
call npm run compile

echo.
echo [3/3] 检查编译结果...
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
echo 2. 测试所有面板功能是否正常
echo.
pause