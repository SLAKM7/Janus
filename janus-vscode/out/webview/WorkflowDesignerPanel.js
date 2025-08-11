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
exports.WorkflowDesignerPanel = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const Handlebars = __importStar(require("handlebars"));
const yaml = __importStar(require("js-yaml"));
const NodeDefinitionService_1 = require("../services/NodeDefinitionService");
class WorkflowDesignerPanel {
    static createOrShow(extensionUri, workflowFilePath, context) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
        // 如果面板已经存在，就显示它
        if (WorkflowDesignerPanel.currentPanel) {
            WorkflowDesignerPanel.currentPanel._panel.reveal(column);
            WorkflowDesignerPanel.currentPanel._workflowFilePath = workflowFilePath;
            WorkflowDesignerPanel.currentPanel._loadWorkflow();
            return;
        }
        // 创建新面板
        const panel = vscode.window.createWebviewPanel('janusWorkflowDesigner', 'Janus 工作流设计器', column || vscode.ViewColumn.One, {
            enableScripts: true,
            retainContextWhenHidden: true,
            localResourceRoots: [
                vscode.Uri.joinPath(extensionUri, 'webview-ui')
            ],
            enableCommandUris: false,
            enableFindWidget: false
        });
        WorkflowDesignerPanel.currentPanel = new WorkflowDesignerPanel(panel, extensionUri, workflowFilePath, false, context);
    }
    static createOrShowWithBrowser(extensionUri, context) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
        // 如果面板已经存在，就显示工作流浏览器
        if (WorkflowDesignerPanel.currentPanel) {
            WorkflowDesignerPanel.currentPanel._panel.reveal(column);
            // Send message to open workflow browser
            WorkflowDesignerPanel.currentPanel._panel.webview.postMessage({
                command: 'openWorkflowBrowser'
            });
            return;
        }
        // 创建新面板
        const panel = vscode.window.createWebviewPanel('janusWorkflowDesigner', 'Janus 工作流设计器', column || vscode.ViewColumn.One, {
            enableScripts: true,
            retainContextWhenHidden: true,
            localResourceRoots: [
                vscode.Uri.joinPath(extensionUri, 'webview-ui')
            ],
            enableCommandUris: false,
            enableFindWidget: false
        });
        // Create panel without a specific workflow file
        WorkflowDesignerPanel.currentPanel = new WorkflowDesignerPanel(panel, extensionUri, '', // Empty workflow path
        true, // browserMode flag
        context);
    }
    constructor(panel, extensionUri, workflowFilePath, browserMode = false, context) {
        this._disposables = [];
        this._nodeDefinitions = [];
        this._settings = {};
        this._panel = panel;
        this._extensionUri = extensionUri;
        this._workflowFilePath = workflowFilePath;
        // 初始化节点定义服务
        if (context) {
            this._nodeDefinitionService = new NodeDefinitionService_1.NodeDefinitionService(context);
        }
        // 首先加载设置，然后加载节点定义
        this._loadSettings();
        this._loadNodeDefinitions();
        // 设置 HTML 内容
        this._panel.webview.html = this._getHtmlForWebview();
        // 处理面板被关闭的事件
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        // 处理来自 webview 的消息
        this._panel.webview.onDidReceiveMessage((message) => {
            switch (message.command) {
                case 'workflowUpdated':
                    this._saveWorkflow(message.data);
                    break;
                case 'getNodeParameters':
                    this._getNodeParameters(message.data.nodeId);
                    break;
                case 'jumpToCode':
                    this._jumpToCode(message.data.filePath, message.data.functionName);
                    break;
                case 'ready':
                    this._loadWorkflow();
                    this._sendNodeDefinitions();
                    this._getSettings(); // 发送设置给 webview
                    break;
                case 'loadNodeDefinitions':
                    this._loadSettings(); // 重新加载设置
                    this._loadNodeDefinitions();
                    this._sendNodeDefinitions();
                    break;
                case 'getSettings':
                    this._getSettings();
                    break;
                case 'updateSettings':
                    this._updateSettings(message.data);
                    break;
                case 'updateTheme':
                    this._updateTheme(message.data);
                    break;
                case 'createNodeDefinition':
                    this._createNodeDefinition(message.data);
                    break;
                case 'generateNodeTemplates':
                    this._generateNodeTemplates(message.data);
                    break;
                case 'saveWorkflow':
                    this._saveWorkflow(message.data);
                    break;
                case 'showError':
                    vscode.window.showErrorMessage(message.data);
                    break;
                case 'getWorkflowDirectory':
                    this._getWorkflowDirectory();
                    break;
                case 'selectWorkflowDirectory':
                    this._selectWorkflowDirectory();
                    break;
                case 'loadWorkflows':
                    this._loadWorkflows();
                    break;
                case 'createNewWorkflow':
                    this._createNewWorkflow();
                    break;
                case 'openWorkflow':
                    this._openWorkflow(message.data);
                    break;
                case 'editWorkflowMetadata':
                    this._editWorkflowMetadata(message.data);
                    break;
                case 'loadAllNodeDefinitions':
                    this._loadAllNodeDefinitions();
                    break;
                case 'implementNodeDefinitions':
                    this._implementNodeDefinitions(message.data);
                    break;
                case 'editNodeDefinition':
                    this._editNodeDefinition(message.data);
                    break;
                case 'showMessage':
                    if (message.data.type === 'info') {
                        vscode.window.showInformationMessage(message.data.text);
                    }
                    else if (message.data.type === 'warning') {
                        vscode.window.showWarningMessage(message.data.text);
                    }
                    else if (message.data.type === 'error') {
                        vscode.window.showErrorMessage(message.data.text);
                    }
                    break;
            }
        }, null, this._disposables);
    }
    _getHtmlForWebview() {
        const webview = this._panel.webview;
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'webview-ui', 'dist', 'bundle.js'));
        // Use a nonce to only allow specific scripts to be run
        const nonce = getNonce();
        return `
            <!DOCTYPE html>
            <html lang="zh-CN">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <meta name="referrer" content="no-referrer">
                <title>Janus 工作流设计器</title>
            </head>
            <body>
                <div id="root"></div>
                <script nonce="${nonce}" src="${scriptUri}"></script>
            </body>
            </html>
        `;
    }
    async _loadWorkflow() {
        try {
            // If workflow file path is empty or doesn't exist, open the workflow browser
            if (!this._workflowFilePath || !fs.existsSync(this._workflowFilePath)) {
                // Send empty workflow to initialize the canvas
                const emptyWorkflow = {
                    janusVersion: "1.0.0",
                    name: "新工作流",
                    description: "请从工作流浏览器中选择或创建工作流",
                    nodes: [],
                    edges: []
                };
                this._panel.webview.postMessage({
                    command: 'loadWorkflow',
                    data: emptyWorkflow
                });
                // Open workflow browser after a short delay
                setTimeout(() => {
                    this._panel.webview.postMessage({
                        command: 'openWorkflowBrowser'
                    });
                }, 300);
                return;
            }
            let workflowData;
            const workflowContent = fs.readFileSync(this._workflowFilePath, 'utf8');
            workflowData = JSON.parse(workflowContent);
            // 检查节点实现（如果节点定义服务可用）
            if (this._nodeDefinitionService && this._settings.nodeDirectory) {
                await this._checkNodeImplementations(workflowData);
            }
            // Check if workflow has a trigger node
            if (!this._hasTriggerNode(workflowData)) {
                // Prompt user to add a trigger node
                const addTrigger = await this._promptForTriggerNode();
                if (addTrigger) {
                    workflowData.nodes.unshift(addTrigger);
                    // Save the updated workflow
                    fs.writeFileSync(this._workflowFilePath, JSON.stringify(workflowData, null, 2));
                }
            }
            this._panel.webview.postMessage({
                command: 'loadWorkflow',
                data: workflowData
            });
        }
        catch (error) {
            vscode.window.showErrorMessage(`加载工作流失败: ${error}`);
            // 发送一个基本的工作流给 webview 避免崩溃
            const fallbackWorkflow = {
                janusVersion: "1.0.0",
                name: "工作流",
                nodes: [],
                edges: []
            };
            this._panel.webview.postMessage({
                command: 'loadWorkflow',
                data: fallbackWorkflow
            });
        }
    }
    async _checkNodeImplementations(workflowData) {
        // 加载用户节点定义
        await this._nodeDefinitionService?.loadUserDefinitions(this._settings.nodeDirectory);
        // 获取工作流中使用的节点类型
        const usedNodeTypes = new Set();
        for (const node of workflowData.nodes || []) {
            if (node.type) {
                usedNodeTypes.add(node.type);
            }
        }
        // 检查缺失的节点
        const missingNodes = this._nodeDefinitionService?.getMissingNodes() || [];
        const workflowMissingNodes = missingNodes.filter(def => usedNodeTypes.has(def.name));
        if (workflowMissingNodes.length > 0) {
            // 显示缺失节点列表
            const nodeList = workflowMissingNodes.map(n => `• ${n.category} (${n.name})`).join('\n');
            const message = `工作流中使用的以下节点尚未实现：\n${nodeList}`;
            const action = await vscode.window.showWarningMessage(message, '生成节点定义', '更换节点目录', '继续加载');
            if (action === '生成节点定义') {
                await this._nodeDefinitionService?.syncDefaultNodesToUser(this._settings.nodeDirectory);
                // 重新加载节点定义
                this._loadNodeDefinitions();
                this._sendNodeDefinitions();
            }
            else if (action === '更换节点目录') {
                // 触发设置更新
                vscode.commands.executeCommand('workbench.action.openSettings', 'janus.nodeDirectory');
            }
        }
        // 同步所有默认节点（如果用户目录缺少）
        await this._nodeDefinitionService?.syncDefaultNodesToUser(this._settings.nodeDirectory);
    }
    _hasTriggerNode(workflowData) {
        if (!workflowData.nodes || workflowData.nodes.length === 0) {
            return false;
        }
        // Check if any node is a trigger type
        const triggerTypes = ['start', 'http_trigger', 'timer_trigger', 'webhook_trigger', 'file_watch_trigger'];
        return workflowData.nodes.some(node => triggerTypes.includes(node.type));
    }
    async _promptForTriggerNode() {
        const triggerTypes = [
            { label: '手动触发 (Start)', description: '通过手动执行启动工作流', value: 'start' },
            { label: 'HTTP 触发', description: '通过 HTTP 请求触发工作流', value: 'http' },
            { label: '定时器触发', description: '按照设定的时间间隔自动触发', value: 'timer' },
            { label: 'Webhook 触发', description: '通过外部 Webhook 事件触发', value: 'webhook' },
            { label: '文件监控触发', description: '监控文件变化触发工作流', value: 'file_watch' },
            { label: '不添加触发器', description: '稍后手动添加', value: 'none' }
        ];
        const selectedTrigger = await vscode.window.showQuickPick(triggerTypes, {
            placeHolder: '工作流需要一个触发器，请选择触发类型',
            canPickMany: false
        });
        if (!selectedTrigger || selectedTrigger.value === 'none') {
            return null;
        }
        const triggerId = `${selectedTrigger.value}_${Date.now()}`;
        return this._createTriggerNode(triggerId, selectedTrigger.value);
    }
    _saveWorkflow(workflowData) {
        try {
            fs.writeFileSync(this._workflowFilePath, JSON.stringify(workflowData, null, 2));
            vscode.window.showInformationMessage('工作流已保存');
        }
        catch (error) {
            vscode.window.showErrorMessage(`保存工作流失败: ${error}`);
        }
    }
    _loadSettings() {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                this._settings = this._getDefaultSettings();
                return;
            }
            // Try to read settings from .vscode/janus-settings.json
            const settingsPath = path.join(workspaceFolder.uri.fsPath, '.vscode', 'janus-settings.json');
            if (fs.existsSync(settingsPath)) {
                const settingsContent = fs.readFileSync(settingsPath, 'utf8');
                this._settings = { ...this._getDefaultSettings(), ...JSON.parse(settingsContent) };
            }
            else {
                // Fallback to VS Code configuration for backward compatibility
                const config = vscode.workspace.getConfiguration('janus');
                this._settings = {
                    ...this._getDefaultSettings(),
                    nodeDirectory: config.get('nodeDirectory') || this._getDefaultSettings().nodeDirectory,
                    executablePath: config.get('executablePath') || this._getDefaultSettings().executablePath,
                    templatePaths: config.get('templatePaths') || this._getDefaultSettings().templatePaths,
                    historyMaxSize: config.get('historyMaxSize') || this._getDefaultSettings().historyMaxSize,
                    autoSave: config.get('autoSave') || this._getDefaultSettings().autoSave,
                    theme: config.get('theme') || this._getDefaultSettings().theme
                };
            }
        }
        catch (error) {
            console.warn('加载设置失败，使用默认设置:', error);
            this._settings = this._getDefaultSettings();
        }
    }
    _getDefaultSettings() {
        return {
            nodeDirectory: 'janus_engine/nodes/definitions',
            executablePath: './janus.exe',
            templatePaths: {},
            historyMaxSize: 50,
            autoSave: false,
            theme: 'nebula',
            workflowDirectory: ''
        };
    }
    _getSettings() {
        try {
            this._panel.webview.postMessage({
                command: 'setSettings',
                data: this._settings,
            });
        }
        catch (error) {
            vscode.window.showErrorMessage(`获取设置失败: ${error}`);
            this._panel.webview.postMessage({
                command: 'setSettings',
                data: this._getDefaultSettings(),
            });
        }
    }
    async _updateSettings(settings) {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                vscode.window.showErrorMessage('未找到工作区：无法保存设置');
                return;
            }
            // Update internal settings
            this._settings = { ...this._settings, ...settings };
            // Create .vscode directory if it doesn't exist
            const vscodeDir = path.join(workspaceFolder.uri.fsPath, '.vscode');
            if (!fs.existsSync(vscodeDir)) {
                fs.mkdirSync(vscodeDir, { recursive: true });
            }
            // Save settings to .vscode/janus-settings.json
            const settingsPath = path.join(vscodeDir, 'janus-settings.json');
            const settingsContent = JSON.stringify(this._settings, null, 2);
            fs.writeFileSync(settingsPath, settingsContent, 'utf8');
            vscode.window.showInformationMessage('设置已保存到 .vscode/janus-settings.json');
            // Reload node definitions if nodeDirectory changed
            if (settings.nodeDirectory) {
                this._loadNodeDefinitions();
                this._sendNodeDefinitions();
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`保存设置失败: ${error}`);
        }
    }
    async _updateTheme(theme) {
        try {
            console.log('_updateTheme called with theme:', theme);
            // 使用统一的设置更新方法
            await this._updateSettings({ theme });
            console.log('Theme successfully updated:', theme);
        }
        catch (error) {
            console.error('Error in _updateTheme:', error);
            vscode.window.showErrorMessage(`保存主题设置失败: ${error}`);
        }
    }
    _getNodeParameters(nodeId) {
        // 这是一个示例实现，实际应该根据节点ID获取具体参数
        const parameters = {
            nodeId,
            parameters: {
                // 示例参数
                url: 'https://api.example.com',
                method: 'GET'
            }
        };
        this._panel.webview.postMessage({
            command: 'updateNodeParameters',
            data: parameters
        });
    }
    async _jumpToCode(filePath, functionName) {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                vscode.window.showErrorMessage('未找到工作区');
                return;
            }
            const fullPath = path.join(workspaceFolder.uri.fsPath, filePath);
            if (fs.existsSync(fullPath)) {
                const document = await vscode.workspace.openTextDocument(fullPath);
                const editor = await vscode.window.showTextDocument(document);
                // 尝试找到函数
                const text = document.getText();
                const functionPattern = new RegExp(`func\\s+${functionName}\\s*\\(`, 'g');
                const match = functionPattern.exec(text);
                if (match) {
                    const position = document.positionAt(match.index);
                    editor.selection = new vscode.Selection(position, position);
                    editor.revealRange(new vscode.Range(position, position));
                }
            }
            else {
                vscode.window.showWarningMessage(`文件不存在: ${filePath}`);
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`跳转到代码失败: ${error}`);
        }
    }
    async _createNodeDefinition(nodeDefinition) {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            vscode.window.showErrorMessage('无法创建节点定义：未找到工作区');
            return;
        }
        if (!nodeDefinition.name || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(nodeDefinition.name)) {
            vscode.window.showErrorMessage('无法创建节点定义：无效的节点名称。名称必须只包含字母、数字、下划线，且不能以数字开头。');
            return;
        }
        if (!nodeDefinition.category) {
            vscode.window.showErrorMessage('无法创建节点定义：必须指定节点类别。');
            return;
        }
        try {
            // 使用统一的配置管理
            const nodeDirectory = this._settings.nodeDirectory;
            // 创建按类别分类的目录结构：nodeDirectory/category/
            const categoryDir = vscode.Uri.joinPath(workspaceFolder.uri, nodeDirectory, nodeDefinition.category);
            // 确保类别目录存在
            try {
                await vscode.workspace.fs.createDirectory(categoryDir);
            }
            catch (error) {
                // 目录可能已存在，忽略错误
            }
            // 使用节点名称作为文件名：category/{{node_name}}.json
            const fileName = `${nodeDefinition.name}.json`;
            const filePath = vscode.Uri.joinPath(categoryDir, fileName);
            const fileContent = JSON.stringify(nodeDefinition, null, 2);
            const fileContentUint8 = new TextEncoder().encode(fileContent);
            await vscode.workspace.fs.writeFile(filePath, fileContentUint8);
            const relativePath = path.relative(workspaceFolder.uri.fsPath, filePath.fsPath);
            vscode.window.showInformationMessage(`节点定义 '${nodeDefinition.name}' 已保存至 ${relativePath}`);
            // 重新加载节点定义以包含新创建的节点
            this._loadNodeDefinitions();
            this._sendNodeDefinitions();
            // 重新加载设置以确保模板路径是最新的
            this._loadSettings();
            console.log('Current settings before template generation:', this._settings);
            // Automatically call template generation after creating node definition
            await this._generateNodeTemplates(nodeDefinition);
        }
        catch (error) {
            vscode.window.showErrorMessage(`创建节点定义失败: ${error}`);
        }
    }
    async _generateNodeTemplates(nodeDefinition) {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                vscode.window.showErrorMessage('无法生成模板：未找到工作区');
                return;
            }
            // 使用统一的配置管理
            const templatePaths = this._settings.templatePaths || {};
            console.log('Settings loaded:', this._settings);
            console.log('Template paths from settings:', templatePaths);
            // 对于旧的配置格式，将 'path' 转换为 'templatePath'
            for (const [key, config] of Object.entries(templatePaths)) {
                const configObj = config;
                if (configObj.path && !configObj.templatePath) {
                    configObj.templatePath = configObj.path;
                    delete configObj.path;
                }
                if (configObj.fileNamingRule && !configObj.outputPath.includes('{{')) {
                    // 如果 outputPath 不包含变量，将 fileNamingRule 添加到路径中
                    configObj.outputPath = path.join(configObj.outputPath, configObj.fileNamingRule + (configObj.fileExtension || ''));
                }
            }
            console.log('Template paths after processing:', templatePaths);
            if (Object.keys(templatePaths).length === 0) {
                console.log('No template paths configured, skipping template generation');
                vscode.window.showWarningMessage(`未配置模板路径，跳过模板生成。\n\n` +
                    `请在工作区根目录创建 .vscode/janus-settings.json 文件并配置 templatePaths。\n` +
                    `参考 TEMPLATE_CONFIGURATION.md 了解配置方法。`);
                return;
            }
            let successCount = 0;
            let errorCount = 0;
            const errors = [];
            // Iterate through templatePaths configuration
            for (const [templateName, templateConfig] of Object.entries(templatePaths)) {
                try {
                    console.log(`Generating template: ${templateName}`);
                    const config = templateConfig;
                    console.log(`Template config:`, config);
                    await this._generateSingleTemplate(nodeDefinition, templateName, config, workspaceFolder.uri.fsPath);
                    successCount++;
                    console.log(`Successfully generated template: ${templateName}`);
                }
                catch (error) {
                    errorCount++;
                    errors.push(`${templateName}: ${error}`);
                    console.error(`Failed to generate template ${templateName}:`, error);
                }
            }
            // Show summary message
            if (errorCount === 0) {
                vscode.window.showInformationMessage(`模板生成完成，成功生成 ${successCount} 个文件`);
            }
            else if (successCount > 0) {
                vscode.window.showWarningMessage(`模板生成部分完成: ${successCount}, 失败: ${errorCount}，详细错误: ${errors.join('; ')}`);
            }
            else {
                vscode.window.showErrorMessage(`模板生成失败，详细错误: ${errors.join('; ')}`);
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`生成模板系统错误: ${error}`);
        }
    }
    async _generateSingleTemplate(nodeDefinition, templateName, templateConfig, workspacePath) {
        const { templatePath, outputPath, generateStrategy = 'create' } = templateConfig;
        if (!templatePath || !outputPath) {
            throw new Error('模板配置缺少 templatePath 或 outputPath');
        }
        // Resolve template file path (relative to workspace or absolute)
        const resolvedTemplatePath = path.isAbsolute(templatePath)
            ? templatePath
            : path.join(workspacePath, templatePath);
        if (!fs.existsSync(resolvedTemplatePath)) {
            throw new Error(`模板文件不存在: ${resolvedTemplatePath}`);
        }
        // Read template file
        const templateContent = fs.readFileSync(resolvedTemplatePath, 'utf8');
        // Prepare template variables
        const templateVars = {
            node_name: nodeDefinition.name.toLowerCase().replace(/node$/, ''),
            node_type: nodeDefinition.name.toLowerCase().replace(/node$/, ''),
            TypeName: this._toPascalCase(nodeDefinition.name),
            NodeName: nodeDefinition.name,
            inputs: nodeDefinition.inputs || [],
            outputs: nodeDefinition.outputs || [],
            description: nodeDefinition.description || '',
            category: nodeDefinition.category || 'custom',
            icon: nodeDefinition.icon || '',
            color: nodeDefinition.color || ''
        };
        console.log(`Template generation for ${templateName}:`);
        console.log('Template variables:', templateVars);
        console.log('Original output path:', outputPath);
        // Compile template with Handlebars
        const template = Handlebars.compile(templateContent);
        const generatedContent = template(templateVars);
        // Resolve output file path
        let resolvedOutputPath = outputPath;
        // Replace variables in output path
        for (const [key, value] of Object.entries(templateVars)) {
            const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
            resolvedOutputPath = resolvedOutputPath.replace(regex, String(value));
        }
        console.log('Resolved output path after variable replacement:', resolvedOutputPath);
        // Make output path absolute if relative
        if (!path.isAbsolute(resolvedOutputPath)) {
            resolvedOutputPath = path.join(workspacePath, resolvedOutputPath);
        }
        console.log('Final absolute output path:', resolvedOutputPath);
        // Check generateStrategy
        if (fs.existsSync(resolvedOutputPath)) {
            switch (generateStrategy) {
                case 'skip':
                    return; // Skip generation if file exists
                case 'create':
                    throw new Error(`文件已存在: ${resolvedOutputPath}`);
                case 'overwrite':
                    // Continue with generation
                    break;
                default:
                    throw new Error(`未知的生成策略: ${generateStrategy}`);
            }
        }
        // Create output directory if needed
        const outputDir = path.dirname(resolvedOutputPath);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        // Write the generated file
        fs.writeFileSync(resolvedOutputPath, generatedContent, 'utf8');
    }
    _toPascalCase(str) {
        return str
            .split(/[_-]/)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join('');
    }
    _loadNodeDefinitions() {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            this._nodeDefinitions = [];
            return;
        }
        // 使用统一的配置管理
        const nodeDirectory = this._settings.nodeDirectory;
        const definitionsPath = path.join(workspaceFolder.uri.fsPath, nodeDirectory);
        if (!fs.existsSync(definitionsPath)) {
            console.log(`节点定义目录不存在: ${definitionsPath}`);
            this._nodeDefinitions = [];
            return;
        }
        try {
            const definitions = [];
            // 递归搜索定义文件，包括分类目录
            const searchDefinitions = (searchPath) => {
                const items = fs.readdirSync(searchPath, { withFileTypes: true });
                for (const item of items) {
                    const itemPath = path.join(searchPath, item.name);
                    if (item.isDirectory()) {
                        // 递归搜索子目录（按类别分类的目录）
                        searchDefinitions(itemPath);
                    }
                    else if (item.isFile() && item.name.endsWith('.json')) {
                        try {
                            const content = fs.readFileSync(itemPath, 'utf-8');
                            const definition = JSON.parse(content);
                            // 如果定义文件没有 category，从文件路径推断
                            if (!definition.category) {
                                const relativePath = path.relative(definitionsPath, itemPath);
                                const pathParts = relativePath.split(path.sep);
                                if (pathParts.length > 1) {
                                    definition.category = pathParts[0]; // 使用第一级目录作为类别
                                }
                                else {
                                    definition.category = 'uncategorized'; // 默认类别
                                }
                            }
                            definitions.push(definition);
                        }
                        catch (error) {
                            console.warn(`Failed to parse node definition: ${itemPath}`, error);
                        }
                    }
                }
            };
            searchDefinitions(definitionsPath);
            this._nodeDefinitions = definitions;
            console.log(`成功加载 ${definitions.length} 个节点定义`);
        }
        catch (error) {
            vscode.window.showErrorMessage(`加载节点定义失败: ${error}`);
            this._nodeDefinitions = [];
        }
    }
    _sendNodeDefinitions() {
        this._panel.webview.postMessage({
            command: 'loadNodeDefinitions',
            data: this._nodeDefinitions
        });
    }
    async _getWorkflowDirectory() {
        try {
            // Check if workflowDirectory is set in settings
            if (this._settings.workflowDirectory) {
                // Convert relative path to absolute for file operations
                const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
                let absolutePath = this._settings.workflowDirectory;
                if (workspaceFolder && !path.isAbsolute(this._settings.workflowDirectory)) {
                    absolutePath = path.join(workspaceFolder.uri.fsPath, this._settings.workflowDirectory);
                }
                // Load workflows from the configured directory
                const workflows = await this._scanWorkflowDirectory(absolutePath);
                this._panel.webview.postMessage({
                    command: 'workflowDirectoryLoaded',
                    data: {
                        directory: this._settings.workflowDirectory,
                        workflows
                    }
                });
            }
            else {
                // No directory set, prompt user to select one
                this._panel.webview.postMessage({
                    command: 'workflowDirectoryNotSet'
                });
            }
        }
        catch (error) {
            this._panel.webview.postMessage({
                command: 'error',
                data: `获取工作流目录失败: ${error}`
            });
        }
    }
    async _selectWorkflowDirectory() {
        const options = {
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: '选择工作流目录'
        };
        const fileUri = await vscode.window.showOpenDialog(options);
        if (fileUri && fileUri[0]) {
            const absolutePath = fileUri[0].fsPath;
            // Convert to relative path if within workspace
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            let directory = absolutePath;
            if (workspaceFolder) {
                const workspacePath = workspaceFolder.uri.fsPath;
                if (absolutePath.startsWith(workspacePath)) {
                    // Use relative path from workspace root
                    directory = path.relative(workspacePath, absolutePath);
                }
            }
            // Save to settings (as relative path)
            await this._updateSettings({ workflowDirectory: directory });
            // Send selected directory to webview
            this._panel.webview.postMessage({
                command: 'workflowDirectorySelected',
                data: directory
            });
            // Load workflows from the selected directory
            await this._loadWorkflows();
        }
    }
    async _loadWorkflows() {
        try {
            if (!this._settings.workflowDirectory) {
                this._panel.webview.postMessage({
                    command: 'workflowDirectoryNotSet'
                });
                return;
            }
            // Convert relative path to absolute for file operations
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            let absolutePath = this._settings.workflowDirectory;
            if (workspaceFolder && !path.isAbsolute(this._settings.workflowDirectory)) {
                absolutePath = path.join(workspaceFolder.uri.fsPath, this._settings.workflowDirectory);
            }
            const workflows = await this._scanWorkflowDirectory(absolutePath);
            this._panel.webview.postMessage({
                command: 'workflowsLoaded',
                data: workflows
            });
        }
        catch (error) {
            this._panel.webview.postMessage({
                command: 'error',
                data: `加载工作流失败: ${error}`
            });
        }
    }
    async _scanWorkflowDirectory(directory) {
        const result = [];
        if (!fs.existsSync(directory)) {
            return result;
        }
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        const items = fs.readdirSync(directory, { withFileTypes: true });
        const workflowFiles = new Map(); // basename -> file info
        const folders = [];
        // First pass: separate workflows and folders
        for (const item of items) {
            const itemPath = path.join(directory, item.name);
            let relativePath = itemPath;
            if (workspaceFolder) {
                relativePath = path.relative(workspaceFolder.uri.fsPath, itemPath);
            }
            if (item.isDirectory()) {
                // Recursively scan subdirectories
                const children = await this._scanWorkflowDirectory(itemPath);
                folders.push({
                    path: relativePath,
                    name: item.name,
                    type: 'folder',
                    children
                });
            }
            else if (item.name.endsWith('.json') && !item.name.startsWith('.')) {
                // Found a JSON workflow file
                const baseName = path.basename(item.name, '.json');
                workflowFiles.set(baseName, {
                    jsonPath: itemPath,
                    relativePath,
                    name: baseName
                });
            }
        }
        // Second pass: process workflow files and their metadata
        for (const [baseName, fileInfo] of workflowFiles) {
            const yamlFileName = `${baseName}.yaml`;
            const yamlPath = path.join(directory, yamlFileName);
            let metadata;
            // Check if YAML metadata file exists
            if (fs.existsSync(yamlPath)) {
                // Load existing metadata
                try {
                    const yamlContent = fs.readFileSync(yamlPath, 'utf8');
                    metadata = yaml.load(yamlContent);
                }
                catch (error) {
                    console.warn(`Failed to load metadata from ${yamlPath}:`, error);
                }
            }
            // If no metadata exists or failed to load, create from JSON
            if (!metadata) {
                try {
                    const workflowContent = fs.readFileSync(fileInfo.jsonPath, 'utf8');
                    const workflow = JSON.parse(workflowContent);
                    metadata = {
                        name: workflow.name || baseName,
                        description: workflow.description || `${baseName} 工作流`,
                        author: workflow.author || 'Unknown',
                        version: workflow.version || '1.0.0',
                        tags: workflow.tags || [],
                        createdAt: fs.statSync(fileInfo.jsonPath).birthtime.toISOString(),
                        updatedAt: fs.statSync(fileInfo.jsonPath).mtime.toISOString()
                    };
                    // Create the YAML file for this workflow
                    const yamlContent = yaml.dump(metadata);
                    fs.writeFileSync(yamlPath, yamlContent, 'utf8');
                    console.log(`Created metadata file for workflow: ${baseName}`);
                }
                catch (error) {
                    console.error(`Failed to process workflow ${baseName}:`, error);
                    // Create minimal metadata
                    metadata = {
                        name: baseName,
                        description: `${baseName} 工作流`,
                        updatedAt: new Date().toISOString()
                    };
                }
            }
            // Add workflow to results
            result.push({
                path: fileInfo.relativePath,
                name: baseName,
                type: 'workflow',
                metadata
            });
        }
        // Combine folders and workflows
        return [...folders, ...result];
    }
    async _createNewWorkflow() {
        // First check if workflow directory is set
        if (!this._settings.workflowDirectory) {
            vscode.window.showErrorMessage('请先设置工作流目录');
            await this._selectWorkflowDirectory();
            if (!this._settings.workflowDirectory) {
                return;
            }
        }
        // Let user choose subdirectory or create in root
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        let baseDirectory = this._settings.workflowDirectory;
        if (workspaceFolder && !path.isAbsolute(this._settings.workflowDirectory)) {
            baseDirectory = path.join(workspaceFolder.uri.fsPath, this._settings.workflowDirectory);
        }
        // Scan for existing folders
        const folders = ['[根目录]'];
        if (fs.existsSync(baseDirectory)) {
            const items = fs.readdirSync(baseDirectory, { withFileTypes: true });
            for (const item of items) {
                if (item.isDirectory()) {
                    folders.push(item.name);
                }
            }
        }
        const selectedFolder = await vscode.window.showQuickPick(folders, {
            placeHolder: '选择工作流创建位置',
            canPickMany: false
        });
        if (!selectedFolder) {
            return;
        }
        // Prompt for workflow name
        const workflowName = await vscode.window.showInputBox({
            prompt: '输入新工作流名称',
            placeHolder: 'my-workflow',
            validateInput: (value) => {
                if (!value) {
                    return '工作流名称不能为空';
                }
                if (!/^[a-zA-Z0-9-_]+$/.test(value)) {
                    return '工作流名称只能包含字母、数字、连字符和下划线';
                }
                return null;
            }
        });
        if (!workflowName) {
            return;
        }
        // Prompt for trigger type
        const triggerTypes = [
            { label: '手动触发 (Start)', description: '通过手动执行启动工作流', value: 'start' },
            { label: 'HTTP 触发', description: '通过 HTTP 请求触发工作流', value: 'http' },
            { label: '定时器触发', description: '按照设定的时间间隔自动触发', value: 'timer' },
            { label: 'Webhook 触发', description: '通过外部 Webhook 事件触发', value: 'webhook' },
            { label: '文件监控触发', description: '监控文件变化触发工作流', value: 'file_watch' }
        ];
        const selectedTrigger = await vscode.window.showQuickPick(triggerTypes, {
            placeHolder: '选择工作流触发类型',
            canPickMany: false
        });
        if (!selectedTrigger) {
            return;
        }
        // Build the target directory path (not creating a new subdirectory for the workflow)
        let targetDirectory;
        if (selectedFolder === '[根目录]') {
            targetDirectory = baseDirectory;
        }
        else {
            targetDirectory = path.join(baseDirectory, selectedFolder);
        }
        // Check if workflow file already exists in the target directory
        const workflowFilePath = path.join(targetDirectory, `${workflowName}.json`);
        if (fs.existsSync(workflowFilePath)) {
            vscode.window.showErrorMessage(`工作流 ${workflowName}.json 已存在于该目录`);
            return;
        }
        try {
            // Ensure target directory exists
            if (!fs.existsSync(targetDirectory)) {
                fs.mkdirSync(targetDirectory, { recursive: true });
            }
            // Create trigger node based on selected type
            const triggerId = `${selectedTrigger.value}_${Date.now()}`;
            const triggerNode = this._createTriggerNode(triggerId, selectedTrigger.value);
            // Create default workflow file with trigger node
            const workflowData = {
                janusVersion: "1.0.0",
                name: workflowName,
                description: `${workflowName} 工作流`,
                nodes: [triggerNode],
                edges: []
            };
            fs.writeFileSync(workflowFilePath, JSON.stringify(workflowData, null, 2));
            // Create metadata file with same name as JSON
            const metadata = {
                name: workflowName,
                description: `${workflowName} 工作流`,
                author: vscode.env.machineId,
                version: '1.0.0',
                tags: [selectedTrigger.value],
                triggerType: selectedTrigger.value,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            const metadataPath = path.join(targetDirectory, `${workflowName}.yaml`);
            const yamlContent = yaml.dump(metadata);
            fs.writeFileSync(metadataPath, yamlContent);
            vscode.window.showInformationMessage(`工作流 ${workflowName} 创建成功`);
            // Open the new workflow
            this._openWorkflow(workflowFilePath);
            // Reload workflows list
            await this._loadWorkflows();
        }
        catch (error) {
            vscode.window.showErrorMessage(`创建工作流失败: ${error}`);
        }
    }
    _createTriggerNode(id, type) {
        const triggerConfigs = {
            start: {
                type: 'start',
                name: '手动触发',
                position: { x: 250, y: 100 },
                data: {
                    label: '开始',
                    description: '手动触发工作流',
                    icon: '▶️'
                }
            },
            http: {
                type: 'http_trigger',
                name: 'HTTP 触发器',
                position: { x: 250, y: 100 },
                data: {
                    label: 'HTTP 触发',
                    description: '接收 HTTP 请求触发',
                    method: 'POST',
                    path: '/webhook',
                    icon: '🌐'
                }
            },
            timer: {
                type: 'timer_trigger',
                name: '定时器触发',
                position: { x: 250, y: 100 },
                data: {
                    label: '定时触发',
                    description: '按计划时间触发',
                    schedule: '0 0 * * *',
                    icon: '⏰'
                }
            },
            webhook: {
                type: 'webhook_trigger',
                name: 'Webhook 触发',
                position: { x: 250, y: 100 },
                data: {
                    label: 'Webhook',
                    description: '外部 Webhook 事件触发',
                    secret: '',
                    icon: '🔗'
                }
            },
            file_watch: {
                type: 'file_watch_trigger',
                name: '文件监控触发',
                position: { x: 250, y: 100 },
                data: {
                    label: '文件监控',
                    description: '监控文件变化触发',
                    path: '',
                    pattern: '*.*',
                    icon: '📁'
                }
            }
        };
        const config = triggerConfigs[type] || triggerConfigs.start;
        return {
            id,
            ...config,
            selected: false,
            draggable: true
        };
    }
    async _editWorkflowMetadata(workflowPath) {
        // Convert relative path to absolute if needed
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        let absolutePath = workflowPath;
        if (workspaceFolder && !path.isAbsolute(workflowPath)) {
            absolutePath = path.join(workspaceFolder.uri.fsPath, workflowPath);
        }
        // Get the YAML file path
        const baseName = path.basename(absolutePath, '.json');
        const directory = path.dirname(absolutePath);
        const yamlPath = path.join(directory, `${baseName}.yaml`);
        // Check if YAML file exists, create if not
        if (!fs.existsSync(yamlPath)) {
            // Create default metadata
            const metadata = {
                name: baseName,
                description: `${baseName} 工作流`,
                author: 'Unknown',
                version: '1.0.0',
                tags: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            const yamlContent = yaml.dump(metadata);
            fs.writeFileSync(yamlPath, yamlContent, 'utf8');
        }
        // Open the YAML file in VSCode editor
        const yamlUri = vscode.Uri.file(yamlPath);
        await vscode.window.showTextDocument(yamlUri);
    }
    _openWorkflow(workflowPath) {
        // Convert relative path to absolute if needed
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        let absolutePath = workflowPath;
        if (workspaceFolder && !path.isAbsolute(workflowPath)) {
            absolutePath = path.join(workspaceFolder.uri.fsPath, workflowPath);
        }
        // Workflow path should already point to the .json file
        if (!fs.existsSync(absolutePath)) {
            vscode.window.showErrorMessage(`工作流文件不存在: ${workflowPath}`);
            return;
        }
        // Update the current workflow file path
        this._workflowFilePath = absolutePath;
        // Load the workflow
        this._loadWorkflow();
        // Update the panel title
        const workflowName = path.basename(absolutePath, '.json');
        this._panel.title = `Janus 工作流设计器 - ${workflowName}`;
    }
    async _loadAllNodeDefinitions() {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                this._panel.webview.postMessage({
                    command: 'error',
                    data: '请先打开一个工作区'
                });
                return;
            }
            // Get node directory from settings
            const nodeDirectory = this._settings.nodeDirectory || 'janus_engine/nodes/definitions';
            const absoluteNodeDir = path.isAbsolute(nodeDirectory)
                ? nodeDirectory
                : path.join(workspaceFolder.uri.fsPath, nodeDirectory);
            if (!fs.existsSync(absoluteNodeDir)) {
                this._panel.webview.postMessage({
                    command: 'error',
                    data: `节点定义目录不存在: ${nodeDirectory}`
                });
                return;
            }
            // Scan for all JSON definition files
            const nodeDefinitions = [];
            const scanDirectory = (dir) => {
                const items = fs.readdirSync(dir, { withFileTypes: true });
                for (const item of items) {
                    const itemPath = path.join(dir, item.name);
                    if (item.isDirectory()) {
                        scanDirectory(itemPath);
                    }
                    else if (item.name.endsWith('.json') && !item.name.startsWith('.')) {
                        try {
                            const content = fs.readFileSync(itemPath, 'utf8');
                            const definition = JSON.parse(content);
                            // Add file path for reference
                            definition.filePath = path.relative(workspaceFolder.uri.fsPath, itemPath);
                            nodeDefinitions.push(definition);
                        }
                        catch (error) {
                            console.error(`Failed to load node definition from ${itemPath}:`, error);
                        }
                    }
                }
            };
            scanDirectory(absoluteNodeDir);
            // Send node definitions to webview
            this._panel.webview.postMessage({
                command: 'nodeDefinitionsLoaded',
                data: nodeDefinitions
            });
        }
        catch (error) {
            this._panel.webview.postMessage({
                command: 'error',
                data: `加载节点定义失败: ${error}`
            });
        }
    }
    async _implementNodeDefinitions(nodeDefinitions) {
        const outputChannel = vscode.window.createOutputChannel('Janus Node Implementation');
        outputChannel.clear();
        outputChannel.appendLine('开始实现节点定义...');
        outputChannel.show();
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                vscode.window.showErrorMessage('请先打开一个工作区');
                return;
            }
            // 读取工作区根目录的设置文件
            const workspaceSettingsPath = path.join(workspaceFolder.uri.fsPath, 'janus_engine', '.vscode', 'janus-settings.json');
            const rootSettingsPath = path.join(workspaceFolder.uri.fsPath, '.vscode', 'janus-settings.json');
            let settingsPath = '';
            let baseDir = workspaceFolder.uri.fsPath; // 默认基础目录
            outputChannel.appendLine(`检查配置文件:`);
            outputChannel.appendLine(`  - janus_engine配置: ${workspaceSettingsPath}`);
            outputChannel.appendLine(`  - 根目录配置: ${rootSettingsPath}`);
            if (fs.existsSync(workspaceSettingsPath)) {
                settingsPath = workspaceSettingsPath;
                baseDir = path.join(workspaceFolder.uri.fsPath, 'janus_engine'); // 如果配置在 janus_engine 下，基础目录就是 janus_engine
                outputChannel.appendLine(`使用 janus_engine 配置文件，基础目录: ${baseDir}`);
            }
            else if (fs.existsSync(rootSettingsPath)) {
                settingsPath = rootSettingsPath;
                baseDir = workspaceFolder.uri.fsPath; // 如果配置在根目录，基础目录就是根目录
                outputChannel.appendLine(`使用根目录配置文件，基础目录: ${baseDir}`);
            }
            else {
                outputChannel.appendLine('错误: 未找到任何配置文件');
                vscode.window.showErrorMessage('未找到 janus-settings.json 配置文件');
                return;
            }
            const settingsContent = fs.readFileSync(settingsPath, 'utf-8');
            const settings = JSON.parse(settingsContent);
            const templateConfigs = settings.templatePaths || {};
            outputChannel.appendLine(`\n配置文件内容:`);
            outputChannel.appendLine(`模板配置数量: ${Object.keys(templateConfigs).length}`);
            for (const [key, config] of Object.entries(templateConfigs)) {
                outputChannel.appendLine(`  - ${key}: ${JSON.stringify(config, null, 2)}`);
            }
            if (Object.keys(templateConfigs).length === 0) {
                outputChannel.appendLine('错误: 未配置任何模板路径');
                vscode.window.showErrorMessage('未配置模板路径');
                return;
            }
            let successCount = 0;
            let failedCount = 0;
            const generatedFiles = [];
            // 为每个节点生成代码
            for (const nodeDefinition of nodeDefinitions) {
                try {
                    // 准备模板数据 - 使用小写的 node_name
                    const nodeName = nodeDefinition.name.toLowerCase().replace(/node$/, '');
                    const templateData = {
                        ...nodeDefinition,
                        TypeName: nodeDefinition.name,
                        NodeName: nodeDefinition.name,
                        node_name: nodeName,
                        node_type: nodeName,
                        category: nodeDefinition.category || 'custom'
                    };
                    // 处理每个模板
                    for (const [templateKey, templateConfig] of Object.entries(templateConfigs)) {
                        if (!templateConfig || typeof templateConfig !== 'object')
                            continue;
                        const config = templateConfig;
                        let templatePath = config.templatePath;
                        let outputPathPattern = config.outputPath;
                        if (!templatePath || !outputPathPattern)
                            continue;
                        // 解析模板文件路径 - 使用之前确定的 baseDir
                        if (!path.isAbsolute(templatePath)) {
                            templatePath = path.join(baseDir, templatePath);
                        }
                        if (!fs.existsSync(templatePath)) {
                            outputChannel.appendLine(`  警告: 模板文件不存在: ${templatePath}`);
                            continue;
                        }
                        outputChannel.appendLine(`  模板文件存在: ${templatePath}`);
                        // 读取和编译模板
                        const templateContent = fs.readFileSync(templatePath, 'utf-8');
                        const compiledTemplate = Handlebars.compile(templateContent);
                        const generatedCode = compiledTemplate(templateData);
                        // 处理输出路径 - 首先替换反斜杠为正斜杠以便处理，然后使用 Handlebars 处理路径中的变量
                        outputChannel.appendLine(`\n处理模板 ${templateKey}:`);
                        outputChannel.appendLine(`  原始输出路径模式: ${outputPathPattern}`);
                        outputChannel.appendLine(`  模板数据: ${JSON.stringify(templateData, null, 2)}`);
                        // 将 JSON 中的双反斜杠替换为单个正斜杠（适合 Handlebars 处理）
                        let normalizedPath = outputPathPattern.replace(/\\\\\\\\/g, '/');
                        outputChannel.appendLine(`  标准化路径: ${normalizedPath}`);
                        // 手动替换模板变量（更可靠的方法）
                        let outputPath = normalizedPath
                            .replace(/\{\{category\}\}/g, templateData.category)
                            .replace(/\{\{node_name\}\}/g, templateData.node_name)
                            .replace(/\{\{node_type\}\}/g, templateData.node_type)
                            .replace(/\{\{TypeName\}\}/g, templateData.TypeName)
                            .replace(/\{\{NodeName\}\}/g, templateData.NodeName);
                        outputChannel.appendLine(`  变量替换后路径: ${outputPath}`);
                        // 将路径转换为系统适合的路径格式
                        outputPath = path.normalize(outputPath.replace(/\//g, path.sep));
                        outputChannel.appendLine(`  最终标准化路径: ${outputPath}`);
                        // 生成完整输出路径
                        const fullOutputPath = path.join(baseDir, outputPath);
                        // 确保输出目录存在
                        const outputDir = path.dirname(fullOutputPath);
                        if (!fs.existsSync(outputDir)) {
                            fs.mkdirSync(outputDir, { recursive: true });
                        }
                        // 检查生成策略
                        if (config.generateStrategy === 'skip' && fs.existsSync(fullOutputPath)) {
                            console.log(`跳过已存在的文件: ${outputPath}`);
                            continue;
                        }
                        // 写入生成的文件
                        fs.writeFileSync(fullOutputPath, generatedCode);
                        generatedFiles.push(outputPath);
                        outputChannel.appendLine(`  ✓ 成功生成 ${templateKey}: ${outputPath}`);
                    }
                    successCount++;
                }
                catch (error) {
                    outputChannel.appendLine(`✗ 生成节点 ${nodeDefinition.name} 失败: ${error}`);
                    failedCount++;
                }
            }
            // 显示结果
            outputChannel.appendLine(`\n=== 实现完成 ===`);
            outputChannel.appendLine(`成功: ${successCount} 个节点`);
            outputChannel.appendLine(`失败: ${failedCount} 个节点`);
            outputChannel.appendLine(`\n生成的文件列表:`);
            generatedFiles.forEach(file => {
                outputChannel.appendLine(`  ✓ ${file}`);
            });
            if (successCount > 0) {
                const message = `成功实现 ${successCount} 个节点${failedCount > 0 ? `，${failedCount} 个失败` : ''}`;
                vscode.window.showInformationMessage(message);
            }
            else {
                outputChannel.appendLine('\n错误: 所有节点实现失败');
                vscode.window.showErrorMessage('所有节点实现失败');
            }
        }
        catch (error) {
            outputChannel.appendLine(`\n严重错误: ${error}`);
            vscode.window.showErrorMessage(`实现节点定义失败: ${error}`);
        }
    }
    async _editNodeDefinition(nodeDefinition) {
        try {
            // 如果节点有文件路径，直接打开
            if (nodeDefinition.filePath) {
                const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
                if (workspaceFolder) {
                    const fullPath = path.join(workspaceFolder.uri.fsPath, nodeDefinition.filePath);
                    if (fs.existsSync(fullPath)) {
                        const document = await vscode.workspace.openTextDocument(fullPath);
                        await vscode.window.showTextDocument(document);
                        return;
                    }
                }
            }
            // 否则创建新的临时文件供编辑
            const content = JSON.stringify(nodeDefinition, null, 2);
            const document = await vscode.workspace.openTextDocument({
                content,
                language: 'json'
            });
            await vscode.window.showTextDocument(document);
        }
        catch (error) {
            vscode.window.showErrorMessage(`打开节点定义失败: ${error}`);
        }
    }
    dispose() {
        WorkflowDesignerPanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const disposable = this._disposables.pop();
            if (disposable) {
                disposable.dispose();
            }
        }
    }
}
exports.WorkflowDesignerPanel = WorkflowDesignerPanel;
function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
//# sourceMappingURL=WorkflowDesignerPanel.js.map