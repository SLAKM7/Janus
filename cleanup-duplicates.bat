@echo off
echo Cleaning up duplicate and versioned files...
echo.

REM NodeDetailsPanel cleanup
if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.old.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.old.tsx"
    echo Deleted: NodeDetailsPanel.old.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.refactored.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.refactored.tsx"
    echo Deleted: NodeDetailsPanel.refactored.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.new.css" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel\NodeDetailsPanel.new.css"
    echo Deleted: NodeDetailsPanel.new.css
)

REM CreateNodePanel cleanup
if exist "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel-new.css"
    echo Deleted: CreateNodePanel-new.css
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.new.css" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.new.css"
    echo Deleted: CreateNodePanel.new.css
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.old.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.old.tsx"
    echo Deleted: CreateNodePanel.old.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.refactored.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel\CreateNodePanel.refactored.tsx"
    echo Deleted: CreateNodePanel.refactored.tsx
)

REM SettingsPanel cleanup
if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-new.css" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-new.css"
    echo Deleted: SettingsPanel-new.css
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-old.css.backup" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel-old.css.backup"
    echo Deleted: SettingsPanel-old.css.backup
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel.old.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel.old.tsx"
    echo Deleted: SettingsPanel.old.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel.refactored.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanel.refactored.tsx"
    echo Deleted: SettingsPanel.refactored.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelEnhanced.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelEnhanced.tsx"
    echo Deleted: SettingsPanelEnhanced.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelEnhanced.css" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel\SettingsPanelEnhanced.css"
    echo Deleted: SettingsPanelEnhanced.css
)

REM NodeSelectorPanel Enhanced versions cleanup
if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeSelectorPanel\NodeSelectorPanelEnhanced.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\NodeSelectorPanel\NodeSelectorPanelEnhanced.tsx"
    echo Deleted: NodeSelectorPanelEnhanced.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeSelectorPanel\NodeSelectorPanelEnhanced.css" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\NodeSelectorPanel\NodeSelectorPanelEnhanced.css"
    echo Deleted: NodeSelectorPanelEnhanced.css
)

REM Canvas Enhanced version cleanup (keeping the main Canvas.tsx)
if exist "janus-vscode\webview-ui\src\components\Canvas\CanvasEnhanced.tsx" (
    del "janus-vscode\webview-ui\src\components\Canvas\CanvasEnhanced.tsx"
    echo Deleted: CanvasEnhanced.tsx
)

REM LazyComponents backup cleanup
if exist "janus-vscode\webview-ui\src\components\LazyComponents.tsx.backup" (
    del "janus-vscode\webview-ui\src\components\LazyComponents.tsx.backup"
    echo Deleted: LazyComponents.tsx.backup
)
if exist "janus-vscode\webview-ui\src\components\LazyComponentsSafe.tsx" (
    del "janus-vscode\webview-ui\src\components\LazyComponentsSafe.tsx"
    echo Deleted: LazyComponentsSafe.tsx
)

REM Clean up old feature files that have been consolidated
if exist "janus-vscode\webview-ui\src\features\canvas\components\Canvas.tsx" (
    del "janus-vscode\webview-ui\src\features\canvas\components\Canvas.tsx"
    echo Deleted: features/canvas/components/Canvas.tsx
)
if exist "janus-vscode\webview-ui\src\features\canvas\components\CanvasV2.tsx" (
    del "janus-vscode\webview-ui\src\features\canvas\components\CanvasV2.tsx"
    echo Deleted: features/canvas/components/CanvasV2.tsx
)
if exist "janus-vscode\webview-ui\src\features\canvas\components\ContextMenu.tsx" (
    del "janus-vscode\webview-ui\src\features\canvas\components\ContextMenu.tsx"
    echo Deleted: features/canvas/components/ContextMenu.tsx
)
if exist "janus-vscode\webview-ui\src\features\canvas\components\Node.tsx" (
    del "janus-vscode\webview-ui\src\features\canvas\components\Node.tsx"
    echo Deleted: features/canvas/components/Node.tsx
)

REM Remove old hooks
if exist "janus-vscode\webview-ui\src\features\canvas\hooks\useCanvasInteraction.ts" (
    del "janus-vscode\webview-ui\src\features\canvas\hooks\useCanvasInteraction.ts"
    echo Deleted: features/canvas/hooks/useCanvasInteraction.ts
)
if exist "janus-vscode\webview-ui\src\features\canvas\hooks\useContextMenu.ts" (
    del "janus-vscode\webview-ui\src\features\canvas\hooks\useContextMenu.ts"
    echo Deleted: features/canvas/hooks/useContextMenu.ts
)

REM Remove old hooks from root hooks directory
if exist "janus-vscode\webview-ui\src\hooks\useCanvasCache.ts" (
    del "janus-vscode\webview-ui\src\hooks\useCanvasCache.ts"
    echo Deleted: hooks/useCanvasCache.ts
)
if exist "janus-vscode\webview-ui\src\hooks\useCanvasInteractionV2.ts" (
    del "janus-vscode\webview-ui\src\hooks\useCanvasInteractionV2.ts"
    echo Deleted: hooks/useCanvasInteractionV2.ts
)

REM Remove old test files
if exist "janus-vscode\webview-ui\src\services\BoundaryTest.ts" (
    del "janus-vscode\webview-ui\src\services\BoundaryTest.ts"
    echo Deleted: services/BoundaryTest.ts
)
if exist "janus-vscode\webview-ui\src\services\CanvasCoordinateService.test.manual.ts" (
    del "janus-vscode\webview-ui\src\services\CanvasCoordinateService.test.manual.ts"
    echo Deleted: services/CanvasCoordinateService.test.manual.ts
)

REM Remove deprecated/unused files
if exist "janus-vscode\webview-ui\src\App.tsx" (
    del "janus-vscode\webview-ui\src\App.tsx"
    echo Deleted: App.tsx (old root)
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\CreateNodePanel.tsx"
    echo Deleted: CreateNodePanel.tsx (old location)
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\NodeDetailsPanel.tsx"
    echo Deleted: NodeDetailsPanel.tsx (old location)
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\SettingsPanel.tsx"
    echo Deleted: SettingsPanel.tsx (old location)
)

REM Remove old atom components that have been refactored
if exist "janus-vscode\webview-ui\src\components\atoms\Button.tsx" (
    del "janus-vscode\webview-ui\src\components\atoms\Button.tsx"
    echo Deleted: atoms/Button.tsx
)
if exist "janus-vscode\webview-ui\src\components\atoms\Icon.tsx" (
    del "janus-vscode\webview-ui\src\components\atoms\Icon.tsx"
    echo Deleted: atoms/Icon.tsx
)
if exist "janus-vscode\webview-ui\src\components\atoms\Input.tsx" (
    del "janus-vscode\webview-ui\src\components\atoms\Input.tsx"
    echo Deleted: atoms/Input.tsx
)

REM Remove old Canvas files that were replaced
if exist "janus-vscode\webview-ui\src\components\Canvas\LayeredCanvas.tsx" (
    del "janus-vscode\webview-ui\src\components\Canvas\LayeredCanvas.tsx"
    echo Deleted: Canvas/LayeredCanvas.tsx
)
if exist "janus-vscode\webview-ui\src\components\Canvas\LayeredCanvas.css" (
    del "janus-vscode\webview-ui\src\components\Canvas\LayeredCanvas.css"
    echo Deleted: Canvas/LayeredCanvas.css
)

REM Remove old canvas layers that were replaced
if exist "janus-vscode\webview-ui\src\components\Canvas\layers\BackgroundLayer.tsx" (
    del "janus-vscode\webview-ui\src\components\Canvas\layers\BackgroundLayer.tsx"
    echo Deleted: Canvas/layers/BackgroundLayer.tsx
)
if exist "janus-vscode\webview-ui\src\components\Canvas\layers\ConnectionLayer.tsx" (
    del "janus-vscode\webview-ui\src\components\Canvas\layers\ConnectionLayer.tsx"
    echo Deleted: Canvas/layers/ConnectionLayer.tsx
)
if exist "janus-vscode\webview-ui\src\components\Canvas\layers\InteractionLayer.tsx" (
    del "janus-vscode\webview-ui\src\components\Canvas\layers\InteractionLayer.tsx"
    echo Deleted: Canvas/layers/InteractionLayer.tsx
)
if exist "janus-vscode\webview-ui\src\components\Canvas\layers\NodeLayer.tsx" (
    del "janus-vscode\webview-ui\src\components\Canvas\layers\NodeLayer.tsx"
    echo Deleted: Canvas/layers/NodeLayer.tsx
)
if exist "janus-vscode\webview-ui\src\components\Canvas\layers\UILayer.tsx" (
    del "janus-vscode\webview-ui\src\components\Canvas\layers\UILayer.tsx"
    echo Deleted: Canvas/layers/UILayer.tsx
)

REM Remove old controls
if exist "janus-vscode\webview-ui\src\components\organisms\controls\CanvasControls.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\controls\CanvasControls.tsx"
    echo Deleted: organisms/controls/CanvasControls.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\controls\CanvasControls.css" (
    del "janus-vscode\webview-ui\src\components\organisms\controls\CanvasControls.css"
    echo Deleted: organisms/controls/CanvasControls.css
)
if exist "janus-vscode\webview-ui\src\components\organisms\controls\Minimap.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\controls\Minimap.tsx"
    echo Deleted: organisms/controls/Minimap.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\controls\Minimap.css" (
    del "janus-vscode\webview-ui\src\components\organisms\controls\Minimap.css"
    echo Deleted: organisms/controls/Minimap.css
)

REM Remove old panels
if exist "janus-vscode\webview-ui\src\components\organisms\panels\CanvasControls\CanvasControls.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\CanvasControls\CanvasControls.tsx"
    echo Deleted: panels/CanvasControls/CanvasControls.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\panels\CanvasControls\CanvasControls.css" (
    del "janus-vscode\webview-ui\src\components\organisms\panels\CanvasControls\CanvasControls.css"
    echo Deleted: panels/CanvasControls/CanvasControls.css
)

REM Remove old canvas context menu
if exist "janus-vscode\webview-ui\src\components\organisms\canvas\CanvasContextMenu\CanvasContextMenu.tsx" (
    del "janus-vscode\webview-ui\src\components\organisms\canvas\CanvasContextMenu\CanvasContextMenu.tsx"
    echo Deleted: organisms/canvas/CanvasContextMenu/CanvasContextMenu.tsx
)
if exist "janus-vscode\webview-ui\src\components\organisms\canvas\CanvasContextMenu\CanvasContextMenu.css" (
    del "janus-vscode\webview-ui\src\components\organisms\canvas\CanvasContextMenu\CanvasContextMenu.css"
    echo Deleted: organisms/canvas/CanvasContextMenu/CanvasContextMenu.css
)

REM Clean up temporary and generated files
if exist "janus-vscode\src\webview\WorkflowDesignerPanel.ts.new" (
    del "janus-vscode\src\webview\WorkflowDesignerPanel.ts.new"
    echo Deleted: WorkflowDesignerPanel.ts.new
)

REM Clean up old workflow file
if exist "janus_engine\janus-workflow.json" (
    del "janus_engine\janus-workflow.json"
    echo Deleted: janus_engine/janus-workflow.json
)

echo.
echo Cleanup complete!
pause