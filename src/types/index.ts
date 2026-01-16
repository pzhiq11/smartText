// 场景类型
export type Scene =
  | 'ai-dialog'      // AI对话
  | 'work-report'    // 工作汇报
  | 'colleague'      // 同事沟通
  | 'friend'         // 朋友聊天
  | 'leader';        // 领导沟通

// 风格类型
export type Style =
  | 'professional'   // 专业正式
  | 'humorous'       // 轻松幽默
  | 'concise'        // 简洁直接
  | 'polite'         // 委婉礼貌
  | 'friendly';      // 热情友好

// AI 模型配置
export interface AIModel {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  isDefault?: boolean;
  enabled: boolean;
}

// AI 服务配置
export interface AIServiceConfig {
  models: AIModel[];
  currentModelId: string;
}

// 收藏项
export interface CollectionItem {
  id: string;
  content: string;
  sourceType: 'optimize' | 'suggest';
  scene: Scene;
  style: Style;
  createdAt: number;
}

// 文字优化请求
export interface OptimizeRequest {
  text: string;
  scene: Scene;
  style: Style;
}

// 文字优化响应
export interface OptimizeResponse {
  optimizedText: string;
  modelUsed: string;
}

// 回复建议请求
export interface SuggestRequest {
  receivedMessage: string;
  scene: Scene;
  style: Style;
}

// 回复建议响应
export interface SuggestResponse {
  suggestions: string[];
  modelUsed: string;
}

// 用户偏好
export interface UserPreferences {
  defaultScene: Scene;
  defaultStyle: Style;
}

// API 错误类型
export type AIErrorCode = 'NETWORK_ERROR' | 'AUTH_ERROR' | 'RATE_LIMIT' | 'UNKNOWN';
