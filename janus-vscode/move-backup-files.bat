@echo off
echo === 移动备份文件到备份目录 ===
echo.

cd webview-ui

if not exist backup mkdir backup
if not exist backup\organisms mkdir backup\organisms

echo 移动 CreateNodePanel 备份文件...
move /Y src\components\organisms\panels\CreateNodePanel\*.old.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\CreateNodePanel\*.refactored.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\CreateNodePanel\*.new.css backup\organisms\ 2>nul

echo 移动 SettingsPanel 备份文件...
move /Y src\components\organisms\panels\SettingsPanel\*.old.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\SettingsPanel\*.refactored.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\SettingsPanel\*.new.css backup\organisms\ 2>nul

echo 移动 NodeDetailsPanel 备份文件...
move /Y src\components\organisms\panels\NodeDetailsPanel\*.old.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\NodeDetailsPanel\*.refactored.tsx backup\organisms\ 2>nul
move /Y src\components\organisms\panels\NodeDetailsPanel\*.new.css backup\organisms\ 2>nul

cd ..

echo.
echo === 移动完成 ===
echo 备份文件已移动到 webview-ui\backup 目录
echo.
echo 现在可以重新运行编译：
echo npm run compile
echo.
pause