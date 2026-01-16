# 设计文档

## 概述

智能文字助手是一款基于 Next.js 的 Web 应用，帮助用户优化文字表达和获取回复建议。应用采用客户端渲染为主的架构，使用本地存储保存用户数据和配置，通过 API Routes 代理调用 AI 大模型服务。

### 技术栈

- **框架**: Next.js 14+ (App Router)
- **UI**: Tailwind CSS + shadcn/ui
- **状态管理**: context + localStorage
- **AI 集成**: OpenAI 兼容 API（DeepSeek、Qwen 等）
- **测试**: Vitest + fast-check (属性测试)

## 架构

```
┌─────────────────────────────────────────────────────────────┐
│                        客户端 (Browser)                      │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  文字优化页  │  │  回复建议页  │  │     收藏管理页      │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         │                │                     │             │
│  ┌──────┴────────────────┴─────────────────────┴──────────┐  │
│  │
│  │                     context
│  └────────────────────────┬───────────────────────────────┘  │
│                           │                                  │
│  ┌────────────────────────┴───────────────────────────────┐  │
│  │                   localStorage                          │  │
│  │  (AI配置、收藏内容、用户偏好)                            │  │
│  └─────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     Next.js API Routes                       │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  /api/ai/optimize    - 文字优化                          │ │
│  │  /api/ai/suggest     - 回复建议                          │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      AI 模型服务                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   DeepSeek   │  │     Qwen     │  │   其他模型    │       │
│  │ (默认内置)    │  │  (可配置)    │  │   (可配置)   │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

## 组件与接口

### 页面组件

```typescript
// app/page.tsx - 文字优化页（首页）
// app/suggest/page.tsx - 回复建议页
// app/collection/page.tsx - 收藏管理页
// app/settings/page.tsx - 设置页（模型配置）
```

### 核心组件

```typescript
// components/TextInput.tsx - 文字输入组件
interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength?: number;
}

// components/SceneStyleSelector.tsx - 场景风格选择器
interface SceneStyleSelectorProps {
  scene: Scene;
  style: Style;
  onSceneChange: (scene: Scene) => void;
  onStyleChange: (style: Style) => void;
}

// components/ResultCard.tsx - 结果展示卡片
interface ResultCardProps {
  content: string;
  onCopy: () => void;
  onCollect: () => void;
  isCollected?: boolean;
}

// components/BottomNav.tsx - 底部导航栏
// components/Toast.tsx - 提示组件
// components/LoadingSpinner.tsx - 加载状态组件
```

### 服务层接口

```typescript
// lib/ai-service.ts
interface AIModel {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  isDefault?: boolean;
  enabled: boolean;
}

interface AIServiceConfig {
  models: AIModel[];
  currentModelId: string;
}

interface OptimizeRequest {
  text: string;
  scene: Scene;
  style: Style;
}

interface OptimizeResponse {
  optimizedText: string;
  modelUsed: string;
}

interface SuggestRequest {
  receivedMessage: string;
  scene: Scene;
  style: Style;
}

interface SuggestResponse {
  suggestions: string[];
  modelUsed: string;
}

// AI 服务类
class AIService {
  async optimize(request: OptimizeRequest): Promise<OptimizeResponse>;
  async suggest(request: SuggestRequest): Promise<SuggestResponse>;
  async testConnection(model: AIModel): Promise<boolean>;
}
```

### 收藏管理接口

```typescript
// lib/collection-service.ts
interface CollectionItem {
  id: string;
  content: string;
  sourceType: "optimize" | "suggest";
  scene: Scene;
  style: Style;
  createdAt: number;
}

class CollectionService {
  getAll(): CollectionItem[];
  add(item: Omit<CollectionItem, "id" | "createdAt">): CollectionItem;
  remove(id: string): boolean;
  exists(content: string): boolean;
}
```

## 数据模型

### 场景与风格枚举

```typescript
// types/index.ts
type Scene =
  | "ai-dialog" // AI对话
  | "work-report" // 工作汇报
  | "colleague" // 同事沟通
  | "friend" // 朋友聊天
  | "leader"; // 领导沟通

type Style =
  | "professional" // 专业正式
  | "humorous" // 轻松幽默
  | "concise" // 简洁直接
  | "polite" // 委婉礼貌
  | "friendly"; // 热情友好

const SCENE_LABELS: Record<Scene, string> = {
  "ai-dialog": "AI对话",
  "work-report": "工作汇报",
  colleague: "同事沟通",
  friend: "朋友聊天",
  leader: "领导沟通",
};

const STYLE_LABELS: Record<Style, string> = {
  professional: "专业正式",
  humorous: "轻松幽默",
  concise: "简洁直接",
  polite: "委婉礼貌",
  friendly: "热情友好",
};
```

### 本地存储结构

```typescript
// localStorage keys
const STORAGE_KEYS = {
  AI_CONFIG: "smart-text-assistant:ai-config",
  COLLECTIONS: "smart-text-assistant:collections",
  USER_PREFERENCES: "smart-text-assistant:preferences",
};

// AI 配置存储结构
interface StoredAIConfig {
  models: AIModel[];
  currentModelId: string;
}

// 用户偏好存储结构
interface StoredPreferences {
  defaultScene: Scene;
  defaultStyle: Style;
}
```

### 默认内置模型配置

```typescript
const DEFAULT_MODELS: AIModel[] = [
  {
    id: "deepseek-default",
    name: "DeepSeek (默认)",
    baseUrl: "https://api.deepseek.com/v1",
    apiKey: "", // 用户需配置
    model: "deepseek-chat",
    isDefault: true,
    enabled: true,
  },
  {
    id: "qwen-default",
    name: "通义千问",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    apiKey: "", // 用户需配置
    model: "qwen-plus",
    isDefault: true,
    enabled: false,
  },
];
```

## 正确性属性

_正确性属性是指在系统所有有效执行中都应保持为真的特征或行为——本质上是关于系统应该做什么的形式化陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。_

### Property 1: 空输入验证

_对于任意_ 空字符串或仅包含空白字符的输入，当用户尝试提交优化或回复建议请求时，系统应拒绝请求并保持当前状态不变，不发送 API 调用。

**验证: 需求 1.6, 2.5**

### Property 2: AI 服务调用返回有效结果

_对于任意_ 有效的文字输入、场景和风格组合，当调用 AI 服务时，系统应返回非空的优化文字或回复建议列表。

**验证: 需求 1.1, 1.2, 2.1**

### Property 3: 回复建议数量保证

_对于任意_ 有效的回复建议请求，AI 服务返回的建议列表长度应至少为 3。

**验证: 需求 2.2**

### Property 4: 收藏往返一致性

_对于任意_ 收藏项，保存到本地存储后再读取，应得到与原始数据等价的收藏项（内容、来源类型、场景、风格一致）。

**验证: 需求 3.1, 3.2, 3.6**

### Property 5: 收藏删除有效性

_对于任意_ 已存在的收藏项，执行删除操作后，该收藏项应不再出现在收藏列表中。

**验证: 需求 3.4**

### Property 6: 收藏项数据完整性

_对于任意_ 收藏项，其数据结构应包含：内容文本（非空）、收藏时间（有效时间戳）、来源类型（'optimize' 或 'suggest'）。

**验证: 需求 3.5**

### Property 7: 多模型配置有效性

_对于任意_ 模型配置列表，添加新模型后，配置列表长度应增加 1，且新模型应可被检索到。

**验证: 需求 4.2**

### Property 8: 模型故障自动切换

_对于任意_ 包含多个已启用模型的配置，当当前模型调用失败时，系统应自动尝试下一个可用模型。

**验证: 需求 4.4**

### Property 9: 加载状态防重复提交

_对于任意_ 正在进行的 AI 请求，提交按钮应处于禁用状态，防止重复请求。

**验证: 需求 5.5**

## 错误处理

### API 调用错误

```typescript
// lib/errors.ts
class AIServiceError extends Error {
  constructor(
    message: string,
    public code: "NETWORK_ERROR" | "AUTH_ERROR" | "RATE_LIMIT" | "UNKNOWN",
    public modelId: string
  ) {
    super(message);
    this.name = "AIServiceError";
  }
}

// 错误处理策略
const ERROR_MESSAGES: Record<string, string> = {
  NETWORK_ERROR: "网络连接失败，请检查网络后重试",
  AUTH_ERROR: "API Key 无效或已过期，请检查配置",
  RATE_LIMIT: "请求频率过高或额度已用完，正在切换模型...",
  UNKNOWN: "发生未知错误，请稍后重试",
};
```

### 本地存储错误

```typescript
// 存储不可用时的降级处理
function safeLocalStorage() {
  try {
    const test = "__storage_test__";
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

// 使用内存存储作为降级方案
const memoryStorage = new Map<string, string>();
```

## 测试策略

### 单元测试

使用 Vitest 进行单元测试，覆盖以下场景：

- 输入验证函数（空输入、特殊字符）
- 收藏服务的 CRUD 操作
- AI 配置管理
- 错误处理逻辑

### 属性测试

使用 fast-check 进行属性测试，每个属性测试运行至少 100 次迭代：

```typescript
// 测试标签格式
// Feature: smart-text-assistant, Property N: [属性描述]
```

测试重点：

- 输入验证的边界情况
- 收藏数据的往返一致性
- 模型配置的增删改操作
- 故障切换逻辑

### 测试文件结构

```
__tests__/
├── lib/
│   ├── ai-service.test.ts      # AI 服务测试
│   ├── collection-service.test.ts  # 收藏服务测试
│   └── validation.test.ts      # 输入验证测试
├── components/
│   └── TextInput.test.tsx      # 组件测试
└── properties/
    ├── collection.property.test.ts  # 收藏属性测试
    ├── validation.property.test.ts  # 验证属性测试
    └── ai-config.property.test.ts   # AI 配置属性测试
```
