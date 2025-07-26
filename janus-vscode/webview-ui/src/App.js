"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const vscode_1 = require("./vscode");
const icons_1 = require("./icons");
const App = () => {
    const [currentWorkflow, setCurrentWorkflow] = (0, react_1.useState)(null);
    const [nodes, setNodes] = (0, react_1.useState)([]);
    const [edges, setEdges] = (0, react_1.useState)([]);
    const [selectedNodeId, setSelectedNodeId] = (0, react_1.useState)(null);
    const canvasRef = (0, react_1.useRef)(null);
    const activeNodeRef = (0, react_1.useRef)(null);
    const saveWorkflow = (0, react_1.useCallback)(() => {
        if (currentWorkflow) {
            const updatedWorkflow = { ...currentWorkflow, nodes, edges };
            vscode_1.vscode.postMessage({
                command: 'workflowUpdated',
                data: updatedWorkflow
            });
        }
    }, [currentWorkflow, nodes, edges]);
    (0, react_1.useEffect)(() => {
        const removeListener = vscode_1.vscode.addMessageListener((message) => {
            switch (message.command) {
                case 'loadWorkflow':
                    setCurrentWorkflow(message.data);
                    setNodes(message.data.nodes || []);
                    setEdges(message.data.edges || []);
                    break;
                case 'updateNodeParameters':
                    // To be implemented
                    break;
            }
        });
        vscode_1.vscode.postMessage({ command: 'ready' });
        return removeListener;
    }, []);
    const handleAddNode = (type) => {
        const newNode = {
            id: 'node-' + Date.now(),
            type: type,
            position: { x: 150, y: 150 },
            parameters: { name: 'New ' + type }
        };
        setNodes(prevNodes => [...prevNodes, newNode]);
        // Note: saveWorkflow is called in the mouseUp of the drag operation,
        // but for newly added nodes, we might want to save immediately.
        // Let's defer this to a more explicit save button press for now.
    };
    const handleMouseDown = (0, react_1.useCallback)((e) => {
        const targetElement = e.target;
        const nodeElement = targetElement.closest('.node');
        if (nodeElement instanceof HTMLElement) {
            e.preventDefault();
            e.stopPropagation();
            const nodeId = nodeElement.getAttribute('data-node-id');
            if (!nodeId)
                return;
            setSelectedNodeId(nodeId);
            const node = nodes.find(n => n.id === nodeId);
            if (!node)
                return;
            const offset = {
                x: e.clientX - node.position.x,
                y: e.clientY - node.position.y,
            };
            activeNodeRef.current = { node, element: nodeElement, offset };
            const handleMouseMove = (moveEvent) => {
                if (!activeNodeRef.current)
                    return;
                const { node, element, offset } = activeNodeRef.current;
                const newX = moveEvent.clientX - offset.x;
                const newY = moveEvent.clientY - offset.y;
                element.style.left = `${newX}px`;
                element.style.top = `${newY}px`;
                // Update position in a ref to avoid re-rendering on every mouse move
                const updatedNode = { ...node, position: { x: newX, y: newY } };
                activeNodeRef.current.node = updatedNode;
            };
            const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
                if (activeNodeRef.current) {
                    const finalNode = activeNodeRef.current.node;
                    setNodes(currentNodes => currentNodes.map(n => n.id === finalNode.id ? finalNode : n));
                    activeNodeRef.current = null;
                    // Defer saving to the explicit save button
                }
            };
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }
        else {
            setSelectedNodeId(null);
        }
    }, [nodes]);
    if (!currentWorkflow) {
        return (0, jsx_runtime_1.jsx)("div", { className: "loading", children: "\u6B63\u5728\u52A0\u8F7D\u5DE5\u4F5C\u6D41\u8BBE\u8BA1\u5668..." });
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "workflow-designer", children: [(0, jsx_runtime_1.jsxs)("div", { className: "toolbar", children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => handleAddNode('HttpRequest'), children: "HTTP\u8BF7\u6C42" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => handleAddNode('CodeLogic'), children: "\u4EE3\u7801\u903B\u8F91" }), (0, jsx_runtime_1.jsx)("button", { onClick: saveWorkflow, children: "\u4FDD\u5B58" })] }), (0, jsx_runtime_1.jsx)("div", { id: "canvas", className: "canvas", ref: canvasRef, onMouseDown: handleMouseDown, children: nodes.map(node => ((0, jsx_runtime_1.jsxs)("div", { className: `node ${selectedNodeId === node.id ? 'selected' : ''}`, "data-node-id": node.id, "data-node-type": node.type, style: { left: node.position.x, top: node.position.y }, children: [(0, jsx_runtime_1.jsx)("div", { className: "node-icon-area", children: (0, icons_1.getNodeIcon)(node.type) }), (0, jsx_runtime_1.jsxs)("div", { className: "node-content-area", children: [(0, jsx_runtime_1.jsx)("div", { className: "node-title", children: node.parameters.name || node.type }), (0, jsx_runtime_1.jsx)("div", { className: "node-type", children: node.type })] })] }, node.id))) })] }));
};
exports.default = App;
//# sourceMappingURL=App.js.map