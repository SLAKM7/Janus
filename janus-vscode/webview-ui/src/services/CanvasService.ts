import { CanvasNode } from '@/types/nodeTypes';
import { useNodeManagementStore } from '@/store/nodeManagementStore';
import { NodeTypeService } from './NodeTypeService';
import { v4 as uuidv4 } from 'uuid';

export class CanvasService {
  static async addNodeAtPosition(
    nodeTypeId: string, 
    x: number, 
    y: number, 
    implementationExists?: boolean
  ): Promise<CanvasNode> {
    try {
      const { addCanvasNode, nodeTypes } = useNodeManagementStore.getState();
      
      const nodeType = nodeTypes.find(nt => nt.id === nodeTypeId);
      if (!nodeType) {
        throw new Error(`Node type with ID ${nodeTypeId} not found`);
      }

      // Check implementation if not provided
      let implExists = implementationExists;
      if (implExists === undefined) {
        implExists = await NodeTypeService.checkImplementationExists(nodeType);
      }

      const canvasNode: CanvasNode = {
        instanceId: uuidv4(),
        nodeTypeId,
        position: { x, y },
        data: {
          inputs: {},
          outputs: {}
        },
        status: implExists ? 'idle' : 'unimplemented'
      };

      // Initialize inputs with default values
      if (nodeType.inputs?.properties) {
        Object.entries(nodeType.inputs.properties).forEach(([key, prop]: [string, any]) => {
          canvasNode.data.inputs[key] = this.getDefaultValue(prop.type);
        });
      }

      addCanvasNode(canvasNode);
      
      return canvasNode;
    } catch (error) {
      console.error('Failed to add node at position:', error);
      throw error;
    }
  }

  static updateNodePosition(
    instanceId: string, 
    x: number, 
    y: number
  ): void {
    const { updateCanvasNode } = useNodeManagementStore.getState();
    updateCanvasNode(instanceId, { position: { x, y } });
  }

  static updateNodeData(
    instanceId: string, 
    data: CanvasNode['data']
  ): void {
    const { updateCanvasNode } = useNodeManagementStore.getState();
    updateCanvasNode(instanceId, { data });
  }

  static updateNodeStatus(
    instanceId: string, 
    status: CanvasNode['status']
  ): void {
    const { updateCanvasNode } = useNodeManagementStore.getState();
    updateCanvasNode(instanceId, { status });
  }

  static removeNode(instanceId: string): void {
    const { removeCanvasNode } = useNodeManagementStore.getState();
    removeCanvasNode(instanceId);
  }

  static async loadCanvasNodes(): Promise<CanvasNode[]> {
    try {
      // This would typically load from a workflow file
      const { canvasNodes } = useNodeManagementStore.getState();
      
      // Check implementation status for each node
      for (const node of canvasNodes) {
        const nodeType = useNodeManagementStore.getState().nodeTypes
          .find(nt => nt.id === node.nodeTypeId);
        
        if (nodeType) {
          const implExists = await NodeTypeService.checkImplementationExists(nodeType);
          if (node.status === 'unimplemented' && implExists) {
            this.updateNodeStatus(node.instanceId, 'idle');
          } else if (node.status === 'idle' && !implExists) {
            this.updateNodeStatus(node.instanceId, 'unimplemented');
          }
        }
      }
      
      return canvasNodes;
    } catch (error) {
      console.error('Failed to load canvas nodes:', error);
      return [];
    }
  }

  static getNodeById(instanceId: string): CanvasNode | undefined {
    const { canvasNodes } = useNodeManagementStore.getState();
    return canvasNodes.find(node => node.instanceId === instanceId);
  }

  static getNodesByType(nodeTypeId: string): CanvasNode[] {
    const { canvasNodes } = useNodeManagementStore.getState();
    return canvasNodes.filter(node => node.nodeTypeId === nodeTypeId);
  }

  static validateNode(node: CanvasNode): boolean {
    // Basic validation
    if (!node.instanceId || !node.nodeTypeId) {
      return false;
    }

    // Check if node type exists
    const { nodeTypes } = useNodeManagementStore.getState();
    const nodeType = nodeTypes.find(nt => nt.id === node.nodeTypeId);
    if (!nodeType) {
      return false;
    }

    // Validate required inputs
    if (nodeType.inputs?.required) {
      for (const requiredInput of nodeType.inputs.required) {
        if (!(requiredInput in node.data.inputs) || node.data.inputs[requiredInput] === undefined) {
          return false;
        }
      }
    }

    return true;
  }

  private static getDefaultValue(type: string): any {
    switch (type) {
      case 'string':
        return '';
      case 'number':
      case 'integer':
        return 0;
      case 'boolean':
        return false;
      case 'array':
        return [];
      case 'object':
        return {};
      default:
        return null;
    }
  }

  static exportCanvasState(): string {
    const { canvasNodes } = useNodeManagementStore.getState();
    return JSON.stringify(canvasNodes, null, 2);
  }

  static importCanvasState(canvasData: string): void {
    try {
      const nodes: CanvasNode[] = JSON.parse(canvasData);
      const { setNodeTypes } = useNodeManagementStore.getState();
      
      // Validate and import nodes
      const validNodes = nodes.filter(node => this.validateNode(node));
      // TODO: Implement proper canvas node import
      console.log('Importing canvas nodes:', validNodes);
    } catch (error) {
      console.error('Failed to import canvas state:', error);
      throw new Error('Invalid canvas data format');
    }
  }
}