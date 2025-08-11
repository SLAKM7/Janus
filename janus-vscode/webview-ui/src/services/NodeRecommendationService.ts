import { NODE_TYPES, NodeTypeDefinition } from '@/constants/nodeTypes';

/**
 * 节点推荐服务 - 提供智能节点推荐功能
 */
export class NodeRecommendationService {
  /**
   * 基于前置节点推荐后续节点
   */
  static getRecommendations(
    sourceNodeType: string, 
    connectionType?: 'input' | 'output'
  ): NodeTypeDefinition[] {
    // 节点推荐映射关系
    const recommendations: Map<string, string[]> = new Map([
      // 开始节点后推荐
      ['Start', ['HttpRequest', 'Database', 'ReadFile', 'Manual', 'Webhook']],
      
      // HTTP请求后推荐
      ['HttpRequest', ['Transform', 'Condition', 'Database', 'SendMail', 'WriteFile']],
      
      // 数据库查询后推荐
      ['Database', ['Transform', 'Loop', 'WriteFile', 'SendMail', 'Condition']],
      
      // 条件判断后推荐
      ['Condition', ['HttpRequest', 'SendMail', 'Database', 'Transform', 'End']],
      
      // 循环节点后推荐
      ['Loop', ['Transform', 'Condition', 'Database', 'HttpRequest']],
      
      // Webhook后推荐
      ['Webhook', ['Transform', 'Condition', 'Database', 'HttpRequest', 'SendMail']],
      
      // 数据转换后推荐
      ['Transform', ['Database', 'WriteFile', 'SendMail', 'HttpRequest', 'End']],
      
      // 读取文件后推荐
      ['ReadFile', ['Transform', 'Loop', 'Condition', 'Database']],
      
      // 发送邮件后推荐
      ['SendMail', ['End', 'Condition', 'Database']],
      
      // 默认推荐
      ['default', ['Transform', 'Condition', 'HttpRequest', 'Database', 'End']],
    ]);

    const recommendedIds = recommendations.get(sourceNodeType) || recommendations.get('default') || [];
    return recommendedIds
      .map(id => NODE_TYPES.find(node => node.id === id))
      .filter(Boolean) as NodeTypeDefinition[];
  }

  /**
   * 获取最近使用的节点
   */
  static getRecentNodes(recentIds: string[], limit = 6): NodeTypeDefinition[] {
    if (!recentIds || recentIds.length === 0) {
      return [];
    }
    
    return recentIds
      .slice(0, limit)
      .map(id => NODE_TYPES.find(node => node.id === id))
      .filter(Boolean) as NodeTypeDefinition[];
  }

  /**
   * 基于工作流类型推荐节点
   */
  static getWorkflowTypeRecommendations(workflowType: string): NodeTypeDefinition[] {
    const typeRecommendations: Map<string, string[]> = new Map([
      ['data-processing', ['Database', 'Transform', 'WriteFile', 'Loop', 'ReadFile']],
      ['api-integration', ['HttpRequest', 'Webhook', 'Transform', 'Condition', 'SendMail']],
      ['automation', ['Schedule', 'Condition', 'Loop', 'SendMail', 'Database']],
      ['etl', ['ReadFile', 'Transform', 'Database', 'WriteFile', 'Loop']],
      ['notification', ['Webhook', 'Condition', 'SendMail', 'HttpRequest']],
    ]);

    const recommendedIds = typeRecommendations.get(workflowType) || [];
    return recommendedIds
      .map(id => NODE_TYPES.find(node => node.id === id))
      .filter(Boolean) as NodeTypeDefinition[];
  }

  /**
   * 基于使用频率推荐
   */
  static getFrequentlyUsedNodes(usageStats: Map<string, number>, limit = 8): NodeTypeDefinition[] {
    if (!usageStats || usageStats.size === 0) {
      // 返回默认常用节点
      return NODE_TYPES.filter(node => 
        ['HttpRequest', 'Database', 'Transform', 'Condition', 'SendMail'].includes(node.id)
      );
    }

    return Array.from(usageStats.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id]) => NODE_TYPES.find(node => node.id === id))
      .filter(Boolean) as NodeTypeDefinition[];
  }

  /**
   * 获取起始节点推荐（用于空画布）
   */
  static getStarterNodes(): NodeTypeDefinition[] {
    const starterIds = ['Start', 'Manual', 'Webhook', 'Schedule', 'ReadFile'];
    return starterIds
      .map(id => NODE_TYPES.find(node => node.id === id))
      .filter(Boolean) as NodeTypeDefinition[];
  }

  /**
   * 基于连接类型推荐兼容节点
   */
  static getCompatibleNodes(
    dataType: string,
    connectionDirection: 'input' | 'output'
  ): NodeTypeDefinition[] {
    // 根据数据类型推荐兼容的节点
    const compatibilityMap: Map<string, string[]> = new Map([
      ['string', ['Transform', 'SendMail', 'WriteFile', 'Database', 'Print']],
      ['number', ['Transform', 'Condition', 'Database', 'Print']],
      ['boolean', ['Condition', 'Switch', 'Transform']],
      ['object', ['Transform', 'HttpRequest', 'Database', 'WriteFile']],
      ['array', ['Loop', 'Transform', 'Database', 'WriteFile']],
      ['any', NODE_TYPES.map(n => n.id)], // 任意类型兼容所有节点
    ]);

    const compatibleIds = compatibilityMap.get(dataType) || compatibilityMap.get('any') || [];
    return compatibleIds
      .map(id => NODE_TYPES.find(node => node.id === id))
      .filter(Boolean) as NodeTypeDefinition[];
  }

  /**
   * 获取节点的下一步建议
   */
  static getNextStepSuggestions(nodeType: string): string[] {
    const suggestions: Map<string, string[]> = new Map([
      ['Start', ['添加数据源', '配置触发器', '连接处理节点']],
      ['HttpRequest', ['处理响应数据', '添加错误处理', '转换数据格式']],
      ['Database', ['处理查询结果', '添加数据转换', '配置错误处理']],
      ['Transform', ['验证转换结果', '连接输出节点', '添加条件判断']],
      ['Condition', ['配置条件表达式', '连接分支节点', '添加默认分支']],
      ['Loop', ['配置循环条件', '添加循环体节点', '设置退出条件']],
      ['SendMail', ['配置邮件模板', '添加附件处理', '设置发送确认']],
    ]);

    return suggestions.get(nodeType) || ['连接下一个节点', '配置节点参数', '测试节点功能'];
  }
}

// 导出便捷函数
export const getNodeRecommendations = NodeRecommendationService.getRecommendations;
export const getRecentNodes = NodeRecommendationService.getRecentNodes;
export const getStarterNodes = NodeRecommendationService.getStarterNodes;
export const getWorkflowTypeRecommendations = NodeRecommendationService.getWorkflowTypeRecommendations;
export const getCompatibleNodes = NodeRecommendationService.getCompatibleNodes;