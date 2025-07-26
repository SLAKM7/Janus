import type { WebviewApi } from "vscode-webview";

class VSCodeAPIWrapper {
    private readonly vscodeApi: WebviewApi<any> | undefined;

    constructor() {
        if (typeof acquireVsCodeApi === 'function') {
            this.vscodeApi = acquireVsCodeApi();
        }
    }

    public postMessage(message: any) {
        if (this.vscodeApi) {
            this.vscodeApi.postMessage(message);
        } else {
            console.log('postMessage:', message);
        }
    }

    public getState(): any {
        if (this.vscodeApi) {
            return this.vscodeApi.getState();
        }
        return undefined;
    }

    public setState(newState: any) {
        if (this.vscodeApi) {
            this.vscodeApi.setState(newState);
        }
    }

    public addMessageListener(callback: (message: any) => void): () => void {
        const listener = (event: MessageEvent) => {
            callback(event.data);
        };
        window.addEventListener('message', listener);
        return () => window.removeEventListener('message', listener);
    }
}

export const vscode = new VSCodeAPIWrapper(); 