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
    data?: {
        label?: string;
        description?: string;
        inputs?: any[];
        outputs?: any[];
        status?: string;
        badge?: string;
        [key: string]: any;
    };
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

export interface Connection {
    id: string;
    source: string;
    sourceHandle?: string;
    sourcePort?: string;  // 兼容新的端口系统
    target: string;
    targetHandle?: string;
    targetPort?: string;  // 兼容新的端口系统
    data?: any;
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
    connections?: Connection[];  // 添加连接数组
    settings?: WorkflowSettings;
}

export interface WorkflowSettings {
    nodeDirectory?: string;
    executablePath?: string;
    templatePaths?: {
        [templateName: string]: {
            templatePath?: string; // 模板文件路径
            outputPath?: string; // 输出文件路径
            fileExtension?: string; // 文件扩展名
            fileNamingRule?: string; // 文件命名规则
            generateStrategy?: 'create' | 'overwrite' | 'skip'; // 生成策略
        };
    };
    historyMaxSize?: number; // 历史记录最大条数
    autoSave?: boolean;
    theme?: string; // UI主题设置
    workflowDirectory?: string; // 工作流目录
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
    category?: string;  // 节点分类
    icon?: string;      // 节点图标（emoji或图标名称）
    color?: string;     // 节点颜色
    inputs: Parameter[];
    outputs: Parameter[];
}

// 为向后兼容性添加的类型别名
export type ContainerSize = Size; 