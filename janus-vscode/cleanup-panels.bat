@echo off
echo Cleaning up redundant panel files...

REM Clean SettingsPanel
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel.old.tsx" 2>nul
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel.refactored.tsx" 2>nul
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelEnhanced.css" 2>nul
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelEnhanced.tsx" 2>nul
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelFixed.css" 2>nul
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelFixed.tsx" 2>nul
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelSimplified.css" 2>nul
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelSimplified.tsx" 2>nul
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelTest.tsx" 2>nul

REM Clean CreateNodePanel
del /f "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.old.tsx" 2>nul
del /f "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.refactored.tsx" 2>nul
del /f "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.new.css" 2>nul
del /f "webview-ui\src\components\organisms\panels\CreateNodePanel\NodeSelectorPanel.tsx" 2>nul

echo Cleanup completed!