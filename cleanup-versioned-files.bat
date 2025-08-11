@echo off
echo Cleaning up versioned and duplicate files in webview-ui...

echo Deleting NodeDetailsPanel versioned files...
if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.old.tsx" (
    del /f "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.old.tsx"
    echo Deleted NodeDetailsPanel.old.tsx
)

if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.refactored.tsx" (
    del /f "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.refactored.tsx"
    echo Deleted NodeDetailsPanel.refactored.tsx
)

if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.new.css" (
    del /f "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.new.css"
    echo Deleted NodeDetailsPanel.new.css
)

echo Deleting CreateNodePanel versioned files...
if exist "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css" (
    del /f "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css"
    echo Deleted CreateNodePanel-new.css
)

echo Deleting SettingsPanel versioned files...
if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-new.css" (
    del /f "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-new.css"
    echo Deleted SettingsPanel-new.css
)

if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-old.css.backup" (
    del /f "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-old.css.backup"
    echo Deleted SettingsPanel-old.css.backup
)

echo Cleanup completed!
pause