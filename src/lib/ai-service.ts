import type { AIModel, OptimizeRequest, OptimizeResponse, SuggestRequest, SuggestResponse, Scene, Style } from '@/types';
import { aiConfigManager } from './ai-config';
import { AIServiceError, getErrorCodeFromStatus } from './errors';
import { SCENE_LABELS, STYLE_LABELS } from './constants';

/**
 * 构建文字优化的提示词
 */
function buildOptimizePrompt(text: string, scene: Scene, style: Style): string {
  const sceneLabel = SCENE_LABELS[scene];
  const styleLabel = STYLE_LABELS[style];
  
  return `你是一个专业的文字优化助手。请根据以下要求优化用户的文字：

场景：${sceneLabel}
风格：${styleLabel}

原文：
${text}

请直接输出优化后的文字，不要添加任何解释或前缀。`;
}

/**
 * 构建回复建议的提示词
 */
function buildSuggestPrompt(message: string, scene: Scene, style: Style): string {
  const sceneLabel = SCENE_LABELS[scene];
  const styleLabel = STYLE_LABELS[style];
  
  return `你是一个专业的沟通助手。请根据以下要求，为用户提供 3 个不同的回复建议：

场景：${sceneLabel}
风格：${styleLabel}

收到的消息：
${message}

请提供 3 个不同的回复建议，每个建议用 "---" 分隔。直接输出回复内容，不要添加编号或其他前缀。`;
}

/**
 * 调用 AI API
 */
async function callAI(model: AIModel, prompt: string): Promise<string> {
  const response = await fetch(`${model.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${model.apiKey}`,
    },
    body: JSON.stringify({
      model: model.model,
      messages: [
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorCode = getErrorCodeFromStatus(response.status);
    throw new AIServiceError(
      `API 调用失败: ${response.status}`,
      errorCode,
      model.id
    );
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

/**
 * AI 服务类
 */
export class AIService {
  private maxRetries = 2;

  /**
   * 文字优化
   */
  async optimize(request: OptimizeRequest): Promise<OptimizeResponse> {
    const prompt = buildOptimizePrompt(request.text, request.scene, request.style);
    
    let lastError: AIServiceError | null = null;
    let attempts = 0;

    while (attempts < this.maxRetries) {
      const model = aiConfigManager.getCurrentModel();
      if (!model || !model.apiKey) {
        throw new AIServiceError('没有可用的 AI 模型，请先配置 API Key', 'AUTH_ERROR', '');
      }

      try {
        const result = await callAI(model, prompt);
        return {
          optimizedText: result.trim(),
          modelUsed: model.name,
        };
      } catch (error) {
        if (error instanceof AIServiceError) {
          lastError = error;
          
          // 如果是认证错误或限流，尝试切换模型
          if (error.code === 'AUTH_ERROR' || error.code === 'RATE_LIMIT') {
            const nextModel = aiConfigManager.switchToNextModel();
            if (!nextModel) {
              throw error;
            }
            attempts++;
            continue;
          }
        }
        throw error;
      }
    }

    throw lastError || new AIServiceError('所有模型都不可用', 'UNKNOWN', '');
  }

  /**
   * 回复建议
   */
  async suggest(request: SuggestRequest): Promise<SuggestResponse> {
    const prompt = buildSuggestPrompt(request.receivedMessage, request.scene, request.style);
    
    let lastError: AIServiceError | null = null;
    let attempts = 0;

    while (attempts < this.maxRetries) {
      const model = aiConfigManager.getCurrentModel();
      if (!model || !model.apiKey) {
        throw new AIServiceError('没有可用的 AI 模型，请先配置 API Key', 'AUTH_ERROR', '');
      }

      try {
        const result = await callAI(model, prompt);
        
        // 解析回复建议（用 --- 分隔）
        const suggestions = result
          .split('---')
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        // 确保至少有 3 个建议
        while (suggestions.length < 3) {
          suggestions.push(suggestions[0] || '暂无建议');
        }

        return {
          suggestions: suggestions.slice(0, 5), // 最多返回 5 个
          modelUsed: model.name,
        };
      } catch (error) {
        if (error instanceof AIServiceError) {
          lastError = error;
          
          if (error.code === 'AUTH_ERROR' || error.code === 'RATE_LIMIT') {
            const nextModel = aiConfigManager.switchToNextModel();
            if (!nextModel) {
              throw error;
            }
            attempts++;
            continue;
          }
        }
        throw error;
      }
    }

    throw lastError || new AIServiceError('所有模型都不可用', 'UNKNOWN', '');
  }

  /**
   * 测试模型连接
   */
  async testConnection(model: AIModel): Promise<boolean> {
    try {
      await callAI(model, '你好');
      return true;
    } catch {
      return false;
    }
  }
}

// 导出单例实例
export const aiService = new AIService();
