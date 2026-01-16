import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { isEmptyInput, validateTextInput } from '@/lib/validation';

/**
 * Feature: smart-text-assistant, Property 1: 空输入验证
 * 对于任意空字符串或仅包含空白字符的输入，当用户尝试提交优化或回复建议请求时，
 * 系统应拒绝请求并保持当前状态不变，不发送 API 调用。
 * 验证: 需求 1.6, 2.5
 */
describe('Property 1: 空输入验证', () => {
  it('对于任意仅包含空白字符的字符串，isEmptyInput 应返回 true', () => {
    // 生成仅包含空白字符的字符串
    const whitespaceArb = fc.array(
      fc.constantFrom(' ', '\t', '\n', '\r', '\f', '\v')
    ).map(arr => arr.join(''));

    fc.assert(
      fc.property(whitespaceArb, (whitespaceStr) => {
        expect(isEmptyInput(whitespaceStr)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('对于空字符串，isEmptyInput 应返回 true', () => {
    expect(isEmptyInput('')).toBe(true);
  });

  it('对于任意非空且包含非空白字符的字符串，isEmptyInput 应返回 false', () => {
    // 生成至少包含一个非空白字符的字符串
    const nonEmptyArb = fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0);

    fc.assert(
      fc.property(nonEmptyArb, (str) => {
        expect(isEmptyInput(str)).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  it('对于任意空白字符串，validateTextInput 应返回 valid: false', () => {
    const whitespaceArb = fc.array(
      fc.constantFrom(' ', '\t', '\n', '\r')
    ).map(arr => arr.join(''));

    fc.assert(
      fc.property(whitespaceArb, (whitespaceStr) => {
        const result = validateTextInput(whitespaceStr);
        expect(result.valid).toBe(false);
        expect(result.error).toBeDefined();
      }),
      { numRuns: 100 }
    );
  });

  it('对于任意有效输入，validateTextInput 应返回 valid: true', () => {
    const validInputArb = fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0);

    fc.assert(
      fc.property(validInputArb, (str) => {
        const result = validateTextInput(str);
        expect(result.valid).toBe(true);
        expect(result.error).toBeUndefined();
      }),
      { numRuns: 100 }
    );
  });
});
