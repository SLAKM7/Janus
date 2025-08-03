import React from 'react';
import { useNodeManagementStore } from '@/store/nodeManagementStore';
import { NodeTypeService } from '@/services/NodeTypeService';
import { CodeGeneratorService } from '@/services/CodeGeneratorService';
import { Modal } from '@/components/molecules/Modal/Modal';
import { Button } from '@/components/atoms/Button/Button';
import './ImplementPromptModal.css';

export const ImplementPromptModal: React.FC = () => {
  const { 
    implementPromptModal, 
    closeImplementPromptModal, 
    nodeTypes 
  } = useNodeManagementStore();

  const handleGenerateCode = async () => {
    if (!implementPromptModal.nodeTypeId) return;

    try {
      const nodeType = nodeTypes.find(nt => nt.id === implementPromptModal.nodeTypeId);
      if (!nodeType) {
        console.error('Node type not found');
        return;
      }

      // Generate implementation code
      await CodeGeneratorService.generateImplementation(nodeType);
      
      closeImplementPromptModal();
      
      // Show success message
      // This could be replaced with a toast notification
      console.log(`代码模板已生成于 ${nodeType.implementation.path}`);
      
    } catch (error) {
      console.error('Failed to generate implementation:', error);
    }
  };

  const handleSkip = () => {
    closeImplementPromptModal();
  };

  if (!implementPromptModal.isOpen) return null;

  const nodeType = nodeTypes.find(nt => nt.id === implementPromptModal.nodeTypeId);
  const nodeTypeName = nodeType?.name || '节点类型';

  return (
    <Modal
      isOpen={implementPromptModal.isOpen}
      onClose={handleSkip}
      title="代码实现提示"
      className="implement-prompt-modal"
    >
      <div className="implement-prompt-content">
        <div className="prompt-message">
          <p>
            节点类型 <strong>"{nodeTypeName}"</strong> 创建成功，但尚未实现。
          </p>
          <p>
            是否立即生成实现代码模板？
          </p>
        </div>
        
        {nodeType && (
          <div className="implementation-info">
            <p className="implementation-path">
              代码将生成于: <code>{nodeType.implementation.path}</code>
            </p>
          </div>
        )}
        
        <div className="prompt-actions">
          <Button 
            variant="ghost" 
            onClick={handleSkip}
          >
            稍后实现
          </Button>
          <Button 
            variant="primary" 
            onClick={handleGenerateCode}
          >
            立即生成
          </Button>
        </div>
      </div>
    </Modal>
  );
};