import type { AIModel, AIServiceConfig } from '@/types';
import { getStorageItem, setStorageItem } from './storage';
import { STORAGE_KEYS, DEFAULT_MODELS } from './constants';

// 生成唯一 ID
function generateId(): string {
  return `model-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * AI 配置管理类
 */
export class AIConfigManager {
  private storageKey = STORAGE_KEYS.AI_CONFIG;

  /**
   * 获取配置
   */
  getConfig(): AIServiceConfig {
    const stored = getStorageItem<AIServiceConfig>(this.storageKey);
    if (stored && stored.models.length > 0) {
      return stored;
    }
    // 返回默认配置
    return {
      models: DEFAULT_MODELS,
      currentModelId: DEFAULT_MODELS[0].id,
    };
  }

  /**
   * 保存配置
   */
  saveConfig(config: AIServiceConfig): void {
    setStorageItem(this.storageKey, config);
  }

  /**
   * 获取所有模型
   */
  getModels(): AIModel[] {
    return this.getConfig().models;
  }

  /**
   * 获取当前模型
   */
  getCurrentModel(): AIModel | undefined {
    const config = this.getConfig();
    return config.models.find((m) => m.id === config.currentModelId);
  }

  /**
   * 获取当前模型 ID
   */
  getCurrentModelId(): string {
    return this.getConfig().currentModelId;
  }

  /**
   * 设置当前模型
   */
  setCurrentModel(modelId: string): boolean {
    const config = this.getConfig();
    const model = config.models.find((m) => m.id === modelId);
    if (!model) return false;
    config.currentModelId = modelId;
    this.saveConfig(config);
    return true;
  }

  /**
   * 添加模型
   */
  addModel(model: Omit<AIModel, 'id'>): AIModel {
    const config = this.getConfig();
    const newModel: AIModel = {
      ...model,
      id: generateId(),
    };
    config.models.push(newModel);
    this.saveConfig(config);
    return newModel;
  }

  /**
   * 更新模型
   */
  updateModel(id: string, updates: Partial<Omit<AIModel, 'id'>>): boolean {
    const config = this.getConfig();
    const index = config.models.findIndex((m) => m.id === id);
    if (index === -1) return false;
    config.models[index] = { ...config.models[index], ...updates };
    this.saveConfig(config);
    return true;
  }

  /**
   * 删除模型
   */
  removeModel(id: string): boolean {
    const config = this.getConfig();
    const index = config.models.findIndex((m) => m.id === id);
    if (index === -1) return false;
    
    // 不允许删除最后一个模型
    if (config.models.length <= 1) return false;
    
    config.models.splice(index, 1);
    
    // 如果删除的是当前模型，切换到第一个可用模型
    if (config.currentModelId === id) {
      const enabledModel = config.models.find((m) => m.enabled);
      config.currentModelId = enabledModel?.id || config.models[0].id;
    }
    
    this.saveConfig(config);
    return true;
  }

  /**
   * 获取下一个可用模型
   */
  getNextEnabledModel(currentId: string): AIModel | undefined {
    const config = this.getConfig();
    const enabledModels = config.models.filter((m) => m.enabled && m.apiKey);
    const currentIndex = enabledModels.findIndex((m) => m.id === currentId);
    
    if (currentIndex === -1 || enabledModels.length <= 1) {
      return enabledModels.find((m) => m.id !== currentId);
    }
    
    // 返回下一个模型（循环）
    const nextIndex = (currentIndex + 1) % enabledModels.length;
    return enabledModels[nextIndex];
  }

  /**
   * 切换到下一个可用模型
   */
  switchToNextModel(): AIModel | undefined {
    const currentId = this.getCurrentModelId();
    const nextModel = this.getNextEnabledModel(currentId);
    if (nextModel) {
      this.setCurrentModel(nextModel.id);
    }
    return nextModel;
  }

  /**
   * 根据 ID 获取模型
   */
  getModelById(id: string): AIModel | undefined {
    return this.getModels().find((m) => m.id === id);
  }

  /**
   * 重置为默认配置
   */
  reset(): void {
    this.saveConfig({
      models: DEFAULT_MODELS,
      currentModelId: DEFAULT_MODELS[0].id,
    });
  }
}

// 导出单例实例
export const aiConfigManager = new AIConfigManager();
