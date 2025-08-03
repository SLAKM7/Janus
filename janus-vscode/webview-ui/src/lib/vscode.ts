import type { WebviewApi } from "vscode-webview";

class VSCodeAPIWrapper {
    private readonly vscodeApi: WebviewApi<any> | undefined;

    constructor() {
        // Only acquire VSCode API if this is the first instance
        if (typeof acquireVsCodeApi === 'function') {
            try {
                // Check if API is already acquired by checking for presence
                // VSCode only allows acquireVsCodeApi to be called once
                this.vscodeApi = acquireVsCodeApi();
            } catch (error) {
                console.warn('VSCode API already acquired or not available:', error);
                // In VSCode webview context, this should only happen if already acquired
                this.vscodeApi = undefined;
            }
        } else {
            console.log('Running outside VSCode webview context');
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