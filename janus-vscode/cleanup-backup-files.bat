@echo off
echo === 清理备份文件 ===
echo.

cd webview-ui\src\components\organisms\panels

echo 删除 CreateNodePanel 备份文件...
del /Q CreateNodePanel\*.old.tsx 2>nul
del /Q CreateNodePanel\*.refactored.tsx 2>nul
del /Q CreateNodePanel\*.new.css 2>nul

echo 删除 SettingsPanel 备份文件...
del /Q SettingsPanel\*.old.tsx 2>nul
del /Q SettingsPanel\*.refactored.tsx 2>nul
del /Q SettingsPanel\*.new.css 2>nul

echo 删除 NodeDetailsPanel 备份文件...
del /Q NodeDetailsPanel\*.old.tsx 2>nul
del /Q NodeDetailsPanel\*.refactored.tsx 2>nul
del /Q NodeDetailsPanel\*.new.css 2>nul

cd ..\..\..\..\..\

echo.
echo === 清理完成 ===
echo.
echo 现在可以重新运行编译：
echo npm run compile
echo.
pause