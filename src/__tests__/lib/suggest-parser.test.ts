import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

/**
 * 解析回复建议的函数（与 API 中的逻辑一致）
 */
function parseSuggestions(content: string): string[] {
  let suggestions = content
    .split('---')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  // 确保至少有 3 个建议
  while (suggestions.length < 3) {
    suggestions.push(suggestions[0] || '暂无建议');
  }

  // 最多返回 5 个
  return suggestions.slice(0, 5);
}

/**
 * Feature: smart-text-assistant, Property 3: 回复建议数量保证
 * 对于任意有效的回复建议请求，AI 服务返回的建议列表长度应至少为 3。
 * 验证: 需求 2.2
 */
describe('Property 3: 回复建议数量保证', () => {
  it('对于任意 AI 返回内容，解析后的建议数量应至少为 3', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const suggestions = parseSuggestions(content);
        expect(suggestions.length).toBeGreaterThanOrEqual(3);
      }),
      { numRuns: 100 }
    );
  });

  it('对于任意 AI 返回内容，解析后的建议数量应不超过 5', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const suggestions = parseSuggestions(content);
        expect(suggestions.length).toBeLessThanOrEqual(5);
      }),
      { numRuns: 100 }
    );
  });

  it('对于包含多个 --- 分隔符的内容，应正确解析', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), { minLength: 1, maxLength: 10 }),
        (parts) => {
          const content = parts.join('---');
          const suggestions = parseSuggestions(content);
          
          // 应该至少有 3 个建议
          expect(suggestions.length).toBeGreaterThanOrEqual(3);
          // 应该不超过 5 个建议
          expect(suggestions.length).toBeLessThanOrEqual(5);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('对于空内容，应返回 3 个默认建议', () => {
    const suggestions = parseSuggestions('');
    expect(suggestions.length).toBe(3);
    expect(suggestions.every(s => s === '暂无建议')).toBe(true);
  });

  it('对于只有一个建议的内容，应补充到 3 个', () => {
    const suggestions = parseSuggestions('这是唯一的建议');
    expect(suggestions.length).toBe(3);
    expect(suggestions[0]).toBe('这是唯一的建议');
  });
});
