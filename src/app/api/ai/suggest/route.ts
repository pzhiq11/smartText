import { NextRequest, NextResponse } from "next/server";
import type { SuggestRequest, Scene, Style } from "@/types";
import { isEmptyInput } from "@/lib/validation";
import { SCENES, STYLES } from "@/lib/constants";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SuggestRequest;
    const { receivedMessage, scene, style } = body;

    // 验证输入
    if (!receivedMessage || isEmptyInput(receivedMessage)) {
      return NextResponse.json({ error: "请输入收到的消息" }, { status: 400 });
    }

    if (!scene || !SCENES.includes(scene as Scene)) {
      return NextResponse.json({ error: "无效的场景选项" }, { status: 400 });
    }

    if (!style || !STYLES.includes(style as Style)) {
      return NextResponse.json({ error: "无效的风格选项" }, { status: 400 });
    }

    // 从请求头获取 AI 配置
    const aiConfigHeader = request.headers.get("X-AI-Config");
    if (!aiConfigHeader) {
      return NextResponse.json({ error: "请先配置 AI 模型" }, { status: 400 });
    }

    let config;
    try {
      // 解码可能包含中文字符的 Header 值
      const decodedConfig = decodeURIComponent(aiConfigHeader);
      config = JSON.parse(decodedConfig);
    } catch {
      return NextResponse.json({ error: "AI 配置格式错误" }, { status: 400 });
    }

    const { baseUrl, apiKey, model, modelName } = config;

    if (!baseUrl || !apiKey || !model) {
      return NextResponse.json({ error: "AI 配置不完整" }, { status: 400 });
    }

    // 规范化 Base URL
    const normalizedBaseUrl = baseUrl.endsWith("/")
      ? baseUrl.slice(0, -1)
      : baseUrl;

    // 构建提示词
    const sceneLabels: Record<string, string> = {
      "ai-dialog": "AI对话",
      "work-report": "工作汇报",
      colleague: "同事沟通",
      friend: "朋友聊天",
      leader: "领导沟通",
    };

    const styleLabels: Record<string, string> = {
      professional: "专业正式",
      humorous: "轻松幽默",
      concise: "简洁直接",
      polite: "委婉礼貌",
      friendly: "热情友好",
    };

    const prompt = `你是一个专业的沟通助手。请根据以下要求，为用户提供 3 个不同的回复建议：

场景：${sceneLabels[scene]}
风格：${styleLabels[style]}

收到的消息：
${receivedMessage}

请提供 3 个不同的回复建议，每个建议用 "---" 分隔。直接输出回复内容，不要添加编号或其他前缀。`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s 超时

    // 调用 AI API
    try {
      const response = await fetch(`${normalizedBaseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const status = response.status;
        let errorMessage = "服务暂时不可用，请稍后重试";
        let errorCode = "NETWORK_ERROR";

        if (status === 401 || status === 403) {
          errorMessage = "API Key 无效或已过期";
          errorCode = "AUTH_ERROR";
        } else if (status === 402) {
          errorMessage = "账户余额不足，请充值";
          errorCode = "INSUFFICIENT_QUOTA";
        } else if (status === 429) {
          errorMessage = "请求频率过高或额度已用完";
          errorCode = "RATE_LIMIT";
        } else {
          // 尝试从上游获取具体错误
          try {
            const errorData = await response.json();
            if (errorData.error?.message) {
              errorMessage = errorData.error.message;
            }
          } catch {
            // 解析失败忽略
          }
        }

        return NextResponse.json(
          { error: errorMessage, code: errorCode },
          { status: status >= 400 && status < 600 ? status : 500 }
        );
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content?.trim() || "";

      // 解析回复建议
      let suggestions = content
        .split("---")
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 0);

      // 确保至少有 3 个建议
      while (suggestions.length < 3) {
        suggestions.push(suggestions[0] || "暂无建议");
      }

      // 最多返回 5 个
      suggestions = suggestions.slice(0, 5);

      return NextResponse.json({
        suggestions,
        modelUsed: modelName || model,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return NextResponse.json(
          { error: "请求超时，请检查网络或更换模型", code: "TIMEOUT" },
          { status: 504 }
        );
      }
      throw error;
    }
  } catch (error) {
    console.error("Suggest API error:", error);
    return NextResponse.json(
      { error: "服务器错误，请稍后重试" },
      { status: 500 }
    );
  }
}
