# Template Generation Fix Summary

## Problem
When creating a new node through the CreateNodePanel, only the JSON definition file was being created, but the Go code templates were not being generated.

## Root Causes Identified

1. **Duplicate Message Sending**: The client was sending two separate messages:
   - `createNodeDefinition` - Creates JSON and should trigger templates
   - `generateNodeTemplates` - Redundant second call
   
2. **Settings Loading**: Template paths need to be properly loaded from `.vscode/janus-settings.json`

## Fixes Applied

### 1. Removed Redundant Template Generation Call
**File**: `webview-ui/src/components/organisms/panels/CreateNodePanel/CreateNodePanel.tsx`
```typescript
// Before:
vscode.postMessage({ command: 'createNodeDefinition', data: nodeDefinition });
vscode.postMessage({ command: 'generateNodeTemplates', data: nodeDefinition });

// After:
vscode.postMessage({ command: 'createNodeDefinition', data: nodeDefinition });
// Template generation is now handled automatically in createNodeDefinition
```

### 2. Added Settings Reload Before Template Generation
**File**: `src/webview/WorkflowDesignerPanel.ts`
```typescript
// Reload settings to ensure template paths are current
this._loadSettings();
console.log('Current settings before template generation:', this._settings);

// Automatically call template generation after creating node definition
await this._generateNodeTemplates(nodeDefinition);
```

### 3. Enhanced Template Variables
Added icon and color to template variables for use in templates:
```typescript
const templateVars = {
    node_name: nodeDefinition.name || nodeDefinition.type,
    node_type: nodeDefinition.type,
    TypeName: this._toPascalCase(nodeDefinition.name || nodeDefinition.type),
    NodeName: nodeDefinition.name || nodeDefinition.type,
    inputs: nodeDefinition.inputs || [],
    outputs: nodeDefinition.outputs || [],
    description: nodeDefinition.description || '',
    category: nodeDefinition.category || 'custom',
    icon: nodeDefinition.icon || '',      // New
    color: nodeDefinition.color || ''      // New
};
```

### 4. Added Comprehensive Debug Logging
Added console logging at key points:
- Settings loading
- Template paths processing
- Each template generation attempt
- Success/failure for each template

### 5. Fixed Node Name Validation
Updated validation to match programming variable rules:
```typescript
// Pattern: ^[a-zA-Z_][a-zA-Z0-9_]*$
// - Must start with letter or underscore
// - Can contain letters, numbers, underscore
// - No hyphens allowed (was previously allowing them)
```

## Template Configuration Structure

The correct template configuration in `.vscode/janus-settings.json`:
```json
{
  "templatePaths": {
    "node": {
      "templatePath": "janus-vscode/templates/node.go.tpl",
      "outputPath": "janus_engine/internal/nodes/{{category}}/{{node_type}}/{{node_name}}.go",
      "generateStrategy": "create"
    },
    "node_impl": {
      "templatePath": "janus-vscode/templates/node_impl.go.tpl",
      "outputPath": "janus_engine/internal/nodes/{{category}}/{{node_type}}/{{node_name}}_impl.go",
      "generateStrategy": "create"
    }
  }
}
```

## Template Generation Flow

1. **User Creates Node**:
   - Fills in name, description, type, icon, color
   - Configures inputs/outputs
   - Clicks Save

2. **CreateNodePanel**:
   - Validates node name (variable naming rules)
   - Sends single `createNodeDefinition` message

3. **WorkflowDesignerPanel._createNodeDefinition**:
   - Creates JSON definition file in `nodeDirectory/category/nodeName.json`
   - Reloads settings to ensure latest template paths
   - Calls `_generateNodeTemplates` automatically

4. **Template Generation**:
   - Iterates through each template in `templatePaths`
   - Replaces variables: `{{category}}`, `{{node_type}}`, `{{node_name}}`
   - Creates Go files in specified output paths
   - Shows success/error messages

## Available Template Variables

Templates can use these variables:
- `{{node_name}}` - Node name (e.g., "SendEmail")
- `{{node_type}}` - Node type (e.g., "action")
- `{{TypeName}}` - PascalCase name (e.g., "SendEmail")
- `{{NodeName}}` - Same as node_name
- `{{category}}` - Node category (e.g., "action")
- `{{description}}` - Node description
- `{{icon}}` - Node icon (emoji)
- `{{color}}` - Node color (hex)
- `{{inputs}}` - Array of input parameters
- `{{outputs}}` - Array of output parameters

## Testing Checklist

- [ ] Create a new node with all fields filled
- [ ] Verify JSON file created in correct directory
- [ ] Verify Go template files generated
- [ ] Check console for debug messages
- [ ] Verify variables replaced correctly in generated files
- [ ] Test with different node types/categories
- [ ] Verify icon and color available in templates

## Troubleshooting

### If Templates Not Generating:

1. **Check Console Output**: 
   - Open VSCode Developer Tools (Help > Toggle Developer Tools)
   - Look for "Template paths loaded" messages

2. **Verify Settings File**:
   - Check `.vscode/janus-settings.json` exists
   - Ensure `templatePaths` is configured correctly

3. **Check Template Files**:
   - Verify template files exist at specified paths
   - Paths are relative to workspace root

4. **Node Name Validation**:
   - Must follow variable naming rules
   - No spaces, hyphens, or special characters
   - Cannot start with numbers

5. **File Permissions**:
   - Ensure write permissions for output directories
   - Check if directories need to be created

## Next Steps

1. Remove redundant `generateNodeTemplates` case handler (optional cleanup)
2. Add template syntax validation
3. Support for more template engines (currently Handlebars)
4. Template preview before generation
5. Batch template generation for multiple nodes