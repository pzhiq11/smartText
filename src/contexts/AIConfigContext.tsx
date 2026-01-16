'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AIModel, AIServiceConfig } from '@/types';
import { getStorageItem, setStorageItem } from '@/lib/storage';
import { STORAGE_KEYS, DEFAULT_MODELS } from '@/lib/constants';

interface AIConfigContextType {
  config: AIServiceConfig;
  currentModel: AIModel | undefined;
  models: AIModel[];
  setCurrentModel: (modelId: string) => void;
  addModel: (model: Omit<AIModel, 'id'>) => AIModel;
  updateModel: (id: string, updates: Partial<Omit<AIModel, 'id'>>) => void;
  removeModel: (id: string) => boolean;
  getNextEnabledModel: () => AIModel | undefined;
  switchToNextModel: () => AIModel | undefined;
}

const AIConfigContext = createContext<AIConfigContextType | undefined>(undefined);

function generateId(): string {
  return `model-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function AIConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<AIServiceConfig>({
    models: DEFAULT_MODELS,
    currentModelId: DEFAULT_MODELS[0].id,
  });

  // 从 localStorage 加载配置
  useEffect(() => {
    const stored = getStorageItem<AIServiceConfig>(STORAGE_KEYS.AI_CONFIG);
    if (stored && stored.models.length > 0) {
      setConfig(stored);
    }
  }, []);

  // 保存配置到 localStorage
  const saveConfig = useCallback((newConfig: AIServiceConfig) => {
    setConfig(newConfig);
    setStorageItem(STORAGE_KEYS.AI_CONFIG, newConfig);
  }, []);

  const currentModel = config.models.find((m) => m.id === config.currentModelId);
  const models = config.models;

  const setCurrentModel = useCallback((modelId: string) => {
    const model = config.models.find((m) => m.id === modelId);
    if (model) {
      saveConfig({ ...config, currentModelId: modelId });
    }
  }, [config, saveConfig]);

  const addModel = useCallback((model: Omit<AIModel, 'id'>): AIModel => {
    const newModel: AIModel = { ...model, id: generateId() };
    const newModels = [...config.models, newModel];
    saveConfig({ ...config, models: newModels });
    return newModel;
  }, [config, saveConfig]);

  const updateModel = useCallback((id: string, updates: Partial<Omit<AIModel, 'id'>>) => {
    const newModels = config.models.map((m) =>
      m.id === id ? { ...m, ...updates } : m
    );
    saveConfig({ ...config, models: newModels });
  }, [config, saveConfig]);

  const removeModel = useCallback((id: string): boolean => {
    if (config.models.length <= 1) return false;
    const newModels = config.models.filter((m) => m.id !== id);
    let newCurrentId = config.currentModelId;
    if (config.currentModelId === id) {
      const enabledModel = newModels.find((m) => m.enabled);
      newCurrentId = enabledModel?.id || newModels[0].id;
    }
    saveConfig({ models: newModels, currentModelId: newCurrentId });
    return true;
  }, [config, saveConfig]);

  const getNextEnabledModel = useCallback((): AIModel | undefined => {
    const enabledModels = config.models.filter((m) => m.enabled && m.apiKey);
    const currentIndex = enabledModels.findIndex((m) => m.id === config.currentModelId);
    if (enabledModels.length <= 1) {
      return enabledModels.find((m) => m.id !== config.currentModelId);
    }
    const nextIndex = (currentIndex + 1) % enabledModels.length;
    return enabledModels[nextIndex];
  }, [config]);

  const switchToNextModel = useCallback((): AIModel | undefined => {
    const nextModel = getNextEnabledModel();
    if (nextModel) {
      setCurrentModel(nextModel.id);
    }
    return nextModel;
  }, [getNextEnabledModel, setCurrentModel]);

  return (
    <AIConfigContext.Provider
      value={{
        config,
        currentModel,
        models,
        setCurrentModel,
        addModel,
        updateModel,
        removeModel,
        getNextEnabledModel,
        switchToNextModel,
      }}
    >
      {children}
    </AIConfigContext.Provider>
  );
}

export function useAIConfig() {
  const context = useContext(AIConfigContext);
  if (!context) {
    throw new Error('useAIConfig must be used within AIConfigProvider');
  }
  return context;
}
