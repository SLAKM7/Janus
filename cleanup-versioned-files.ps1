# PowerShell script to clean up versioned and duplicate files in webview-ui
Write-Host "Cleaning up versioned and duplicate files in webview-ui..." -ForegroundColor Green

$filesToDelete = @(
    "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.old.tsx",
    "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.refactored.tsx", 
    "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.new.css",
    "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css",
    "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-new.css",
    "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-old.css.backup"
)

$deletedFiles = @()
$notFoundFiles = @()

foreach ($file in $filesToDelete) {
    if (Test-Path $file) {
        try {
            Remove-Item $file -Force
            $deletedFiles += $file
            Write-Host "✓ Deleted: $file" -ForegroundColor Yellow
        }
        catch {
            Write-Host "✗ Failed to delete: $file - $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    else {
        $notFoundFiles += $file
        Write-Host "- Not found: $file" -ForegroundColor Gray
    }
}

Write-Host "`nCleanup Summary:" -ForegroundColor Green
Write-Host "Files deleted: $($deletedFiles.Count)" -ForegroundColor Yellow
Write-Host "Files not found: $($notFoundFiles.Count)" -ForegroundColor Gray

if ($deletedFiles.Count -gt 0) {
    Write-Host "`nDeleted files:" -ForegroundColor Yellow
    $deletedFiles | ForEach-Object { Write-Host "  - $_" }
}

if ($notFoundFiles.Count -gt 0) {
    Write-Host "`nFiles not found:" -ForegroundColor Gray
    $notFoundFiles | ForEach-Object { Write-Host "  - $_" }
}

Write-Host "`nCleanup completed!" -ForegroundColor Green