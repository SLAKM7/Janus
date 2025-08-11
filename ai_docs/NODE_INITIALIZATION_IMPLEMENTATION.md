# Node Initialization and Validation Implementation Summary

## Overview
This document describes the implementation of the node initialization module that checks for missing node implementations when opening workflows and validates node names according to programming variable naming rules.

## Changes Implemented

### 1. Node Definition Service (`janus-vscode/src/services/NodeDefinitionService.ts`)
Created a comprehensive service for managing node definitions:
- **loadDefaultDefinitions()**: Loads default node definitions from `resources/default-node-definitions.json`
- **loadUserDefinitions()**: Scans user's node directory for custom node definitions
- **syncDefaultNodesToUser()**: Copies missing default nodes to user directory
- **checkMissingNodes()**: Identifies nodes that need implementation
- **createNodeDefinition()**: Creates new node definitions with validation
- **getMissingNodes()**: Returns list of unimplemented nodes

Key features:
- Loads default node definitions from plugin resources
- Synchronizes missing nodes to user directory
- Validates node names using strict rules
- Prompts user to implement missing nodes

### 2. Node Name Validation (`janus-vscode/src/utils/nodeValidation.ts`)
Implemented comprehensive node name validation:
- **Pattern**: `^[a-zA-Z_][a-zA-Z0-9_]*$` (letters, numbers, underscore; cannot start with number)
- **Maximum length**: 50 characters
- **Reserved names**: Prevents use of keywords like 'node', 'workflow', 'if', 'else', etc.
- **Functions**:
  - `isValidNodeName()`: Boolean validation check
  - `getNodeNameError()`: Returns specific error messages
  - `validateNodeName()`: Full validation with reserved name checking

### 3. Default Node Definitions (`janus-vscode/resources/default-node-definitions.json`)
Created JSON file with default node types:
```json
{
  "defaultNodes": [
    { "id": "Start", "category": "trigger", ... },
    { "id": "Manual", "category": "trigger", ... },
    { "id": "Schedule", "category": "trigger", ... },
    { "id": "Webhook", "category": "trigger", ... },
    { "id": "HttpRequest", "category": "action", ... },
    { "id": "Database", "category": "action", ... },
    { "id": "Transform", "category": "transform", ... },
    { "id": "Condition", "category": "condition", ... },
    { "id": "SendMail", "category": "action", ... },
    { "id": "End", "category": "terminator", ... }
  ]
}
```

### 4. WorkflowDesignerPanel Integration (`janus-vscode/src/webview/WorkflowDesignerPanel.ts`)
Enhanced the panel to integrate node checking:

#### Constructor Changes:
- Added `context?: vscode.ExtensionContext` parameter
- Initializes `NodeDefinitionService` with context
- Passes context through all `createOrShow()` methods

#### New Method - `_checkNodeImplementations()`:
```typescript
private async _checkNodeImplementations(workflowData: WorkflowData): Promise<void> {
    // Load user definitions
    await this._nodeDefinitionService.loadUserDefinitions(this._settings.nodeDirectory);
    
    // Check for missing nodes used in workflow
    const usedNodeTypes = new Set<string>();
    for (const node of workflowData.nodes || []) {
        if (node.type) usedNodeTypes.add(node.type);
    }
    
    // Prompt user for missing nodes
    if (workflowMissingNodes.length > 0) {
        const action = await vscode.window.showWarningMessage(
            message,
            '生成节点定义',
            '更换节点目录',
            '继续加载'
        );
        // Handle user choice...
    }
}
```

#### Modified `_loadWorkflow()`:
- Calls `_checkNodeImplementations()` when loading a workflow
- Checks for missing nodes before rendering
- Syncs default nodes to user directory automatically

### 5. Extension Entry Point Updates (`janus-vscode/src/extension.ts`)
Updated all command handlers to pass context:
```typescript
WorkflowDesignerPanel.createOrShow(context.extensionUri, workflowFilePath, context);
WorkflowDesignerPanel.createOrShowWithBrowser(context.extensionUri, context);
```

### 6. CreateNodePanel Validation (`webview-ui/src/components/organisms/panels/CreateNodePanel/CreateNodePanel.tsx`)
Enhanced node creation with real-time validation:

#### Validation Function:
```typescript
const validateNodeName = (value: string): string | null => {
    if (/^\d/.test(value)) return '节点名称不能以数字开头';
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) 
        return '节点名称只能包含字母、数字和下划线';
    if (RESERVED_NAMES.includes(value)) 
        return `"${value}" 是保留名称，不能使用`;
    return null;
};
```

#### Real-time Input Filtering:
```typescript
onChange={(e) => {
    const value = e.target.value;
    // Filter invalid characters
    const filtered = value.replace(/[^a-zA-Z0-9_]/g, '');
    setName(filtered);
    // Real-time validation
    const error = validateNodeName(filtered);
    if (error) setErrors({ ...errors, name: error });
}}
```

### 7. NodeSelectorPanel Dynamic Loading (`webview-ui/src/components/organisms/panels/NodeSelectorPanel/NodeSelectorPanel.tsx`)
Updated to use dynamically loaded definitions:

#### Dynamic Node Loading:
```typescript
const availableNodeTypes = useMemo(() => {
    // Prioritize server-loaded definitions
    if (nodeDefinitions && nodeDefinitions.length > 0) {
        return nodeDefinitions.map(def => ({
            type: def.type || def.name,
            name: def.name,
            category: def.category || def.type || 'custom',
            description: def.description || '',
            icon: def.icon,
            color: def.color,
        }));
    }
    // Fallback to defaults
    return defaultTypes;
}, [nodeDefinitions]);
```

#### Enhanced Categories:
Added comprehensive category support:
- trigger (触发器)
- action (动作执行)
- transform (数据转换)
- condition (条件判断)
- terminator (终止器)
- aggregator (聚合器)
- splitter (分割器)
- custom (自定义)

## Workflow Behavior

### When Opening a Workflow:
1. Load workflow file
2. Check if `NodeDefinitionService` is available
3. Load user node definitions from configured directory
4. Identify nodes used in workflow
5. Check for missing implementations
6. If missing nodes found:
   - Show warning with list of missing nodes
   - Offer options: Generate definitions / Change directory / Continue
7. Auto-sync default nodes to user directory

### When Creating a Node:
1. User enters node name
2. Real-time validation filters invalid characters
3. Check against naming rules and reserved words
4. Show immediate error feedback
5. Prevent creation if validation fails

### Node Definition Loading:
1. Load default definitions from plugin resources
2. Scan user's node directory recursively
3. Merge definitions (user overrides defaults)
4. Send to webview for node selector panel

## Benefits

1. **Automatic Detection**: Missing nodes are detected when opening workflows
2. **User Guidance**: Clear prompts guide users to implement required nodes
3. **Validation**: Strict naming rules prevent conflicts with reserved words
4. **Dynamic Loading**: Node types are loaded from JSON, not hardcoded
5. **Synchronization**: Default nodes automatically sync to user directory
6. **Real-time Feedback**: Validation happens as user types
7. **Extensibility**: Easy to add new default node types

## Usage

### For Users:
1. Open a workflow file
2. If missing nodes detected, choose to generate definitions
3. Implement the generated node files in your node directory
4. Create new nodes with valid names (letters, numbers, underscore)

### For Developers:
1. Add new default nodes to `resources/default-node-definitions.json`
2. Node names must follow variable naming rules
3. Categories should match the defined category list
4. Icons can be emoji or icon names

## Testing Checklist

- [ ] Open workflow with missing nodes - should prompt
- [ ] Generate node definitions - should create files
- [ ] Create node with invalid name (starts with number) - should show error
- [ ] Create node with reserved name ('node', 'if') - should show error
- [ ] Node selector shows dynamically loaded definitions
- [ ] Default nodes sync to user directory on first use
- [ ] Real-time validation in CreateNodePanel