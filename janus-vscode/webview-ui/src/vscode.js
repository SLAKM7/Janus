"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.vscode = void 0;
// Check if the acquireVsCodeApi function exists in the window object
if (typeof acquireVsCodeApi === "function") {
    const vscodeApi = acquireVsCodeApi();
    // Now you can use vscodeApi to post messages and manage state
    // For example:
    // vscodeApi.postMessage({ command: 'alert', text: 'Hello from webview' });
}
class VSCodeAPIWrapper {
    constructor() {
        if (typeof acquireVsCodeApi === 'function') {
            this.vscodeApi = acquireVsCodeApi();
        }
    }
    postMessage(message) {
        if (this.vscodeApi) {
            this.vscodeApi.postMessage(message);
        }
        else {
            // Handle the case where the API is not available (e.g., in a browser)
            console.log('postMessage:', message);
        }
    }
    getState() {
        if (this.vscodeApi) {
            return this.vscodeApi.getState();
        }
        return undefined;
    }
    setState(newState) {
        if (this.vscodeApi) {
            this.vscodeApi.setState(newState);
        }
    }
    addMessageListener(callback) {
        const listener = (event) => {
            callback(event.data);
        };
        window.addEventListener('message', listener);
        return () => window.removeEventListener('message', listener);
    }
}
exports.vscode = new VSCodeAPIWrapper();
//# sourceMappingURL=vscode.js.map