import { NodeType } from '@/types/nodeTypes';
import { vscode } from '@/lib/vscode';

export class NodeTypeService {
  private static readonly DEFINITIONS_PATH = 'src/definitions/nodes';

  static generateNodeTypeId(): string {
    return `node-type-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  static generateImplementationPath(name: string, category: string, language: string): string {
    const sanitizedName = name.toLowerCase().replace(/\s+/g, '_');
    const extension = language === 'go' ? 'go' : 'ts';
    return `src/implementations/${language}/${category}/${sanitizedName}.${extension}`;
  }

  static async saveNodeType(nodeType: NodeType): Promise<void> {
    try {
      // Create directory structure
      await this.ensureDirectoryExists(this.DEFINITIONS_PATH);
      
      // Save node type definition
      const fileName = `${nodeType.name.toLowerCase().replace(/\s+/g, '_')}.json`;
      const filePath = `${this.DEFINITIONS_PATH}/${fileName}`;
      
      const content = JSON.stringify(nodeType, null, 2);
      
      // Use VS Code API to save file
      return new Promise((resolve, reject) => {
        vscode.postMessage({
          command: 'writeFile',
          data: {
            path: filePath,
            content: content
          }
        });

        // Listen for response
        const handleResponse = (event: MessageEvent) => {
          const message = event.data;
          if (message.command === 'writeFileResponse') {
            window.removeEventListener('message', handleResponse);
            if (message.success) {
              resolve();
            } else {
              reject(new Error(message.error || 'Failed to save node type'));
            }
          }
        };
        
        window.addEventListener('message', handleResponse);
      });
    } catch (error) {
      console.error('Failed to save node type:', error);
      throw error;
    }
  }

  static async loadNodeTypes(): Promise<NodeType[]> {
    try {
      return new Promise((resolve, reject) => {
        vscode.postMessage({
          command: 'readDirectory',
          data: {
            path: this.DEFINITIONS_PATH,
            extension: '.json'
          }
        });

        const handleResponse = (event: MessageEvent) => {
          const message = event.data;
          if (message.command === 'readDirectoryResponse') {
            window.removeEventListener('message', handleResponse);
            if (message.success) {
              const nodeTypes: NodeType[] = [];
              const files = message.files || [];
              
              // Process each file
              const processFiles = async () => {
                for (const file of files) {
                  try {
                    const content = await this.readFile(file);
                    const nodeType = JSON.parse(content);
                    nodeTypes.push(nodeType);
                  } catch (error) {
                    console.warn(`Failed to parse node type file: ${file}`, error);
                  }
                }
                resolve(nodeTypes);
              };
              
              processFiles();
            } else {
              // Directory doesn't exist or is empty, return empty array
              resolve([]);
            }
          }
        };
        
        window.addEventListener('message', handleResponse);
      });
    } catch (error) {
      console.error('Failed to load node types:', error);
      return [];
    }
  }

  static async readFile(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      vscode.postMessage({
        command: 'readFile',
        data: { path: filePath }
      });

      const handleResponse = (event: MessageEvent) => {
        const message = event.data;
        if (message.command === 'readFileResponse') {
          window.removeEventListener('message', handleResponse);
          if (message.success) {
            resolve(message.content);
          } else {
            reject(new Error(message.error || 'Failed to read file'));
          }
        }
      };
      
      window.addEventListener('message', handleResponse);
    });
  }

  static async ensureDirectoryExists(path: string): Promise<void> {
    return new Promise((resolve, reject) => {
      vscode.postMessage({
        command: 'ensureDirectory',
        data: { path }
      });

      const handleResponse = (event: MessageEvent) => {
        const message = event.data;
        if (message.command === 'ensureDirectoryResponse') {
          window.removeEventListener('message', handleResponse);
          if (message.success) {
            resolve();
          } else {
            reject(new Error(message.error || 'Failed to create directory'));
          }
        }
      };
      
      window.addEventListener('message', handleResponse);
    });
  }

  static async checkImplementationExists(nodeType: NodeType): Promise<boolean> {
    try {
      return new Promise((resolve, reject) => {
        vscode.postMessage({
          command: 'fileExists',
          data: { path: nodeType.implementation.path }
        });

        const handleResponse = (event: MessageEvent) => {
          const message = event.data;
          if (message.command === 'fileExistsResponse') {
            window.removeEventListener('message', handleResponse);
            resolve(message.exists);
          }
        };
        
        window.addEventListener('message', handleResponse);
      });
    } catch (error) {
      console.error('Failed to check implementation:', error);
      return false;
    }
  }

  static async deleteNodeType(nodeTypeId: string, implementationPath?: string): Promise<void> {
    try {
      // Delete definition file
      const definitionFile = `${nodeTypeId}.json`;
      const definitionPath = `${this.DEFINITIONS_PATH}/${definitionFile}`;
      
      await this.deleteFile(definitionPath);
      
      // Delete implementation file if specified
      if (implementationPath) {
        await this.deleteFile(implementationPath);
      }
    } catch (error) {
      console.error('Failed to delete node type:', error);
      throw error;
    }
  }

  static async deleteFile(filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      vscode.postMessage({
        command: 'deleteFile',
        data: { path: filePath }
      });

      const handleResponse = (event: MessageEvent) => {
        const message = event.data;
        if (message.command === 'deleteFileResponse') {
          window.removeEventListener('message', handleResponse);
          if (message.success) {
            resolve();
          } else {
            reject(new Error(message.error || 'Failed to delete file'));
          }
        }
      };
      
      window.addEventListener('message', handleResponse);
    });
  }
}