"use client";

import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  TextInput,
  SceneStyleSelector,
  ResultCard,
  LoadingCard,
  PageHeader,
} from "@/components";
import { useAIConfig, useCollection, useToast } from "@/contexts";
import { isEmptyInput } from "@/lib/validation";
import type { Scene, Style } from "@/types";
import { DEFAULT_PREFERENCES } from "@/lib/constants";

export default function SuggestPage() {
  const [message, setMessage] = useState("");
  const [scene, setScene] = useState<Scene>(DEFAULT_PREFERENCES.defaultScene);
  const [style, setStyle] = useState<Style>(DEFAULT_PREFERENCES.defaultStyle);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [modelUsed, setModelUsed] = useState<string>("");

  const { currentModel } = useAIConfig();
  const { addCollection, isCollected } = useCollection();
  const { showSuccess, showError } = useToast();

  const handleSuggest = async () => {
    if (isEmptyInput(message)) {
      showError("请输入收到的消息");
      return;
    }

    if (!currentModel || !currentModel.apiKey) {
      showError("请先在设置中配置 AI 模型的 API Key");
      return;
    }

    setLoading(true);
    setSuggestions([]);

    try {
      const response = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-AI-Config": encodeURIComponent(
            JSON.stringify({
              baseUrl: currentModel.baseUrl,
              apiKey: currentModel.apiKey,
              model: currentModel.model,
              modelName: currentModel.name,
            })
          ),
        },
        body: JSON.stringify({ receivedMessage: message, scene, style }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "获取建议失败");
      }

      setSuggestions(data.suggestions);
      setModelUsed(data.modelUsed);
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "获取建议失败，请稍后重试"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (content: string) => {
    await navigator.clipboard.writeText(content);
    showSuccess("已复制到剪贴板");
  };

  const handleCollect = (content: string) => {
    if (isCollected(content)) {
      showError("该内容已在收藏中");
      return;
    }
    addCollection({
      content,
      sourceType: "suggest",
      scene,
      style,
    });
    showSuccess("已添加到收藏");
  };

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      {/* 顶部装饰渐变 */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />

      <div className="relative p-4 md:p-8 max-w-lg md:max-w-6xl mx-auto">
        <PageHeader
          icon={MessageSquare}
          title="回复建议"
          description="不知道怎么回复？AI 帮你想"
        />

        <div className="grid md:grid-cols-2 gap-6 md:gap-12 mt-6">
          {/* 左侧输入区 */}
          <div className="space-y-5">
            <TextInput
              value={message}
              onChange={setMessage}
              placeholder="粘贴收到的消息，比如：&#10;• 老板发来的工作安排&#10;• 同事的问题咨询&#10;• 朋友的聊天消息"
              disabled={loading}
              className="md:min-h-[200px]"
            />

            <SceneStyleSelector
              scene={scene}
              style={style}
              onSceneChange={setScene}
              onStyleChange={setStyle}
              disabled={loading}
            />

            <Button
              onClick={handleSuggest}
              disabled={loading || isEmptyInput(message)}
              className="w-full h-12 rounded-xl text-base font-medium
                bg-gradient-to-r from-blue-600 to-blue-500
                hover:from-blue-500 hover:to-blue-400
                shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30
                transition-all duration-300 disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 animate-pulse-soft" />
                  生成建议中...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  获取回复建议
                </span>
              )}
            </Button>
          </div>

          {/* 右侧结果区 */}
          <div className="space-y-3">
            {loading && (
              <div className="space-y-3">
                <LoadingCard />
                <LoadingCard />
                <LoadingCard />
              </div>
            )}

            {suggestions.length > 0 && !loading && (
              <div className="space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-foreground/80">
                    为你生成了 {suggestions.length} 个回复建议
                  </h2>
                  {modelUsed && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      {modelUsed}
                    </span>
                  )}
                </div>
                {suggestions.map((suggestion, index) => (
                  <ResultCard
                    key={index}
                    content={suggestion}
                    onCopy={() => handleCopy(suggestion)}
                    onCollect={() => handleCollect(suggestion)}
                    isCollected={isCollected(suggestion)}
                    index={index}
                  />
                ))}
              </div>
            )}

            {suggestions.length === 0 && !loading && (
              <div className="hidden md:flex h-full min-h-[300px] border-2 border-dashed border-muted rounded-2xl items-center justify-center text-muted-foreground/50 flex-col gap-4">
                <div className="p-4 bg-muted/30 rounded-full">
                  <MessageSquare className="h-8 w-8" />
                </div>
                <p>回复建议将在这里显示</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
