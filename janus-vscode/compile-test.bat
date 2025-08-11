@echo off
echo === 编译测试 Janus VSCode 扩展 ===
echo.

cd webview-ui

echo [1/2] 编译 WebView UI...
call npm run build

cd ..

echo.
echo [2/2] 编译 TypeScript...
call npx tsc --noEmit

echo.
echo === 编译测试完成 ===
echo.
echo 如果没有错误，运行以下命令完整编译：
echo npm run compile
echo.
pause