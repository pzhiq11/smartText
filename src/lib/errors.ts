import type { AIErrorCode } from '@/types';
import { ERROR_MESSAGES } from './constants';

/**
 * AI 服务错误类
 */
export class AIServiceError extends Error {
  constructor(
    message: string,
    public code: AIErrorCode,
    public modelId: string
  ) {
    super(message);
    this.name = 'AIServiceError';
  }

  /**
   * 获取用户友好的错误消息
   */
  getUserMessage(): string {
    return ERROR_MESSAGES[this.code] || ERROR_MESSAGES.UNKNOWN;
  }
}

/**
 * 根据 HTTP 状态码判断错误类型
 */
export function getErrorCodeFromStatus(status: number): AIErrorCode {
  if (status === 401 || status === 403) {
    return 'AUTH_ERROR';
  }
  if (status === 429) {
    return 'RATE_LIMIT';
  }
  if (status >= 500 || status === 0) {
    return 'NETWORK_ERROR';
  }
  return 'UNKNOWN';
}
