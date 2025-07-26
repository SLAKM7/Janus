import React, { useState } from 'react';
import { vscode } from '@/lib/vscode';
import type { Parameter } from '@/types';
import './CreateNodePanel.css';

interface CreateNodePanelProps {
    isOpen: boolean;
    onClose: () => void;
}

const initialParameter: Parameter = { name: '', type: 'string', description: '' };

export const CreateNodePanel: React.FC<CreateNodePanelProps> = ({ isOpen, onClose }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [nodeType, setNodeType] = useState('');
    const [inputs, setInputs] = useState<Parameter[]>([{ ...initialParameter }]);
    const [outputs, setOutputs] = useState<Parameter[]>([{ ...initialParameter }]);
    
    const handleParameterChange = (
        listType: 'inputs' | 'outputs',
        index: number,
        field: keyof Parameter,
        value: string
    ) => {
        const updater = listType === 'inputs' ? setInputs : setOutputs;
        updater(prev => {
            const newList = [...prev];
            newList[index] = { ...newList[index], [field]: value };
            return newList;
        });
    };

    const addParameter = (listType: 'inputs' | 'outputs') => {
        const updater = listType === 'inputs' ? setInputs : setOutputs;
        updater(prev => [...prev, { ...initialParameter }]);
    };

    const removeParameter = (listType: 'inputs' | 'outputs', index: number) => {
        const updater = listType === 'inputs' ? setInputs : setOutputs;
        updater(prev => prev.filter((_, i) => i !== index));
    };

    const handleSave = () => {
        // Basic validation
        if (!name.trim()) {
            vscode.postMessage({
                command: 'showError',
                data: '节点名称 (Name) 不能为空。'
            });
            return;
        }

        if (!nodeType.trim()) {
            vscode.postMessage({
                command: 'showError',
                data: '节点类型不能为空。'
            });
            return;
        }

        const nodeDefinition = {
            name,
            description,
            type: nodeType,
            inputs: inputs.filter(p => p.name.trim() !== ''), // Filter out empty params
            outputs: outputs.filter(p => p.name.trim() !== ''),
        };

        vscode.postMessage({
            command: 'createNodeDefinition',
            data: nodeDefinition,
        });

        // Also trigger template generation for the new node
        vscode.postMessage({
            command: 'generateNodeTemplates',
            data: nodeDefinition,
        });

        // Reset state and close
        setName('');
        setDescription('');
        setNodeType('');
        setInputs([{...initialParameter}]);
        setOutputs([{...initialParameter}]);
        onClose();
    };
    
    if (!isOpen) {
        return null;
    }

    const renderParameterList = (listType: 'inputs' | 'outputs') => {
        const list = listType === 'inputs' ? inputs : outputs;
        return (
            <div className="parameter-section">
                <h4>{listType === 'inputs' ? '输入参数' : '输出参数'}</h4>
                <div className="parameter-list-container">
                    {list.map((param, index) => (
                        <div key={index} className="parameter-item">
                            <input
                                type="text"
                                value={param.name}
                                onChange={e => handleParameterChange(listType, index, 'name', e.target.value)}
                                placeholder="参数名称"
                                className="param-input-name"
                            />
                            <select
                                value={param.type}
                                onChange={e => handleParameterChange(listType, index, 'type', e.target.value)}
                                className="param-select-type"
                            >
                                <option value="string">string</option>
                                <option value="number">number</option>
                                <option value="boolean">boolean</option>
                                <option value="any">any</option>
                                <option value="object">object</option>
                            </select>
                            <input
                                type="text"
                                value={param.description}
                                onChange={e => handleParameterChange(listType, index, 'description', e.target.value)}
                                placeholder="参数描述"
                                className="param-input-desc"
                            />
                            <button className="remove-param-btn" onClick={() => removeParameter(listType, index)} title="删除参数">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
                <button className="add-param-btn" onClick={() => addParameter(listType)}>
                    + 添加 {listType === 'inputs' ? '输入' : '输出'}
                </button>
            </div>
        );
    };

    return (
        <div className="panel-overlay">
            <div className="panel">
                <h2>创建新节点类型</h2>
                <div className="form-group">
                    <label>节点名称 (Name)</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="例如: SendEmail (将作为唯一标识)" />
                </div>
                <div className="form-group">
                    <label>描述 (Description)</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="描述这个节点的功能"></textarea>
                </div>
                
                <div className="form-group">
                    <label>节点类型 (Type)</label>
                    <select value={nodeType} onChange={e => setNodeType(e.target.value)}>
                        <option value="">请选择节点类型</option>
                        <option value="logic">逻辑控制节点</option>
                        <option value="decorator">装饰节点</option>
                        <option value="action">Action行为节点</option>
                    </select>
                </div>
                
                {renderParameterList('inputs')}
                {renderParameterList('outputs')}

                <div className="panel-buttons">
                    <button onClick={handleSave} className="primary">保存</button>
                    <button onClick={onClose} className="secondary">取消</button>
                </div>
            </div>
        </div>
    );
}; 