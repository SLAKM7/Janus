import type { NodeDefinition, WorkflowSettings } from '@/types';

/**
 * Generate output path structure based on node type and settings
 */
export function generateOutputPath(nodeDefinition: NodeDefinition, settings: WorkflowSettings): string {
    const outputDir = settings.templatePaths?.main?.outputPath || './output';
    
    // Convert node type to lowercase folder name
    const typeFolder = nodeDefinition.type.toLowerCase();
    
    return `${outputDir}/${typeFolder}`;
}

/**
 * Generate filename based on naming rule template
 */
export function generateFileName(
    nodeDefinition: NodeDefinition, 
    templateName: string,
    fileNamingRule: string,
    fileExtension: string
): string {
    // Replace template variables
    let fileName = fileNamingRule
        .replace(/\{\{node_name\}\}/g, nodeDefinition.name)
        .replace(/\{\{node_type\}\}/g, nodeDefinition.type);
    
    // Ensure file extension
    if (!fileName.endsWith(fileExtension)) {
        fileName += fileExtension;
    }
    
    return fileName;
}

/**
 * Get categorized folder structure
 */
export function getCategoryFolder(nodeType: string): string {
    const typeMapping: Record<string, string> = {
        'logic': 'logic',
        'decorator': 'decorators', 
        'action': 'actions',
        'condition': 'conditions',
        'trigger': 'triggers',
        'data': 'data'
    };
    
    return typeMapping[nodeType.toLowerCase()] || 'misc';
}

/**
 * Generate template variables for substitution
 */
export function generateTemplateVariables(nodeDefinition: NodeDefinition): Record<string, any> {
    return {
        node_name: nodeDefinition.name,
        node_type: nodeDefinition.type,
        node_description: nodeDefinition.description,
        inputs: nodeDefinition.inputs,
        outputs: nodeDefinition.outputs,
        category: getCategoryFolder(nodeDefinition.type),
        // Add more variables as needed
        timestamp: new Date().toISOString(),
        package_name: nodeDefinition.name.toLowerCase(),
        struct_name: nodeDefinition.name,
    };
}

/**
 * Generate all required files for a node definition
 */
export function generateNodeFiles(
    nodeDefinition: NodeDefinition,
    settings: WorkflowSettings
): Array<{path: string, content: string, templateName: string}> {
    const files: Array<{path: string, content: string, templateName: string}> = [];
    
    if (!settings.templatePaths) {
        return files;
    }
    
    const variables = generateTemplateVariables(nodeDefinition);
    const categoryFolder = getCategoryFolder(nodeDefinition.type);
    
    // Generate files for each template
    Object.entries(settings.templatePaths).forEach(([templateName, config]) => {
        const outputDir = config.outputPath || './output';
        const fullOutputPath = `${outputDir}/${categoryFolder}`;
        
        const fileName = generateFileName(
            nodeDefinition,
            templateName,
            config.fileNamingRule || '{{node_name}}',
            config.fileExtension || '.go'
        );
        
        const fullPath = `${fullOutputPath}/${fileName}`;
        
        // TODO: Load and process template content
        // This would be handled by the backend extension
        files.push({
            path: fullPath,
            content: '', // Template processing happens in backend
            templateName
        });
    });
    
    return files;
}