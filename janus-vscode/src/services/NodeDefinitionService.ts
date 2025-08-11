import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { isValidNodeName, validateNodeName } from '../utils/nodeValidation';

export interface NodeDefinition {
    name: string;
    category: string;
    description?: string;
    icon?: string;
    color?: string;
    inputs?: Array<{
        name: string;
        dataType: string;
        required?: boolean;
        default?: any;
        description?: string;
    }>;
    outputs?: Array<{
        name: string;
        dataType: string;
        description?: string;
    }>;
}

export class NodeDefinitionService {
    private context: vscode.ExtensionContext;
    private defaultDefinitions: NodeDefinition[] = [];
    private userDefinitions: Map<string, NodeDefinition> = new Map();

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.loadDefaultDefinitions();
    }

    /**
     * 加载默认节点定义
     */
    private loadDefaultDefinitions(): void {
        try {
            const defaultDefsPath = path.join(this.context.extensionPath, 'resources', 'default-node-definitions.json');
            if (fs.existsSync(defaultDefsPath)) {
                const content = fs.readFileSync(defaultDefsPath, 'utf8');
                const data = JSON.parse(content);
                this.defaultDefinitions = data.defaultNodes || [];
                console.log(`Loaded ${this.defaultDefinitions.length} default node definitions`);
            }
        } catch (error) {
            console.error('Failed to load default node definitions:', error);
        }
    }

    /**
     * 从用户目录加载节点定义
     */
    public async loadUserDefinitions(nodeDirectory: string): Promise<NodeDefinition[]> {
        this.userDefinitions.clear();
        const definitions: NodeDefinition[] = [];

        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            return definitions;
        }

        const nodeDir = path.join(workspaceFolder.uri.fsPath, nodeDirectory);
        if (!fs.existsSync(nodeDir)) {
            // 如果目录不存在，创建它
            fs.mkdirSync(nodeDir, { recursive: true });
            console.log(`Created node directory: ${nodeDir}`);
        }

        // 递归读取所有 JSON 文件
        const readDefinitions = (dir: string) => {
            const files = fs.readdirSync(dir);
            for (const file of files) {
                const fullPath = path.join(dir, file);
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory()) {
                    readDefinitions(fullPath);
                } else if (file.endsWith('.json')) {
                    try {
                        const content = fs.readFileSync(fullPath, 'utf8');
                        const def = JSON.parse(content);
                        if (def.name && def.category) {
                            const key = `${def.category}/${def.name}`;
                            this.userDefinitions.set(key, def);
                            definitions.push(def);
                        }
                    } catch (error) {
                        console.error(`Failed to load node definition from ${fullPath}:`, error);
                    }
                }
            }
        };

        readDefinitions(nodeDir);
        console.log(`Loaded ${definitions.length} user node definitions`);
        return definitions;
    }

    /**
     * 同步默认节点到用户目录
     */
    public async syncDefaultNodesToUser(nodeDirectory: string): Promise<void> {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            return;
        }

        const nodeDir = path.join(workspaceFolder.uri.fsPath, nodeDirectory);
        let syncedCount = 0;

        for (const defaultDef of this.defaultDefinitions) {
            // 检查用户是否已有此节点定义
            if (!this.userDefinitions.has(defaultDef.name)) {
                // 创建类别目录
                const categoryDir = path.join(nodeDir, defaultDef.category);
                if (!fs.existsSync(categoryDir)) {
                    fs.mkdirSync(categoryDir, { recursive: true });
                }

                // 写入节点定义文件
                const defPath = path.join(categoryDir, `${defaultDef.name}.json`);
                const content = JSON.stringify(defaultDef, null, 2);
                fs.writeFileSync(defPath, content, 'utf8');
                
                syncedCount++;
                console.log(`Synced default node ${defaultDef.name} to user directory`);
            }
        }

        if (syncedCount > 0) {
            vscode.window.showInformationMessage(
                `已同步 ${syncedCount} 个默认节点定义到用户目录。请实现相应的节点逻辑。`
            );
        }
    }

    /**
     * 获取所有节点定义（合并默认和用户定义）
     */
    public getAllDefinitions(): NodeDefinition[] {
        const allDefs = new Map<string, NodeDefinition>();
        
        // 先添加默认定义
        for (const def of this.defaultDefinitions) {
            allDefs.set(def.name, def);
        }
        
        // 用户定义覆盖默认定义
        for (const [id, def] of this.userDefinitions) {
            allDefs.set(id, def);
        }
        
        return Array.from(allDefs.values());
    }

    /**
     * 创建新的节点定义
     */
    public async createNodeDefinition(nodeDirectory: string, definition: NodeDefinition): Promise<void> {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder found');
        }

        // 验证节点名称
        const validation = validateNodeName(definition.name);
        if (!validation.valid) {
            throw new Error(`节点名称无效: ${validation.error}`);
        }

        // 创建类别目录
        const categoryDir = path.join(workspaceFolder.uri.fsPath, nodeDirectory, definition.category);
        if (!fs.existsSync(categoryDir)) {
            fs.mkdirSync(categoryDir, { recursive: true });
        }

        // 写入节点定义文件
        const defPath = path.join(categoryDir, `${definition.name}.json`);
        const content = JSON.stringify(definition, null, 2);
        fs.writeFileSync(defPath, content, 'utf8');
        
        // 更新用户定义缓存
        this.userDefinitions.set(definition.name, definition);
        
        console.log(`Created node definition: ${definition.name}`);
    }

    /**
     * 检查缺失的节点并提示用户
     */
    public async checkMissingNodes(nodeDirectory: string): Promise<void> {
        const missingNodes: NodeDefinition[] = [];
        
        // 检查哪些默认节点未实现
        for (const defaultDef of this.defaultDefinitions) {
            if (!this.userDefinitions.has(defaultDef.name)) {
                missingNodes.push(defaultDef);
            }
        }
        
        if (missingNodes.length === 0) {
            return;
        }
        
        // 显示缺失节点列表
        const nodeList = missingNodes.map(n => `• ${n.name} (${n.name})`).join('\n');
        const message = `检测到以下默认节点尚未实现：\n${nodeList}`;
        
        const action = await vscode.window.showWarningMessage(
            message,
            '生成节点定义',
            '更换节点目录',
            '忽略'
        );
        
        if (action === '生成节点定义') {
            await this.syncDefaultNodesToUser(nodeDirectory);
            vscode.window.showInformationMessage(
                `已生成 ${missingNodes.length} 个节点定义文件，请实现相应的节点逻辑。`
            );
        } else if (action === '更换节点目录') {
            // 触发设置更新
            vscode.commands.executeCommand('workbench.action.openSettings', 'janus.nodeDirectory');
        }
    }

    /**
     * 获取缺失的节点列表
     */
    public getMissingNodes(): NodeDefinition[] {
        const missing: NodeDefinition[] = [];
        for (const defaultDef of this.defaultDefinitions) {
            if (!this.userDefinitions.has(defaultDef.name)) {
                missing.push(defaultDef);
            }
        }
        return missing;
    }
}