# Cleanup Instructions for Versioned Files

## Files to Delete

The following versioned and duplicate files have been identified in the `janus-vscode/webview-ui` directory and should be deleted:

### NodeDetailsPanel Directory
- `janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.old.tsx`
- `janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.refactored.tsx`
- `janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.new.css`

### CreateNodePanel Directory  
- `janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css`

### SettingsPanel Directory
- `janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-new.css`
- `janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-old.css.backup`

## Cleanup Scripts Available

Two cleanup scripts have been created in the root directory:

1. **cleanup-versioned-files.bat** - Windows batch script
2. **cleanup-versioned-files.ps1** - PowerShell script (recommended)

### To run the PowerShell script:
```powershell
cd D:\project\Janus
.\cleanup-versioned-files.ps1
```

### To run the batch script:
```cmd
cd D:\project\Janus  
cleanup-versioned-files.bat
```

### Manual deletion:
If you prefer to delete files manually, use Windows Explorer or command line to delete the 6 files listed above.

## Files to Keep

The following are the current/active files that should **NOT** be deleted:
- `NodeDetailsPanel.tsx` (main component)
- `NodeDetailsPanel.css` (main styles)
- `CreateNodePanel.tsx` (main component)
- `CreateNodePanel.css` (main styles)
- `SettingsPanel.tsx` (main component)
- `SettingsPanel.css` (main styles)

## After Cleanup

Once cleanup is complete, you can delete these temporary files:
- `cleanup-versioned-files.bat`
- `cleanup-versioned-files.ps1`
- `CLEANUP_INSTRUCTIONS.md` (this file)