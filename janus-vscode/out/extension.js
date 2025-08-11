"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const child_process_1 = require("child_process");
const util_1 = require("util");
const Handlebars = __importStar(require("handlebars"));
const WorkflowDesignerPanel_1 = require("./webview/WorkflowDesignerPanel");
const execAsync = (0, util_1.promisify)(child_process_1.exec);
function activate(context) {
    console.log('--- Janus VSCode Extension ACTIVATING ---');
    // 健壮的工作区检查函数
    const checkWorkspace = () => {
        if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
            console.log('No workspace folder found.');
            return null;
        }
        return vscode.workspace.workspaceFolders[0];
    };
    // 注册命令：新建工作流服务
    const newWorkflowServiceDisposable = vscode.commands.registerCommand('janus.newWorkflowService', async () => {
        const folderUri = await vscode.window.showOpenDialog({
            canSelectFolders: true,
            canSelectFiles: false,
            canSelectMany: false,
            openLabel: '选择项目目录'
        });
        if (folderUri && folderUri[0]) {
            try {
                await createWorkflowService(folderUri[0].fsPath);
                vscode.window.showInformationMessage('Janus工作流服务已创建！');
            }
            catch (error) {
                vscode.window.showErrorMessage(`创建工作流服务失败: ${error}`);
            }
        }
    });
    // 注册命令：开发模式运行
    const runInDevelopmentModeDisposable = vscode.commands.registerCommand('janus.runInDevelopmentMode', async () => {
        const workspaceFolder = checkWorkspace();
        if (!workspaceFolder) {
            vscode.window.showErrorMessage('请先打开一个工作区文件夹');
            return;
        }
        const enginePath = path.join(workspaceFolder.uri.fsPath, 'janus-engine');
        if (!fs.existsSync(enginePath)) {
            vscode.window.showErrorMessage('未找到janus-engine目录，请确保在Janus项目根目录中打开工作区');
            return;
        }
        const terminal = vscode.window.createTerminal({
            name: 'Janus开发服务器',
            cwd: enginePath
        });
        terminal.show();
        terminal.sendText('go run -tags=dev ./cmd/janus/');
        vscode.window.showInformationMessage('Janus开发服务器已启动');
    });
    // 注册命令：生产模式构建
    const buildForProductionDisposable = vscode.commands.registerCommand('janus.buildForProduction', async () => {
        const workspaceFolder = checkWorkspace();
        if (!workspaceFolder) {
            vscode.window.showErrorMessage('请先打开一个工作区文件夹');
            return;
        }
        const enginePath = path.join(workspaceFolder.uri.fsPath, 'janus-engine');
        if (!fs.existsSync(enginePath)) {
            vscode.window.showErrorMessage('未找到janus-engine目录，请确保在Janus项目根目录中打开工作区');
            return;
        }
        const terminal = vscode.window.createTerminal({
            name: 'Janus构建',
            cwd: enginePath
        });
        terminal.show();
        terminal.sendText('go build -o ./build/janus-server ./cmd/janus/');
        vscode.window.showInformationMessage('正在构建生产版本...');
    });
    // 注册命令：打开工作流设计器
    console.log('Registering command: janus-vscode.open-designer');
    const openDesignerDisposable = vscode.commands.registerCommand('janus-vscode.open-designer', (uri) => {
        const workspaceFolder = checkWorkspace();
        if (!workspaceFolder) {
            vscode.window.showErrorMessage('请先打开一个工作区文件夹。');
            return;
        }
        // If no specific URI is provided, create panel with workflow browser mode
        if (!uri) {
            // Create or show the panel in browser mode
            WorkflowDesignerPanel_1.WorkflowDesignerPanel.createOrShowWithBrowser(context.extensionUri, context);
            return;
        }
        // If a specific workflow file is provided, open it directly
        const workflowFilePath = uri.fsPath;
        if (!fs.existsSync(workflowFilePath)) {
            vscode.window.showWarningMessage(`工作流文件不存在: ${path.basename(workflowFilePath)}`, '创建').then(selection => {
                if (selection === '创建') {
                    const defaultContent = { janusVersion: "1.0", name: "New Workflow", nodes: [], edges: [] };
                    fs.writeFileSync(workflowFilePath, JSON.stringify(defaultContent, null, 2));
                    WorkflowDesignerPanel_1.WorkflowDesignerPanel.createOrShow(context.extensionUri, workflowFilePath, context);
                }
            });
        }
        else {
            WorkflowDesignerPanel_1.WorkflowDesignerPanel.createOrShow(context.extensionUri, workflowFilePath, context);
        }
    });
    // 注册命令：创建工作流
    console.log('Registering command: janus-vscode.create-workflow');
    const createWorkflowDisposable = vscode.commands.registerCommand('janus-vscode.create-workflow', async () => {
        const workspaceFolder = checkWorkspace();
        if (!workspaceFolder) {
            vscode.window.showErrorMessage('请在工作区内操作。');
            return;
        }
        const result = await vscode.window.showInputBox({
            prompt: '输入新工作流的文件名',
            value: 'my-workflow.json',
        });
        if (result) {
            const newWorkflowUri = vscode.Uri.joinPath(workspaceFolder.uri, result);
            if (fs.existsSync(newWorkflowUri.fsPath)) {
                vscode.window.showErrorMessage('该文件已存在。');
                return;
            }
            const defaultContent = { janusVersion: "1.0", name: "New Workflow", nodes: [], edges: [] };
            await vscode.workspace.fs.writeFile(newWorkflowUri, Buffer.from(JSON.stringify(defaultContent, null, 2)));
            vscode.commands.executeCommand('janus-vscode.open-designer', newWorkflowUri);
        }
    });
    // 注册命令：生成节点
    console.log('Registering command: janus-vscode.generate-node-from-definition');
    const generateNodeDisposable = vscode.commands.registerCommand('janus-vscode.generate-node-from-definition', (uri) => {
        if (!uri) {
            vscode.window.showWarningMessage("请从文件浏览器右键菜单中选择一个节点定义文件来执行此命令。");
            return;
        }
        generateNodeFromDefinition(uri, context);
    });
    // 自动检测工作流文件并提供相关操作
    const workflowFileWatcher = vscode.workspace.createFileSystemWatcher('**/janus-workflow.json');
    workflowFileWatcher.onDidCreate((uri) => {
        vscode.window.showInformationMessage('检测到工作流文件，是否打开设计器？', '打开设计器').then((selection) => {
            if (selection === '打开设计器') {
                WorkflowDesignerPanel_1.WorkflowDesignerPanel.createOrShow(context.extensionUri, uri.fsPath, context);
            }
        });
    });
    // 注册所有disposables
    context.subscriptions.push(newWorkflowServiceDisposable, runInDevelopmentModeDisposable, buildForProductionDisposable, openDesignerDisposable, createWorkflowDisposable, generateNodeDisposable, workflowFileWatcher);
    // 如果当前工作区包含janus.yaml文件，显示欢迎消息
    const currentWorkspace = checkWorkspace();
    if (currentWorkspace) {
        const configPath = path.join(currentWorkspace.uri.fsPath, 'janus.yaml');
        if (fs.existsSync(configPath)) {
            setTimeout(() => {
                vscode.window.showInformationMessage('检测到Janus项目，是否打开工作流设计器？', '打开设计器').then((selection) => {
                    if (selection === '打开设计器') {
                        vscode.commands.executeCommand('janus-vscode.open-designer');
                    }
                });
            }, 1000); // 延迟1秒，确保插件完全激活
        }
    }
    console.log('--- Janus VSCode Extension ACTIVATION COMPLETE ---');
}
exports.activate = activate;
async function createWorkflowService(projectPath) {
    // 创建项目目录结构
    const directories = [
        '.github/workflows',
        'docs',
        'janus-engine/cmd/janus',
        'janus-engine/internal/engine',
        'janus-engine/internal/interpreter',
        'janus-engine/internal/node',
        'janus-engine/api',
        'pkg/workflow'
    ];
    for (const dir of directories) {
        const fullPath = path.join(projectPath, dir);
        if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, { recursive: true });
        }
    }
    // 创建janus.yaml配置文件
    const janusConfigPath = path.join(projectPath, 'janus.yaml');
    const janusConfig = `
name: "My Janus Workflow Service"
version: "1.0.0"
description: "A Janus workflow service"
engine:
  go_version: "1.21"
  dependencies: []
`;
    fs.writeFileSync(janusConfigPath, janusConfig.trim());
    // 创建默认工作流文件
    const workflowPath = path.join(projectPath, 'janus-workflow.json');
    await createDefaultWorkflow(workflowPath);
    // 创建基础Go模块
    const goModPath = path.join(projectPath, 'janus-engine', 'go.mod');
    const goModContent = `module janus-engine

go 1.21

require (
    github.com/traefik/yaegi v0.15.1
)
`;
    fs.writeFileSync(goModPath, goModContent);
    // 创建README文件
    const readmePath = path.join(projectPath, 'README.md');
    const readmeContent = `# Janus工作流服务

这是一个使用Janus框架创建的工作流服务。

## 开发模式运行

使用VS Code命令面板执行 \`Janus: Run in Development Mode\`

## 生产模式构建

使用VS Code命令面板执行 \`Janus: Build for Production\`

## 工作流设计

使用VS Code命令面板执行 \`Janus: Open Workflow Designer\`
`;
    fs.writeFileSync(readmePath, readmeContent);
}
async function createDefaultWorkflow(workflowPath) {
    const defaultWorkflow = {
        janusVersion: "1.0.0",
        name: "Default Workflow",
        description: "A default workflow created by Janus",
        nodes: [
            {
                id: "start-node",
                type: "StartNode",
                position: { x: 100, y: 100 },
                parameters: {}
            },
            {
                id: "http-request-node",
                type: "HttpRequest",
                position: { x: 300, y: 100 },
                parameters: {
                    url: "https://api.example.com/data",
                    method: "GET",
                    headers: {}
                }
            },
            {
                id: "end-node",
                type: "EndNode",
                position: { x: 500, y: 100 },
                parameters: {}
            }
        ],
        edges: [
            {
                id: "edge-1",
                source: "start-node",
                sourceHandle: "output",
                target: "http-request-node",
                targetHandle: "input"
            },
            {
                id: "edge-2",
                source: "http-request-node",
                sourceHandle: "output",
                target: "end-node",
                targetHandle: "input"
            }
        ]
    };
    fs.writeFileSync(workflowPath, JSON.stringify(defaultWorkflow, null, 2));
}
async function addDependencyToProject(dependency) {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
        vscode.window.showErrorMessage('请先打开一个工作区文件夹');
        return;
    }
    const enginePath = path.join(workspaceFolder.uri.fsPath, 'janus-engine');
    if (!fs.existsSync(enginePath)) {
        vscode.window.showErrorMessage('未找到janus-engine目录，请确保在Janus项目根目录中打开工作区');
        return;
    }
    try {
        // 添加Go依赖
        await execAsync(`go get ${dependency}`, { cwd: enginePath });
        // 提取Yaegi符号（如果需要）
        try {
            await execAsync(`yaegi extract ${dependency}`, { cwd: enginePath });
            vscode.window.showInformationMessage(`依赖 ${dependency} 已添加并提取符号`);
        }
        catch (error) {
            vscode.window.showInformationMessage(`依赖 ${dependency} 已添加（符号提取失败，可能不需要）`);
        }
    }
    catch (error) {
        vscode.window.showErrorMessage(`添加依赖失败: ${error}`);
    }
}
async function generateNodeFromDefinition(definitionUri, context) {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
        vscode.window.showErrorMessage('请在工作区内操作以生成节点。');
        return;
    }
    try {
        // 1. Read node definition file
        const definitionContent = await vscode.workspace.fs.readFile(definitionUri);
        const definition = JSON.parse(definitionContent.toString());
        // Basic validation
        if (!definition.name || !definition.type) {
            vscode.window.showErrorMessage('节点定义文件缺少 "name" 或 "type" 字段。');
            return;
        }
        // 2. Load janus-settings.json to get all template configurations
        const settingsPath = path.join(workspaceFolder.uri.fsPath, '.vscode', 'janus-settings.json');
        let templateConfigs = {};
        if (fs.existsSync(settingsPath)) {
            const settingsContent = fs.readFileSync(settingsPath, 'utf-8');
            const settings = JSON.parse(settingsContent);
            templateConfigs = settings.templatePaths || {};
        }
        else {
            // Fallback to default templates if no settings file
            templateConfigs = {
                'node': {
                    templatePath: 'templates/node.go.tpl',
                    outputPath: 'janus_engine/internal/nodes/{{category}}/{{node_type}}.go'
                },
                'node_impl': {
                    templatePath: 'templates/node_impl.go.tpl',
                    outputPath: 'janus_engine/internal/nodes/{{category}}/{{node_type}}_impl.go'
                }
            };
        }
        // 3. Prepare template data with all possible variables
        const category = definition.category || 'custom';
        const nodeType = definition.type.toLowerCase().replace(/node$/, '');
        const nodeName = definition.name;
        const templateData = {
            TypeName: definition.type,
            NodeName: nodeName,
            node_name: nodeType,
            node_type: nodeType,
            category: category,
            // Add all fields from definition for maximum flexibility
            ...definition
        };
        // 4. Process each template configuration
        const generatedFiles = [];
        for (const [templateKey, templateConfig] of Object.entries(templateConfigs)) {
            if (!templateConfig || typeof templateConfig !== 'object')
                continue;
            const config = templateConfig;
            const templatePath = config.templatePath;
            const outputPathPattern = config.outputPath;
            if (!templatePath || !outputPathPattern) {
                console.warn(`Skipping template ${templateKey}: missing templatePath or outputPath`);
                continue;
            }
            // Resolve template file path
            let templateUri;
            if (path.isAbsolute(templatePath)) {
                templateUri = vscode.Uri.file(templatePath);
            }
            else {
                // Try relative to workspace first
                const workspaceTemplatePath = path.join(workspaceFolder.uri.fsPath, templatePath);
                if (fs.existsSync(workspaceTemplatePath)) {
                    templateUri = vscode.Uri.file(workspaceTemplatePath);
                }
                else {
                    // Fall back to extension templates
                    templateUri = vscode.Uri.joinPath(context.extensionUri, templatePath);
                }
            }
            // Check if template file exists
            try {
                await vscode.workspace.fs.stat(templateUri);
            }
            catch {
                console.warn(`Template file not found: ${templatePath}`);
                continue;
            }
            // Read and compile template
            const templateContent = (await vscode.workspace.fs.readFile(templateUri)).toString();
            const compiledTemplate = Handlebars.compile(templateContent);
            const generatedCode = compiledTemplate(templateData);
            // Process output path with Handlebars
            const outputPathCompiled = Handlebars.compile(outputPathPattern);
            const outputPath = outputPathCompiled(templateData);
            // Create full output path
            const fullOutputPath = path.join(workspaceFolder.uri.fsPath, outputPath);
            const outputUri = vscode.Uri.file(fullOutputPath);
            // Ensure output directory exists
            const outputDir = path.dirname(fullOutputPath);
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }
            // Write generated file
            await vscode.workspace.fs.writeFile(outputUri, Buffer.from(generatedCode));
            generatedFiles.push(outputUri);
            console.log(`Generated ${templateKey}: ${outputPath}`);
        }
        if (generatedFiles.length === 0) {
            vscode.window.showWarningMessage('没有生成任何文件。请检查模板配置。');
            return;
        }
        // Show success message with option to open files
        vscode.window.showInformationMessage(`成功生成节点 '${definition.name}'! 生成了 ${generatedFiles.length} 个文件。`, '打开文件').then(selection => {
            if (selection === '打开文件' && generatedFiles.length > 0) {
                // Open the first implementation file (usually the most important one)
                const implFile = generatedFiles.find(f => f.fsPath.includes('_impl.go')) || generatedFiles[0];
                vscode.window.showTextDocument(implFile);
            }
        });
    }
    catch (error) {
        vscode.window.showErrorMessage(`生成节点失败: ${error.message}`);
    }
}
function deactivate() {
    console.log('Janus工作流插件已停用');
}
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map