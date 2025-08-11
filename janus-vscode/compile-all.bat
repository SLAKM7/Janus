@echo off
echo Compiling Janus VSCode Extension...

echo Step 1: Building webview UI...
cd webview-ui
call npm run build
if %errorlevel% neq 0 (
    echo Failed to build webview
    exit /b 1
)

echo Step 2: Compiling TypeScript extension...
cd ..
call npx tsc -p ./
if %errorlevel% neq 0 (
    echo Failed to compile TypeScript
    exit /b 1
)

echo.
echo ==========================================
echo Compilation completed successfully!
echo ==========================================
echo.
echo FIXES APPLIED:
echo 1. Theme saving now works properly
echo 2. Settings loading/persistence fixed  
echo 3. Add template modal positioning improved
echo 4. Settings now reload from JSON file on open
echo 5. Modal scroll locking and positioning enhanced
echo 6. Modal overlay now covers entire viewport properly
echo 7. Node creation uses category-based directories
echo 8. Template generation with category support
echo 9. Added debugging logs for template generation
echo 10. Updated templates to support category packages
echo 11. Created template configuration guide
echo 12. Fixed node definition filename to use node name
echo 13. Enhanced error messages for template configuration
echo 14. Added troubleshooting guide
echo.
echo NEXT STEPS:
echo 1. Press Ctrl+Shift+P and run "Developer: Reload Window"
echo 2. Check TEMPLATE_CONFIGURATION.md for setup guide
echo 3. Create .vscode/janus-settings.json in YOUR WORKSPACE ROOT
echo 4. Configure templatePaths with category support
echo 5. Test node creation - check console for debug info
echo 3. Test add template modal positioning
echo.
pause