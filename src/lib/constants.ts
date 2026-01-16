import type { Scene, Style, AIModel } from '@/types';

// 场景标签映射
export const SCENE_LABELS: Record<Scene, string> = {
  'ai-dialog': 'AI对话',
  'work-report': '工作汇报',
  'colleague': '同事沟通',
  'friend': '朋友聊天',
  'leader': '领导沟通',
};

// 风格标签映射
export const STYLE_LABELS: Record<Style, string> = {
  'professional': '专业正式',
  'humorous': '轻松幽默',
  'concise': '简洁直接',
  'polite': '委婉礼貌',
  'friendly': '热情友好',
};

// 场景列表
export const SCENES: Scene[] = ['ai-dialog', 'work-report', 'colleague', 'friend', 'leader'];

// 风格列表
export const STYLES: Style[] = ['professional', 'humorous', 'concise', 'polite', 'friendly'];

// 本地存储键名
export const STORAGE_KEYS = {
  AI_CONFIG: 'smart-text-assistant:ai-config',
  COLLECTIONS: 'smart-text-assistant:collections',
  USER_PREFERENCES: 'smart-text-assistant:preferences',
} as const;

// 默认 AI 模型配置
export const DEFAULT_MODELS: AIModel[] = [
  {
    id: 'deepseek-default',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    apiKey: 'sk-b7e6c9f329024315aad07cf2f8eb8eec',
    model: 'deepseek-chat',
    isDefault: true,
    enabled: true,
  },
  {
    id: 'qwen-default',
    name: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiKey: 'sk-05c2ce2868f64fadb38eea905907280f',
    model: 'qwen-plus',
    isDefault: true,
    enabled: true,
  },
];

// 错误消息映射
export const ERROR_MESSAGES: Record<string, string> = {
  NETWORK_ERROR: '网络连接失败，请检查网络后重试',
  AUTH_ERROR: 'API Key 无效或已过期，请检查配置',
  RATE_LIMIT: '请求频率过高或额度已用完，正在切换模型...',
  UNKNOWN: '发生未知错误，请稍后重试',
};

// 默认用户偏好
export const DEFAULT_PREFERENCES = {
  defaultScene: 'ai-dialog' as Scene,
  defaultStyle: 'professional' as Style,
};
