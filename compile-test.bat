@echo off
echo Testing TypeScript compilation...
cd janus-vscode\webview-ui
call npm run build
echo.
echo Build completed. Check for errors above.
pause