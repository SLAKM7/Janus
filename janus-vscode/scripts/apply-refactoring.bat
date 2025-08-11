@echo off
echo === 应用组件重构 ===
echo.

cd webview-ui\src\components

REM 备份原始文件
echo [1/3] 备份原始文件...
if not exist "..\..\..\backup" mkdir "..\..\..\backup"
if not exist "..\..\..\backup\organisms" mkdir "..\..\..\backup\organisms"

copy organisms\panels\CreateNodePanel\CreateNodePanel.tsx ..\..\..\backup\organisms\CreateNodePanel.tsx.bak 2>nul
copy organisms\panels\SettingsPanel\SettingsPanel.tsx ..\..\..\backup\organisms\SettingsPanel.tsx.bak 2>nul
copy organisms\panels\NodeDetailsPanel\NodeDetailsPanel.tsx ..\..\..\backup\organisms\NodeDetailsPanel.tsx.bak 2>nul

REM 应用重构后的文件
echo [2/3] 应用重构后的组件...

REM CreateNodePanel
if exist "organisms\panels\CreateNodePanel\CreateNodePanel.refactored.tsx" (
    move /Y organisms\panels\CreateNodePanel\CreateNodePanel.tsx organisms\panels\CreateNodePanel\CreateNodePanel.old.tsx 2>nul
    move /Y organisms\panels\CreateNodePanel\CreateNodePanel.refactored.tsx organisms\panels\CreateNodePanel\CreateNodePanel.tsx
    copy /Y organisms\panels\CreateNodePanel\CreateNodePanel.new.css organisms\panels\CreateNodePanel\CreateNodePanel.css 2>nul
    echo   [✓] CreateNodePanel 重构完成
)

REM SettingsPanel
if exist "organisms\panels\SettingsPanel\SettingsPanel.refactored.tsx" (
    move /Y organisms\panels\SettingsPanel\SettingsPanel.tsx organisms\panels\SettingsPanel\SettingsPanel.old.tsx 2>nul
    move /Y organisms\panels\SettingsPanel\SettingsPanel.refactored.tsx organisms\panels\SettingsPanel\SettingsPanel.tsx
    echo   [✓] SettingsPanel 重构完成
)

REM NodeDetailsPanel
if exist "organisms\panels\NodeDetailsPanel\NodeDetailsPanel.refactored.tsx" (
    move /Y organisms\panels\NodeDetailsPanel\NodeDetailsPanel.tsx organisms\panels\NodeDetailsPanel\NodeDetailsPanel.old.tsx 2>nul
    move /Y organisms\panels\NodeDetailsPanel\NodeDetailsPanel.refactored.tsx organisms\panels\NodeDetailsPanel\NodeDetailsPanel.tsx
    copy /Y organisms\panels\NodeDetailsPanel\NodeDetailsPanel.new.css organisms\panels\NodeDetailsPanel\NodeDetailsPanel.css 2>nul
    echo   [✓] NodeDetailsPanel 重构完成
)

REM 创建atoms的index文件
echo [3/3] 创建导出文件...
echo export { Button } from './Button/Button'; > atoms\index.ts
echo export { Input } from './Input/Input'; >> atoms\index.ts
echo export { Icon } from './Icon/Icon'; >> atoms\index.ts
echo export { Select } from './Select/Select'; >> atoms\index.ts
echo   [✓] atoms/index.ts 创建完成

cd ..\..\..

echo.
echo === 重构完成 ===
echo.
echo 下一步：
echo 1. 运行 npm run compile 编译项目
echo 2. 测试所有Panel功能是否正常
echo 3. 如需回滚，使用 backup 目录中的文件
echo.
pause