@echo off
echo Refactoring CSS files to use new theme system...

REM Backup old CSS files
echo Creating backups...
copy "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel.css" "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-old.css" 2>nul
copy "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.css" "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-old.css" 2>nul

REM Replace with new CSS files
echo Updating CSS files...
copy /Y "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-new.css" "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel.css" 2>nul
if exist "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css" (
    copy /Y "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css" "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.css" 2>nul
)

REM Clean up temporary files
echo Cleaning up...
del /f "webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-new.css" 2>nul
del /f "webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css" 2>nul

echo CSS refactoring completed!
echo Old files backed up as *-old.css