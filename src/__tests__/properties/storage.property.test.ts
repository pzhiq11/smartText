import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { getStorageItem, setStorageItem, removeStorageItem } from '@/lib/storage';

/**
 * Feature: smart-text-assistant, Property 4: 收藏往返一致性
 * 对于任意收藏项，保存到本地存储后再读取，应得到与原始数据等价的收藏项
 * 验证: 需求 3.1, 3.2, 3.6
 */
describe('Property 4: 收藏往返一致性', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('对于任意对象，存储后读取应得到等价的对象', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.string({ minLength: 1 }),
          content: fc.string(),
          sourceType: fc.constantFrom('optimize', 'suggest'),
          scene: fc.constantFrom('ai-dialog', 'work-report', 'colleague', 'friend', 'leader'),
          style: fc.constantFrom('professional', 'humorous', 'concise', 'polite', 'friendly'),
          createdAt: fc.integer({ min: 0 }),
        }),
        (item) => {
          const key = `test-${item.id}`;
          
          // 存储
          const setResult = setStorageItem(key, item);
          expect(setResult).toBe(true);
          
          // 读取
          const retrieved = getStorageItem(key);
          
          // 验证往返一致性
          expect(retrieved).toEqual(item);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('对于任意字符串数组，存储后读取应得到等价的数组', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string()),
        (arr) => {
          const key = 'test-array';
          
          setStorageItem(key, arr);
          const retrieved = getStorageItem<string[]>(key);
          
          expect(retrieved).toEqual(arr);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('移除后读取应返回 null', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string(),
        (key, value) => {
          const testKey = `test-${key}`;
          
          setStorageItem(testKey, value);
          removeStorageItem(testKey);
          const retrieved = getStorageItem(testKey);
          
          expect(retrieved).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});
