@echo off
echo Deleting redundant test and backup files...

if exist "webview-ui\src\components\App\AppFinal.tsx" (
    del "webview-ui\src\components\App\AppFinal.tsx"
    echo Deleted AppFinal.tsx
) else (
    echo AppFinal.tsx not found
)

if exist "webview-ui\src\components\App\AppSimple.tsx" (
    del "webview-ui\src\components\App\AppSimple.tsx"
    echo Deleted AppSimple.tsx
) else (
    echo AppSimple.tsx not found
)

if exist "webview-ui\src\components\App\AppSimple.tsx.bak" (
    del "webview-ui\src\components\App\AppSimple.tsx.bak"
    echo Deleted AppSimple.tsx.bak
) else (
    echo AppSimple.tsx.bak not found
)

if exist "webview-ui\src\components\App\AppWithBasicCanvas.tsx" (
    del "webview-ui\src\components\App\AppWithBasicCanvas.tsx"
    echo Deleted AppWithBasicCanvas.tsx
) else (
    echo AppWithBasicCanvas.tsx not found
)

if exist "webview-ui\src\components\App\AppWithLayeredCanvas.tsx" (
    del "webview-ui\src\components\App\AppWithLayeredCanvas.tsx"
    echo Deleted AppWithLayeredCanvas.tsx
) else (
    echo AppWithLayeredCanvas.tsx not found
)

if exist "webview-ui\src\components\App\AppWithSafeLazy.tsx" (
    del "webview-ui\src\components\App\AppWithSafeLazy.tsx"
    echo Deleted AppWithSafeLazy.tsx
) else (
    echo AppWithSafeLazy.tsx not found
)

if exist "webview-ui\src\App.tsx" (
    del "webview-ui\src\App.tsx"
    echo Deleted top-level App.tsx
) else (
    echo Top-level App.tsx not found
)

if exist "webview-ui\src\components\LazyComponents.tsx.backup" (
    del "webview-ui\src\components\LazyComponents.tsx.backup"
    echo Deleted LazyComponents.tsx.backup
) else (
    echo LazyComponents.tsx.backup not found
)

if exist "webview-ui\src\components\LazyComponentsSafe.tsx" (
    del "webview-ui\src\components\LazyComponentsSafe.tsx"
    echo Deleted LazyComponentsSafe.tsx
) else (
    echo LazyComponentsSafe.tsx not found
)

echo Cleanup completed!
pause