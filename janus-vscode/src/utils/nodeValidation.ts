/**
 * 节点名称验证工具
 */

/**
 * 验证节点名称是否符合规范
 * 规则：只能包含字母、数字和下划线，且不能以数字开头
 * @param name 节点名称
 * @returns 是否有效
 */
export function isValidNodeName(name: string): boolean {
    if (!name || name.length === 0) {
        return false;
    }
    
    // 正则表达式：以字母或下划线开头，后面可以跟字母、数字或下划线
    const pattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
    return pattern.test(name);
}

/**
 * 获取节点名称验证错误信息
 * @param name 节点名称
 * @returns 错误信息，如果有效则返回 null
 */
export function getNodeNameError(name: string): string | null {
    if (!name || name.length === 0) {
        return '节点名称不能为空';
    }
    
    if (/^\d/.test(name)) {
        return '节点名称不能以数字开头';
    }
    
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
        return '节点名称只能包含字母、数字和下划线';
    }
    
    if (name.length > 50) {
        return '节点名称不能超过50个字符';
    }
    
    return null;
}

/**
 * 保留的节点名称（不能使用的名称）
 */
export const RESERVED_NODE_NAMES = [
    'node', 'Node', 'edge', 'Edge', 'connection', 'Connection',
    'workflow', 'Workflow', 'graph', 'Graph',
    'input', 'output', 'Input', 'Output',
    'true', 'false', 'null', 'undefined',
    'if', 'else', 'for', 'while', 'switch', 'case',
    'function', 'return', 'var', 'let', 'const',
    'class', 'interface', 'type', 'enum'
];

/**
 * 检查节点名称是否为保留名称
 * @param name 节点名称
 * @returns 是否为保留名称
 */
export function isReservedNodeName(name: string): boolean {
    return RESERVED_NODE_NAMES.includes(name);
}

/**
 * 完整的节点名称验证
 * @param name 节点名称
 * @returns 验证结果
 */
export function validateNodeName(name: string): { valid: boolean; error?: string } {
    const error = getNodeNameError(name);
    if (error) {
        return { valid: false, error };
    }
    
    if (isReservedNodeName(name)) {
        return { valid: false, error: `"${name}" 是保留名称，不能使用` };
    }
    
    return { valid: true };
}