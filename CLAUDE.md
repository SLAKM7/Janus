# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Janus is a dual-state AI workflow development and execution engine with both Go-based execution engine and VSCode extension for visual workflow design. The system bridges visual workflow design with high-performance Go execution, providing development flexibility and production efficiency.

## Build and Development Commands

### Root Project
- `npm install` - Install root dependencies (Handlebars templates)

### Go Engine (janus_engine/)
- `go mod tidy` - Update Go dependencies
- `go build -o janus.exe ./cmd/janus` - Build production executable
- `go run ./cmd/janus/ -workflow ../sample-workflow.json` - Run workflow in development
- `go run -tags=dev ./cmd/janus/` - Development mode with interpreter support

### VSCode Extension (janus-vscode/)
- `npm run install-webview` - Install webview UI dependencies
- `npm run compile` - Compile TypeScript and build webview
- `npm run build-webview` - Build webview UI only  
- `npm run watch` - Watch TypeScript files for changes
- `npm run lint` - Run ESLint on TypeScript files
- `npm run test` - Run tests

### WebView UI (janus-vscode/webview-ui/)
- `npm start` - Development build with watch mode
- `npm run build` - Production build

## Architecture Overview

### Dual-State Execution System
- **Development Mode**: Uses Go interpreter (Yaegi/Mock) for instant feedback and code hot-reloading
- **Production Mode**: Compiles to optimized Go binary for maximum performance
- **Template System**: Handlebars-based Go code generation from JSON node definitions

### Go Engine Architecture (janus_engine/)
- **Parallel Workflow Engine**: Level-order traversal with topological sorting for concurrent node execution
- **Plugin-Based Node System**: Registry pattern with auto-registration via init() functions
- **Interpreter Integration**: Mock interpreter (current) with planned Yaegi integration for development mode
- **Schema-Driven**: Strict JSON schema validation with Go struct generation

**Key Files:**
- `cmd/janus/main.go` - CLI entry point
- `internal/core/workflow.go` - Main workflow orchestration engine
- `internal/core/registry.go` - Node type registration system
- `internal/interpreter/` - Development mode interpreter integration
- `pkg/workflow/schema.go` - Workflow JSON schema definitions

### VSCode Extension Architecture (janus-vscode/)
- **Singleton WebView Panel**: Single workflow designer with workspace switching
- **Bi-directional Communication**: Message-based protocol between extension and React UI
- **Multi-Layer Canvas**: BackgroundLayer → ConnectionLayer → NodeLayer → InteractionLayer → UILayer
- **Zustand State Management**: Separate stores for workflow, UI, and node management

**Key Files:**
- `src/extension.ts` - Main extension entry and command registration
- `src/webview/WorkflowDesignerPanel.ts` - WebView lifecycle and VSCode ↔ React communication
- `webview-ui/src/store/` - State management (workflowStore, uiStore, nodeManagementStore)
- `webview-ui/src/services/CanvasCoordinateService.ts` - Dual coordinate system transformation
- `templates/` - Handlebars templates for Go code generation

### React UI Architecture (janus-vscode/webview-ui/)
- **Atomic Design Pattern**: Atoms → Molecules → Organisms component hierarchy
- **Performance Optimized**: RAF throttling, lazy loading, batch updates
- **Theme System**: Dynamic theme loading with semantic CSS custom properties
- **Coordinate System**: Abstract canvas coordinates with screen coordinate transformation

## Communication Protocols

### Extension ↔ WebView Messages
- `loadWorkflow` - Load workflow data with coordinate migration
- `workflowUpdated` - Save workflow with debounced persistence
- `loadNodeDefinitions` - Load available node types from definitions
- `createNodeDefinition` - Generate new node type with templates
- `updateSettings`/`updateTheme` - Settings management
- `jumpToCode` - IDE integration for generated Go code

### Node Definition System
- **JSON Definitions**: `janus_engine/nodes/definitions/*.json` define node schemas
- **Template Generation**: Handlebars templates generate Go interface and implementation files
- **Auto-Registration**: Generated nodes auto-register via init() functions
- **Settings**: `.vscode/janus-settings.json` - Centralized configuration management
  - `nodeDirectory`: Node definition files location (replaces hardcoded paths)
  - `templatePaths`: Template configuration for code generation
  - `theme`: UI theme selection  
  - `executablePath`: Path to Janus executable
  - `historyMaxSize`: Maximum undo/redo history
  - `autoSave`: Automatic workflow saving

## File Structure Patterns

### Project Structure
```
janus/
├── janus_engine/          # Go workflow execution engine
│   ├── cmd/janus/         # CLI application entry point
│   ├── internal/core/     # Core workflow and node system
│   ├── internal/nodes/    # Built-in and generated node implementations
│   ├── pkg/workflow/      # Shared workflow schema definitions
│   └── workflow/templates/ # Go code generation templates
├── janus-vscode/          # VSCode extension
│   ├── src/extension.ts   # Extension main entry
│   ├── src/webview/       # WebView panel management
│   ├── templates/         # Handlebars templates for code generation
│   └── webview-ui/        # React-based workflow designer UI
└── sample-workflow.json   # Example workflow definition
```

### Workflow Files
- `janus-workflow.json` - Main workflow definition file
- `janus.yaml` - Project configuration (for workspace detection)
- `.vscode/janus-settings.json` - Extension settings and template configuration

## Development Workflow

### Creating New Node Types
1. Create JSON definition in `janus_engine/nodes/definitions/`
2. Right-click JSON file in VSCode → "Janus: 从定义生成节点代码"
3. Templates generate Go interface and implementation files
4. Implement Execute() method in generated `*_impl.go` file
5. Node auto-registers via init() function

### Theme Development
- Themes located in `webview-ui/src/styles/themes/`
- Use semantic CSS custom properties (`--janus-color-*`)
- Available themes: nebula (default), daylight, cyberpunk, glassmorphism, liquid-glass
- Theme switching via SettingsPanel with VSCode settings persistence

### Testing
- Go engine: Standard Go testing (`go test ./...`)
- Extension: `npm run test` (requires compilation first)
- Manual testing utilities in `webview-ui/src/services/*.test.manual.ts`

## Key Design Patterns

### Go Engine
- **Registry Pattern**: Node type registration and factory creation
- **Plugin Architecture**: Extensible node system with interface-based design
- **Template Method**: Node lifecycle with Initialize() and Execute() phases
- **Strategy Pattern**: Development vs production execution modes

### VSCode Extension
- **Singleton Pattern**: WebView panel management
- **Observer Pattern**: State synchronization between stores and UI
- **Command Pattern**: VSCode command registration and execution
- **Atomic Design**: Component organization and reusability
- **Service Layer**: Canvas coordinate transformation and state management

## Important Rules from Cursor Configuration

- All documentation should be output to `ai_docs/` directory
- Use semantic CSS variables (`--janus-*`) instead of hardcoded theme-specific values
- Follow the "Project Nebula" design system for UI consistency
- Maintain separation between development and production execution modes
- Preserve the dual coordinate system for canvas operations

## Development Commands Reference

### Common Operations
- **Start Development**: `cd janus-vscode && npm run compile` then F5 in VSCode
- **Build for Production**: `cd janus_engine && go build -o janus.exe ./cmd/janus`
- **Generate Node Code**: Right-click `.json` in `nodes/definitions/` → context menu
- **Run Workflow**: `./janus.exe -workflow=janus-workflow.json`
- **Watch UI Changes**: `cd janus-vscode/webview-ui && npm start`