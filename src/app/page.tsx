"use client";

import { useState } from "react";
import { Sparkles, Wand2 } from "lucide-react";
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

export default function OptimizePage() {
  const [text, setText] = useState("");
  const [scene, setScene] = useState<Scene>(DEFAULT_PREFERENCES.defaultScene);
  const [style, setStyle] = useState<Style>(DEFAULT_PREFERENCES.defaultStyle);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [modelUsed, setModelUsed] = useState<string>("");

  const { currentModel } = useAIConfig();
  const { addCollection, isCollected } = useCollection();
  const { showSuccess, showError } = useToast();

  const handleOptimize = async () => {
    if (isEmptyInput(text)) {
      showError("请输入需要优化的文字");
      return;
    }

    if (!currentModel || !currentModel.apiKey) {
      showError("请先在设置中配置 AI 模型的 API Key");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/ai/optimize", {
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
        body: JSON.stringify({ text, scene, style }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "优化失败");
      }

      setResult(data.optimizedText);
      setModelUsed(data.modelUsed);
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "优化失败，请稍后重试"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result) {
      await navigator.clipboard.writeText(result);
      showSuccess("已复制到剪贴板");
    }
  };

  const handleCollect = () => {
    if (result) {
      if (isCollected(result)) {
        showError("该内容已在收藏中");
        return;
      }
      addCollection({
        content: result,
        sourceType: "optimize",
        scene,
        style,
      });
      showSuccess("已添加到收藏");
    }
  };

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      {/* 顶部装饰渐变 */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

      <div className="relative p-4 md:p-8 max-w-lg md:max-w-6xl mx-auto">
        <PageHeader
          icon={Sparkles}
          title="文字优化"
          description="让你的表达更清晰、更专业"
        />

        <div className="grid md:grid-cols-2 gap-6 md:gap-12 mt-6">
          {/* 左侧输入区 */}
          <div className="space-y-5">
            <TextInput
              value={text}
              onChange={setText}
              placeholder="输入需要优化的文字，比如：&#10;• 与 AI 对话的提示词&#10;• 发给同事的消息&#10;• 工作汇报内容"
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
              onClick={handleOptimize}
              disabled={loading || isEmptyInput(text)}
              className="w-full h-12 rounded-xl text-base font-medium
                bg-gradient-to-r from-primary to-primary/80
                hover:from-primary/90 hover:to-primary/70
                shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30
                transition-all duration-300 disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 animate-pulse-soft" />
                  AI 优化中...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Wand2 className="h-5 w-5" />
                  开始优化
                </span>
              )}
            </Button>
          </div>

          {/* 右侧结果区 */}
          <div className="space-y-3">
            {loading && <LoadingCard />}

            {result && !loading && (
              <div className="space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-foreground/80">
                    优化结果
                  </h2>
                  {modelUsed && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      {modelUsed}
                    </span>
                  )}
                </div>
                <ResultCard
                  content={result}
                  onCopy={handleCopy}
                  onCollect={handleCollect}
                  isCollected={isCollected(result)}
                />
              </div>
            )}

            {!result && !loading && (
              <div className="hidden md:flex h-full min-h-[300px] border-2 border-dashed border-muted rounded-2xl items-center justify-center text-muted-foreground/50 flex-col gap-4">
                <div className="p-4 bg-muted/30 rounded-full">
                  <Wand2 className="h-8 w-8" />
                </div>
                <p>优化结果将在这里显示</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
