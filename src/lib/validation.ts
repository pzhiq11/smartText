/**
 * 检测输入是否为空（空字符串或仅包含空白字符）
 */
export function isEmptyInput(input: string): boolean {
  return input.trim().length === 0;
}

/**
 * 验证文本输入
 * @returns 验证结果对象，包含是否有效和错误消息
 */
export function validateTextInput(input: string): { valid: boolean; error?: string } {
  if (isEmptyInput(input)) {
    return { valid: false, error: '请输入内容' };
  }
  return { valid: true };
}

/**
 * 验证 API Key 格式
 */
export function validateApiKey(apiKey: string): boolean {
  return apiKey.trim().length > 0;
}

/**
 * 验证 URL 格式
 */
export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
