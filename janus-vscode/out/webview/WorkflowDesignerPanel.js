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
class WorkflowDesignerPanel {
    static createOrShow(extensionUri, workflowFilePath) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
        // 如果已经有面板打开，则聚焦到该面板
        if (WorkflowDesignerPanel.currentPanel) {
            WorkflowDesignerPanel.currentPanel._panel.reveal(column);
            WorkflowDesignerPanel.currentPanel._workflowFilePath = workflowFilePath;
            WorkflowDesignerPanel.currentPanel._loadWorkflow();
            return;
        }
        // 创建新的面板
        const panel = vscode.window.createWebviewPanel('janusWorkflowDesigner', 'Janus工作流设计器', column || vscode.ViewColumn.One, {
            enableScripts: true,
            retainContextWhenHidden: true,
            localResourceRoots: [
                vscode.Uri.joinPath(extensionUri, 'webview-ui')
            ]
        });
        WorkflowDesignerPanel.currentPanel = new WorkflowDesignerPanel(panel, extensionUri, workflowFilePath);
    }
    constructor(panel, extensionUri, workflowFilePath) {
        this._disposables = [];
        this._nodeDefinitions = [];
        this._panel = panel;
        this._extensionUri = extensionUri;
        this._workflowFilePath = workflowFilePath;
        this._loadNodeDefinitions();
        // 设置HTML内容
        this._panel.webview.html = this._getHtmlForWebview();
        // 监听面板关闭事件
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        // 处理来自webview的消息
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
                    break;
                case 'loadNodeDefinitions':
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
                case 'saveWorkflow':
                    this._saveWorkflow(message.data);
                    break;
                case 'showError':
                    vscode.window.showErrorMessage(message.data);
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
          <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Janus工作流设计器</title>
      </head>
      <body>
          <div id="root"></div>
          <script nonce="${nonce}" src="${scriptUri}"></script>
      </body>
      </html>
    `;
    }
    _loadWorkflow() {
        try {
            let workflowData;
            if (fs.existsSync(this._workflowFilePath)) {
                const workflowContent = fs.readFileSync(this._workflowFilePath, 'utf8');
                workflowData = JSON.parse(workflowContent);
            }
            else {
                // 创建默认的空工作流
                workflowData = {
                    janusVersion: "1.0.0",
                    name: "新工作流",
                    description: "使用Janus创建的新工作流",
                    nodes: [],
                    edges: []
                };
                // 自动保存默认工作流到文件
                fs.writeFileSync(this._workflowFilePath, JSON.stringify(workflowData, null, 2));
            }
            this._panel.webview.postMessage({
                command: 'loadWorkflow',
                data: workflowData
            });
        }
        catch (error) {
            vscode.window.showErrorMessage(`加载工作流失败: ${error}`);
            // 即使出错也发送一个空工作流，确保webview能正常显示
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
    _saveWorkflow(workflowData) {
        try {
            fs.writeFileSync(this._workflowFilePath, JSON.stringify(workflowData, null, 2));
            vscode.window.showInformationMessage('工作流已保存');
        }
        catch (error) {
            vscode.window.showErrorMessage(`保存工作流失败: ${error}`);
        }
    }
    _getSettings() {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                this._panel.webview.postMessage({
                    command: 'setSettings',
                    data: {},
                });
                return;
            }
            // Try to read settings from .vscode/janus-settings.json
            const settingsPath = path.join(workspaceFolder.uri.fsPath, '.vscode', 'janus-settings.json');
            let settings = {};
            if (fs.existsSync(settingsPath)) {
                const settingsContent = fs.readFileSync(settingsPath, 'utf8');
                settings = JSON.parse(settingsContent);
            }
            else {
                // Fallback to VS Code configuration for backward compatibility
                const config = vscode.workspace.getConfiguration('janus');
                settings = {
                    nodeDirectory: config.get('nodeDirectory'),
                    executablePath: config.get('executablePath'),
                    templatePaths: config.get('templatePaths') || {},
                    historyMaxSize: config.get('historyMaxSize') || 50,
                    autoSave: config.get('autoSave') || false,
                };
            }
            this._panel.webview.postMessage({
                command: 'setSettings',
                data: settings,
            });
        }
        catch (error) {
            vscode.window.showErrorMessage(`加载设置失败: ${error}`);
            this._panel.webview.postMessage({
                command: 'setSettings',
                data: {},
            });
        }
    }
    async _updateSettings(settings) {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                vscode.window.showErrorMessage('未找到工作区，无法保存设置。');
                return;
            }
            // Create .vscode directory if it doesn't exist
            const vscodeDir = path.join(workspaceFolder.uri.fsPath, '.vscode');
            if (!fs.existsSync(vscodeDir)) {
                fs.mkdirSync(vscodeDir, { recursive: true });
            }
            // Save settings to .vscode/janus-settings.json
            const settingsPath = path.join(vscodeDir, 'janus-settings.json');
            const settingsContent = JSON.stringify(settings, null, 2);
            fs.writeFileSync(settingsPath, settingsContent, 'utf8');
            vscode.window.showInformationMessage('设置已保存到 .vscode/janus-settings.json');
        }
        catch (error) {
            vscode.window.showErrorMessage(`保存设置失败: ${error}`);
        }
    }
    async _updateTheme(theme) {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                vscode.window.showErrorMessage('未找到工作区，无法保存主题设置。');
                return;
            }
            // Create .vscode directory if it doesn't exist
            const vscodeDir = path.join(workspaceFolder.uri.fsPath, '.vscode');
            if (!fs.existsSync(vscodeDir)) {
                fs.mkdirSync(vscodeDir, { recursive: true });
            }
            const settingsPath = path.join(vscodeDir, 'janus-settings.json');
            // Read existing settings or create new ones
            let existingSettings = {};
            if (fs.existsSync(settingsPath)) {
                const settingsContent = fs.readFileSync(settingsPath, 'utf8');
                existingSettings = JSON.parse(settingsContent);
            }
            // Update theme in settings
            const updatedSettings = { ...existingSettings, theme };
            const settingsContent = JSON.stringify(updatedSettings, null, 2);
            fs.writeFileSync(settingsPath, settingsContent, 'utf8');
        }
        catch (error) {
            vscode.window.showErrorMessage(`保存主题设置失败: ${error}`);
        }
    }
    _getNodeParameters(nodeId) {
        // 这里可以根据节点类型返回不同的参数配置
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
                // 查找函数定义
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
            vscode.window.showErrorMessage('无法创建节点定义：未找到工作区。');
            return;
        }
        if (!nodeDefinition.type || !/^[a-zA-Z0-9_]+$/.test(nodeDefinition.type)) {
            vscode.window.showErrorMessage('无法创建节点定义：节点类型(Type)不能为空，且只能包含字母、数字和下划线。');
            return;
        }
        try {
            const definitionDir = vscode.Uri.joinPath(workspaceFolder.uri, 'janus_engine', 'nodes', 'definitions');
            const filePath = vscode.Uri.joinPath(definitionDir, `${nodeDefinition.type}.json`);
            const fileContent = JSON.stringify(nodeDefinition, null, 2);
            const fileContentUint8 = new TextEncoder().encode(fileContent);
            await vscode.workspace.fs.writeFile(filePath, fileContentUint8);
            vscode.window.showInformationMessage(`节点定义 '${nodeDefinition.name}' 已保存至 ${path.basename(filePath.fsPath)}`);
        }
        catch (error) {
            vscode.window.showErrorMessage(`创建节点定义文件失败: ${error}`);
        }
    }
    _loadNodeDefinitions() {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            this._nodeDefinitions = [];
            return;
        }
        const definitionsPath = path.join(workspaceFolder.uri.fsPath, 'janus_engine', 'nodes', 'definitions');
        if (!fs.existsSync(definitionsPath)) {
            this._nodeDefinitions = [];
            return;
        }
        try {
            const files = fs.readdirSync(definitionsPath);
            const definitions = files
                .filter(file => file.endsWith('.json'))
                .map(file => {
                const filePath = path.join(definitionsPath, file);
                const content = fs.readFileSync(filePath, 'utf-8');
                return JSON.parse(content);
            });
            this._nodeDefinitions = definitions;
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