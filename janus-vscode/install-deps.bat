@echo off
echo === 安装 Janus VSCode 扩展依赖 ===
echo.

echo [1/3] 安装主项目依赖...
call npm install

echo.
echo [2/3] 安装 TypeScript 类型定义...
call npm install --save-dev @types/js-yaml

echo.
echo [3/3] 安装 WebView UI 依赖...
cd webview-ui
call npm install
cd ..

echo.
echo === 依赖安装完成 ===
echo.
echo 下一步：运行 npm run compile 编译项目
echo.
pause