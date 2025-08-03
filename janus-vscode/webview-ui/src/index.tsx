import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/components/App/App';
import '@/components/App/App.css';

// Global state to prevent duplicate initialization
let reactRoot: any = null;
let initializationStarted = false;
let initializationCompleted = false;

// Ultra-stable initialization for VSCode webview context
function initReactApp() {
    if (initializationStarted || initializationCompleted) {
        console.log('🔄 React initialization already handled, skipping...');
        return;
    }
    
    initializationStarted = true;
    console.log('🚀 Janus Workflow Designer - Starting ultra-stable React initialization...');
    
    try {
        // Ensure we have a valid root element with maximum safety
        let container = document.getElementById('root');
        if (!container) {
            console.warn('Root element not found, creating...');
            container = document.createElement('div');
            container.id = 'root';
            container.style.width = '100%';
            container.style.height = '100%';
            container.style.position = 'absolute';
            container.style.top = '0';
            container.style.left = '0';
            document.body.style.margin = '0';
            document.body.style.padding = '0';
            document.body.style.height = '100vh';
            document.body.style.width = '100vw';
            document.body.style.overflow = 'hidden';
            document.body.appendChild(container);
        }
        
        // Verify container is valid and attached to DOM
        if (!container || !(container instanceof Element) || !document.body.contains(container)) {
            throw new Error('Invalid root container or not in DOM');
        }
        
        // Check for existing React root with defensive checks
        const containerWithReact = container as HTMLElement & { _reactRootContainer?: any; __reactContainer$?: any };
        if (containerWithReact._reactRootContainer || containerWithReact.__reactContainer$) {
            console.log('✅ React root already exists on this container');
            initializationCompleted = true;
            return;
        }
        
        // Clean any existing content safely
        if (container.innerHTML.trim()) {
            console.log('🧹 Cleaning existing container content...');
            container.innerHTML = '';
        }
        
        console.log('✅ Root element ready:', container);
        
        // Create React root (React 18 doesn't support onUncaughtError/onCaughtError options)
        reactRoot = createRoot(container);
        
        // Create app with error boundary
        const app = (
            <React.StrictMode>
                <App />
            </React.StrictMode>
        );
        
        // Render with immediate verification
        reactRoot.render(app);
        
        // Enhanced verification and messaging
        setTimeout(() => {
            const container = document.getElementById('root');
            if (container && container.children.length > 0) {
                initializationCompleted = true;
                console.log('✅ React app rendered successfully with children:', container.children.length);
                
                // Send ready message safely
                try {
                    import('@/lib/vscode').then(({ vscode }) => {
                        vscode.postMessage({ command: 'ready' });
                        console.log('📤 Webview ready message sent');
                    }).catch(error => {
                        console.warn('Failed to import vscode module:', error);
                    });
                } catch (error) {
                    console.warn('Failed to send ready message:', error);
                }
            } else {
                console.warn('⚠️ React app may not have rendered properly');
                throw new Error('React render verification failed');
            }
        }, 100);
        
    } catch (error) {
        console.error('❌ React initialization failed:', error);
        
        // Enhanced error recovery with fallback container
        const errorContainer = document.getElementById('root') || document.createElement('div');
        if (!document.getElementById('root')) {
            errorContainer.id = 'root';
            document.body.appendChild(errorContainer);
        }
        
        errorContainer.innerHTML = `
            <div style="
                padding: 20px; 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                color: #e74c3c; 
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                border-radius: 8px; 
                margin: 20px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                border-left: 4px solid #e74c3c;
            ">
                <h2 style="margin-top: 0; color: #c0392b;">⚠️ React 初始化失败</h2>
                <p><strong>错误详情:</strong> ${error instanceof Error ? error.message : String(error)}</p>
                <p><strong>解决方法:</strong></p>
                <ol style="margin-left: 20px;">
                    <li>打开浏览器控制台查看详细错误信息</li>
                    <li>确保所有依赖项已正确安装: <code>npm install</code></li>
                    <li>重新编译项目: <code>npm run build</code></li>
                    <li>重启 VSCode 窗口</li>
                </ol>
                <div style="margin-top: 15px; font-size: 12px; color: #7f8c8d;">
                    当前页面: VSCode Webview Extension
                </div>
            </div>
        `;
        
        // Attempt recovery with fresh container strategy
        setTimeout(() => {
            if (!initializationCompleted) {
                console.log('🔄 Attempting React recovery with fresh strategy...');
                try {
                    // Remove existing containers
                    const existingContainers = document.querySelectorAll('#root, #root-recovery');
                    existingContainers.forEach(el => el.remove());
                    
                    // Create completely fresh container
                    const freshContainer = document.createElement('div');
                    freshContainer.id = 'root-fresh';
                    freshContainer.style.cssText = 'width: 100%; height: 100%; position: absolute; top: 0; left: 0;';
                    
                    document.body.style.cssText = 'margin: 0; padding: 0; height: 100vh; width: 100vw; overflow: hidden;';
                    document.body.appendChild(freshContainer);
                    
                    const recoveryRoot = createRoot(freshContainer);
                    recoveryRoot.render(
                        <React.StrictMode>
                            <App />
                        </React.StrictMode>
                    );
                    
                    // Verify recovery
                    setTimeout(() => {
                        if (freshContainer.children.length > 0) {
                            initializationCompleted = true;
                            console.log('✅ React recovery successful');
                            
                            // Update the container ID to match expected
                            freshContainer.id = 'root';
                        }
                    }, 50);
                    
                } catch (recoveryError) {
                    console.error('❌ React recovery failed:', recoveryError);
                    
                    // Final fallback - show error in body
                    document.body.innerHTML = `
                        <div style="display: flex; align-items: center; justify-content: center; height: 100vh; background: #f8f9fa;">
                            <div style="text-align: center; font-family: sans-serif; color: #666;">
                                <h1>⚠️ Extension Error</h1>
                                <p>React initialization failed. Please check the console for details.</p>
                                <button onclick="location.reload()" style="padding: 10px 20px; background: #0078d4; color: white; border: none; border-radius: 4px; cursor: pointer;">
                                    Reload Extension
                                </button>
                            </div>
                        </div>
                    `;
                }
            }
        }, 200);
    }
}

// Single strategy for DOM readiness - prevent race conditions
function initializeWhenReady() {
    console.log('🔄 Checking DOM readiness...');
    
    // Use a single, reliable initialization strategy
    const tryInitialize = () => {
        if (initializationStarted) return;
        
        const container = document.getElementById('root');
        if (container) {
            console.log('📄 DOM ready, initializing React app...');
            initReactApp();
        } else {
            // Wait a bit and try again
            setTimeout(tryInitialize, 100);
        }
    };
    
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        console.log('📄 DOM already ready');
        tryInitialize();
    } else {
        console.log('⏳ Waiting for DOM ready...');
        document.addEventListener('DOMContentLoaded', tryInitialize);
        
        // Fallback: load event (only if not already initialized)
        window.addEventListener('load', () => {
            if (!initializationStarted) {
                tryInitialize();
            }
        });
    }
}

// Start initialization - ensure it only runs once
if (!initializationStarted) {
    initializeWhenReady();
} 