# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a VSCode extension for the Janus Workflow Engine, providing a visual workflow designer with React-based webview UI. The extension allows users to create, edit, and manage workflow files in JSON format.

## Build and Development Commands

### Main Extension
- `npm run install-webview` - Install webview UI dependencies
- `npm run compile` - Compile TypeScript and build webview
- `npm run build-webview` - Build webview UI only
- `npm run watch` - Watch TypeScript files for changes
- `npm run lint` - Run ESLint on TypeScript files
- `npm run test` - Run tests (requires compile first)

### Webview UI (in webview-ui/ directory)
- `npm start` - Development build with watch mode
- `npm run build` - Production build

## Architecture

### Extension Structure
- **src/extension.ts** - Main extension entry point with VSCode command registration
- **src/webview/WorkflowDesignerPanel.ts** - WebView panel management and communication bridge
- **webview-ui/** - React-based UI for the workflow designer

### Key Components
- **WorkflowDesignerPanel** - Manages webview lifecycle and VSCode ↔ React communication
- **Canvas System** - React Flow-based visual workflow editor
- **Node Management** - Dynamic node type loading from JSON definitions
- **Store Architecture** - Zustand-based state management (workflowStore, uiStore, nodeManagementStore)

### File Structure Patterns
- Node definitions: `janus_engine/nodes/definitions/*.json`
- Generated node code: `janus_engine/internal/nodes/custom/`
- Settings: `.vscode/janus-settings.json`
- Workflow files: `*.json` (typically `janus-workflow.json`)

### WebView Communication
Messages between extension and webview include:
- `workflowUpdated` - Save workflow data
- `loadWorkflow` - Load workflow from file
- `loadNodeDefinitions` - Load available node types
- `getSettings`/`updateSettings` - Manage extension settings
- `createNodeDefinition` - Create new node type definitions

### Janus Engine Integration
The extension works with Janus projects that have:
- `janus.yaml` - Project configuration
- `janus-engine/` directory - Go-based workflow engine
- Development mode: `go run -tags=dev ./cmd/janus/`
- Production build: `go build -o ./build/janus-server ./cmd/janus/`

## Development Notes

### Go Integration
- Extension can generate Go code from node definitions using Handlebars templates
- Templates located in `templates/` directory (node.go.tpl, node_impl.go.tpl)
- Uses Yaegi for Go code interpretation in development mode

### React UI Performance
- Implements code splitting and lazy loading
- Uses React Flow for canvas rendering
- Theme system with multiple visual themes (cyberpunk, glassmorphism, etc.)

### Testing
The extension includes test configuration but specific test framework needs to be determined by examining test files or package configuration.

### From Owner
output doc in dir docs