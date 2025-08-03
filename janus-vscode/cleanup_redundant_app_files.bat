@echo off
echo Removing redundant App component files...

del "webview-ui\src\components\App\AppFinal.tsx"
del "webview-ui\src\components\App\AppSimple.tsx"
del "webview-ui\src\components\App\AppWithBasicCanvas.tsx"
del "webview-ui\src\components\App\AppSimple.tsx.bak"
del "webview-ui\src\App.tsx"

echo Cleanup completed.