import { NodeType } from '@/types/nodeTypes';
import { NodeTypeService } from './NodeTypeService';
import { vscode } from '@/lib/vscode';

export class CodeGeneratorService {
  static async generateImplementation(nodeType: NodeType): Promise<void> {
    try {
      const code = this.generateGoCode(nodeType);
      
      // Ensure directory exists
      const dirPath = nodeType.implementation.path.split('/').slice(0, -1).join('/');
      await NodeTypeService.ensureDirectoryExists(dirPath);
      
      // Write implementation file
      await this.writeFile(nodeType.implementation.path, code);
      
    } catch (error) {
      console.error('Failed to generate implementation:', error);
      throw error;
    }
  }

  private static generateGoCode(nodeType: NodeType): string {
    const name = this.toPascalCase(nodeType.name);
    const packageName = nodeType.implementation.path
      .split('/')
      .slice(2, -1)
      .pop() || 'main';

    const inputs = this.generateStructFields(nodeType.inputs);
    const outputs = this.generateStructFields(nodeType.outputs);
    const defaultOutputs = this.generateDefaultOutputs(nodeType.outputs);

    return `// ${nodeType.implementation.path}
package ${packageName}

import (
	"context"
	"fmt"
	"log"
)

// ${name}Inputs defines the input parameters for the node.
// This struct is generated from the node's definition.
type ${name}Inputs struct {
${inputs}
}

// ${name}Outputs defines the output parameters for the node.
type ${name}Outputs struct {
${outputs}
}

// Execute runs the core logic of the ${name} node.
func Execute(ctx context.Context, inputs ${name}Inputs) (*${name}Outputs, error) {
	// TODO: Implement your node logic here.
	log.Printf("Executing ${name} with inputs: %+v", inputs)

	return &${name}Outputs{
${defaultOutputs}
	}, nil
}`;
  }

  private static generateStructFields(schema: any): string {
    if (!schema.properties) return '';
    
    const fields: string[] = [];
    Object.entries(schema.properties).forEach(([key, prop]: [string, any]) => {
      const goType = this.jsonTypeToGoType(prop.type);
      const fieldName = key.charAt(0).toUpperCase() + key.slice(1);
      fields.push(`\t${fieldName} ${goType} \`json:"${key}"\``);
    });
    
    return fields.join('\n');
  }

  private static generateDefaultOutputs(schema: any): string {
    if (!schema.properties) return '';
    
    const outputs: string[] = [];
    Object.entries(schema.properties).forEach(([key, prop]: [string, any]) => {
      const fieldName = key.charAt(0).toUpperCase() + key.slice(1);
      const defaultValue = this.getDefaultValue(prop.type);
      outputs.push(`\t\t${fieldName}: ${defaultValue},`);
    });
    
    return outputs.join('\n');
  }

  private static jsonTypeToGoType(jsonType: string): string {
    switch (jsonType) {
      case 'string': return 'string';
      case 'number': return 'float64';
      case 'integer': return 'int';
      case 'boolean': return 'bool';
      case 'array': return '[]interface{}';
      case 'object': return 'map[string]interface{}';
      default: return 'interface{}';
    }
  }

  private static getDefaultValue(type: string): string {
    switch (type) {
      case 'string': return '""';
      case 'int': return '0';
      case 'float64': return '0.0';
      case 'bool': return 'false';
      case '[]interface{}': return '[]interface{}{}';
      case 'map[string]interface{}': return 'map[string]interface{}{}';
      default: return 'nil';
    }
  }

  private static toPascalCase(str: string): string {
    return str
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  }

  private static writeFile(filePath: string, content: string): Promise<void> {
    return new Promise((resolve, reject) => {
      vscode.postMessage({
        command: 'writeFile',
        data: {
          path: filePath,
          content: content
        }
      });

      const handleResponse = (event: MessageEvent) => {
        const message = event.data;
        if (message.command === 'writeFileResponse') {
          window.removeEventListener('message', handleResponse);
          if (message.success) {
            resolve();
          } else {
            reject(new Error(message.error || 'Failed to write file'));
          }
        }
      };
      
      window.addEventListener('message', handleResponse);
    });
  }

  static async generateTypeScriptImplementation(nodeType: NodeType): Promise<string> {
    const name = this.toPascalCase(nodeType.name);
    
    const inputs = this.generateTypeScriptInterfaceFields(nodeType.inputs);
    const outputs = this.generateTypeScriptInterfaceFields(nodeType.outputs);

    return `// ${nodeType.implementation.path}
import { NodeContext } from '@/types/nodeTypes';

export interface ${name}Inputs {
${inputs}
}

export interface ${name}Outputs {
${outputs}
}

export async function execute(
	context: NodeContext,
	inputs: ${name}Inputs
): Promise<${name}Outputs> {
	// TODO: Implement your node logic here.
	console.log('Executing ${name} with inputs:', inputs);

	return {
		// TODO: Add your output values here
	};
}`;
  }

  private static generateTypeScriptInterfaceFields(schema: any): string {
    if (!schema.properties) return '';
    
    const fields: string[] = [];
    Object.entries(schema.properties).forEach(([key, prop]: [string, any]) => {
      const tsType = this.jsonTypeToTSType(prop.type);
      fields.push(`\t${key}: ${tsType};`);
    });
    
    return fields.join('\n');
  }

  private static jsonTypeToTSType(jsonType: string): string {
    switch (jsonType) {
      case 'string': return 'string';
      case 'number': return 'number';
      case 'integer': return 'number';
      case 'boolean': return 'boolean';
      case 'array': return 'any[]';
      case 'object': return 'Record<string, any>';
      default: return 'any';
    }
  }
}

export default CodeGeneratorService;