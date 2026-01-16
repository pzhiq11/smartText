import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { CollectionService } from '@/lib/collection-service';
import type { Scene, Style } from '@/types';

// 场景和风格的 Arbitrary
const sceneArb = fc.constantFrom<Scene>('ai-dialog', 'work-report', 'colleague', 'friend', 'leader');
const styleArb = fc.constantFrom<Style>('professional', 'humorous', 'concise', 'polite', 'friendly');
const sourceTypeArb = fc.constantFrom<'optimize' | 'suggest'>('optimize', 'suggest');

// 收藏项输入的 Arbitrary
const collectionInputArb = fc.record({
  content: fc.string({ minLength: 1 }),
  sourceType: sourceTypeArb,
  scene: sceneArb,
  style: styleArb,
});

/**
 * Feature: smart-text-assistant, Property 5: 收藏删除有效性
 * 对于任意已存在的收藏项，执行删除操作后，该收藏项应不再出现在收藏列表中。
 * 验证: 需求 3.4
 */
describe('Property 5: 收藏删除有效性', () => {
  let service: CollectionService;

  beforeEach(() => {
    localStorage.clear();
    service = new CollectionService();
  });

  it('对于任意已添加的收藏项，删除后应不再存在于列表中', () => {
    fc.assert(
      fc.property(collectionInputArb, (input) => {
        // 添加收藏项
        const added = service.add(input);
        
        // 确认已添加
        expect(service.getById(added.id)).toBeDefined();
        
        // 删除
        const removeResult = service.remove(added.id);
        expect(removeResult).toBe(true);
        
        // 验证已删除
        expect(service.getById(added.id)).toBeUndefined();
        
        // 验证不在列表中
        const all = service.getAll();
        expect(all.find(item => item.id === added.id)).toBeUndefined();
      }),
      { numRuns: 100 }
    );
  });

  it('删除不存在的 ID 应返回 false', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (fakeId) => {
        const result = service.remove(fakeId);
        expect(result).toBe(false);
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: smart-text-assistant, Property 6: 收藏项数据完整性
 * 对于任意收藏项，其数据结构应包含：内容文本（非空）、收藏时间（有效时间戳）、来源类型（'optimize' 或 'suggest'）。
 * 验证: 需求 3.5
 */
describe('Property 6: 收藏项数据完整性', () => {
  let service: CollectionService;

  beforeEach(() => {
    localStorage.clear();
    service = new CollectionService();
  });

  it('对于任意添加的收藏项，应包含所有必需字段且数据有效', () => {
    fc.assert(
      fc.property(collectionInputArb, (input) => {
        const added = service.add(input);
        
        // 验证 ID 存在且非空
        expect(added.id).toBeDefined();
        expect(added.id.length).toBeGreaterThan(0);
        
        // 验证内容与输入一致
        expect(added.content).toBe(input.content);
        
        // 验证来源类型有效
        expect(['optimize', 'suggest']).toContain(added.sourceType);
        expect(added.sourceType).toBe(input.sourceType);
        
        // 验证场景有效
        expect(['ai-dialog', 'work-report', 'colleague', 'friend', 'leader']).toContain(added.scene);
        expect(added.scene).toBe(input.scene);
        
        // 验证风格有效
        expect(['professional', 'humorous', 'concise', 'polite', 'friendly']).toContain(added.style);
        expect(added.style).toBe(input.style);
        
        // 验证时间戳有效（应该是一个合理的时间戳）
        expect(added.createdAt).toBeGreaterThan(0);
        expect(added.createdAt).toBeLessThanOrEqual(Date.now());
      }),
      { numRuns: 100 }
    );
  });

  it('从存储中读取的收藏项应保持数据完整性', () => {
    fc.assert(
      fc.property(collectionInputArb, (input) => {
        const added = service.add(input);
        
        // 从存储中重新读取
        const retrieved = service.getById(added.id);
        
        expect(retrieved).toBeDefined();
        expect(retrieved!.id).toBe(added.id);
        expect(retrieved!.content).toBe(added.content);
        expect(retrieved!.sourceType).toBe(added.sourceType);
        expect(retrieved!.scene).toBe(added.scene);
        expect(retrieved!.style).toBe(added.style);
        expect(retrieved!.createdAt).toBe(added.createdAt);
      }),
      { numRuns: 100 }
    );
  });
});
