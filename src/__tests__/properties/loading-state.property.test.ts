import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

/**
 * 模拟按钮禁用逻辑
 * 这是页面中使用的逻辑：disabled={loading || isEmptyInput(text)}
 */
function isButtonDisabled(loading: boolean, text: string): boolean {
  const isEmptyInput = text.trim().length === 0;
  return loading || isEmptyInput;
}

/**
 * Feature: smart-text-assistant, Property 9: 加载状态防重复提交
 * 对于任意正在进行的 AI 请求，提交按钮应处于禁用状态，防止重复请求。
 * 验证: 需求 5.5
 */
describe('Property 9: 加载状态防重复提交', () => {
  it('当 loading 为 true 时，无论输入内容如何，按钮都应禁用', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const disabled = isButtonDisabled(true, text);
        expect(disabled).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('当 loading 为 false 且输入为空时，按钮应禁用', () => {
    const whitespaceArb = fc.array(
      fc.constantFrom(' ', '\t', '\n', '\r')
    ).map(arr => arr.join(''));

    fc.assert(
      fc.property(whitespaceArb, (text) => {
        const disabled = isButtonDisabled(false, text);
        expect(disabled).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('当 loading 为 false 且输入非空时，按钮应启用', () => {
    const nonEmptyArb = fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0);

    fc.assert(
      fc.property(nonEmptyArb, (text) => {
        const disabled = isButtonDisabled(false, text);
        expect(disabled).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  it('按钮禁用状态应与 (loading || isEmptyInput) 一致', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.string(),
        (loading, text) => {
          const disabled = isButtonDisabled(loading, text);
          const expected = loading || text.trim().length === 0;
          expect(disabled).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });
});
