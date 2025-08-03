export interface Position {
    x: number;
    y: number;
}

export interface Size {
    width: number;
    height: number;
}

export interface Node {
    id: string;
    type: string;
    position: Position;
    parameters: {
        name?: string;
        [key: string]: any;
    };
}

export interface Edge {
    id: string;
    source: string;
    target: string;
}

export interface WorkflowState {
    nodes: Node[];
    edges: Edge[];
}

export interface Workflow {
    janusVersion: string;
    name: string;
    description?: string;
    nodes: Node[];
    edges: Edge[];
    settings?: WorkflowSettings;
}

export interface WorkflowSettings {
    nodeDirectory?: string;
    executablePath?: string;
    templatePaths?: {
        [templateName: string]: {
            path: string;
            fileExtension: string;
            outputPath: string;
            fileNamingRule?: string; // Template for file naming, e.g., "{{node_name}}" or "{{node_name}}_impl"
        };
    };
    historyMaxSize?: number; // 历史记录最大条数，不是文件大小
    autoSave?: boolean;
    generateStrategy?: 'create' | 'overwrite'; // Strategy for file generation
}

export interface Parameter {
    name: string;
    type: string;
    description: string;
}

export interface NodeDefinition {
    name: string;
    description: string;
    type: string;
    inputs: Parameter[];
    outputs: Parameter[];
}

// 为向后兼容性添加的类型别名
export type ContainerSize = Size; 