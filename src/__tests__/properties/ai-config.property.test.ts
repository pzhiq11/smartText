import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { AIConfigManager } from '@/lib/ai-config';
import type { AIModel } from '@/types';

// 模型输入的 Arbitrary
const modelInputArb = fc.record({
  name: fc.string({ minLength: 1, maxLength: 50 }),
  baseUrl: fc.webUrl(),
  apiKey: fc.string({ minLength: 1 }),
  model: fc.string({ minLength: 1 }),
  enabled: fc.boolean(),
});

/**
 * Feature: smart-text-assistant, Property 7: 多模型配置有效性
 * 对于任意模型配置列表，添加新模型后，配置列表长度应增加 1，且新模型应可被检索到。
 * 验证: 需求 4.2
 */
describe('Property 7: 多模型配置有效性', () => {
  let manager: AIConfigManager;

  beforeEach(() => {
    localStorage.clear();
    manager = new AIConfigManager();
  });

  it('对于任意新模型，添加后列表长度应增加 1', () => {
    fc.assert(
      fc.property(modelInputArb, (input) => {
        const beforeCount = manager.getModels().length;
        
        manager.addModel(input);
        
        const afterCount = manager.getModels().length;
        expect(afterCount).toBe(beforeCount + 1);
      }),
      { numRuns: 100 }
    );
  });

  it('对于任意新模型，添加后应可通过 ID 检索到', () => {
    fc.assert(
      fc.property(modelInputArb, (input) => {
        const added = manager.addModel(input);
        
        const retrieved = manager.getModelById(added.id);
        
        expect(retrieved).toBeDefined();
        expect(retrieved!.id).toBe(added.id);
        expect(retrieved!.name).toBe(input.name);
        expect(retrieved!.baseUrl).toBe(input.baseUrl);
        expect(retrieved!.apiKey).toBe(input.apiKey);
        expect(retrieved!.model).toBe(input.model);
        expect(retrieved!.enabled).toBe(input.enabled);
      }),
      { numRuns: 100 }
    );
  });

  it('更新模型后应反映新的值', () => {
    fc.assert(
      fc.property(
        modelInputArb,
        fc.string({ minLength: 1, maxLength: 50 }),
        (input, newName) => {
          const added = manager.addModel(input);
          
          const updateResult = manager.updateModel(added.id, { name: newName });
          expect(updateResult).toBe(true);
          
          const updated = manager.getModelById(added.id);
          expect(updated!.name).toBe(newName);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('删除模型后应无法检索到', () => {
    fc.assert(
      fc.property(modelInputArb, (input) => {
        // 确保至少有两个模型（不能删除最后一个）
        const added = manager.addModel(input);
        
        const removeResult = manager.removeModel(added.id);
        expect(removeResult).toBe(true);
        
        const retrieved = manager.getModelById(added.id);
        expect(retrieved).toBeUndefined();
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: smart-text-assistant, Property 8: 模型故障自动切换
 * 对于任意包含多个已启用模型的配置，当当前模型调用失败时，系统应自动尝试下一个可用模型。
 * 验证: 需求 4.4
 */
describe('Property 8: 模型故障自动切换', () => {
  let manager: AIConfigManager;

  beforeEach(() => {
    localStorage.clear();
    manager = new AIConfigManager();
  });

  it('当有多个启用的模型时，应能获取下一个可用模型', () => {
    // 添加两个启用的模型
    const model1 = manager.addModel({
      name: 'Model 1',
      baseUrl: 'https://api1.example.com',
      apiKey: 'key1',
      model: 'model1',
      enabled: true,
    });

    const model2 = manager.addModel({
      name: 'Model 2',
      baseUrl: 'https://api2.example.com',
      apiKey: 'key2',
      model: 'model2',
      enabled: true,
    });

    manager.setCurrentModel(model1.id);

    const nextModel = manager.getNextEnabledModel(model1.id);
    expect(nextModel).toBeDefined();
    expect(nextModel!.id).toBe(model2.id);
  });

  it('切换到下一个模型后，当前模型应更新', () => {
    // 添加两个启用的模型
    const model1 = manager.addModel({
      name: 'Model 1',
      baseUrl: 'https://api1.example.com',
      apiKey: 'key1',
      model: 'model1',
      enabled: true,
    });

    const model2 = manager.addModel({
      name: 'Model 2',
      baseUrl: 'https://api2.example.com',
      apiKey: 'key2',
      model: 'model2',
      enabled: true,
    });

    manager.setCurrentModel(model1.id);
    expect(manager.getCurrentModelId()).toBe(model1.id);

    const switched = manager.switchToNextModel();
    expect(switched).toBeDefined();
    expect(manager.getCurrentModelId()).toBe(model2.id);
  });

  it('当只有一个启用的模型时，getNextEnabledModel 应返回 undefined', () => {
    // 清空并只添加一个模型
    manager.reset();
    const models = manager.getModels();
    
    // 禁用所有默认模型
    models.forEach(m => manager.updateModel(m.id, { enabled: false, apiKey: '' }));
    
    // 添加一个启用的模型
    const model = manager.addModel({
      name: 'Only Model',
      baseUrl: 'https://api.example.com',
      apiKey: 'key',
      model: 'model',
      enabled: true,
    });

    const nextModel = manager.getNextEnabledModel(model.id);
    expect(nextModel).toBeUndefined();
  });
});
