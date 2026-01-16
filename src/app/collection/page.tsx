"use client";

import { useState, useEffect } from "react";
import {
  Copy,
  Trash2,
  Sparkles,
  MessageSquare,
  Star,
  Check,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCollection, useToast } from "@/contexts";
import { SCENE_LABELS, STYLE_LABELS } from "@/lib/constants";
import { PageHeader } from "@/components";

export default function CollectionPage() {
  const { collections, removeCollection } = useCollection();
  const { showSuccess } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    showSuccess("已复制到剪贴板");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (id: string) => {
    removeCollection(id);
    showSuccess("已从收藏中移除");
  };

  const [now, setNow] = useState<number>(0);

  useEffect(() => {
    setNow(Date.now());
    // 每分钟更新一次时间显示
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (timestamp: number) => {
    if (!now) return ""; // 避免 hydration mismatch

    const diff = now - timestamp;

    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)} 天前`;

    return new Date(timestamp).toLocaleDateString("zh-CN", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen pb-24">
      {/* 顶部装饰渐变 */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />

      <div className="relative p-4 md:p-8 max-w-lg md:max-w-6xl mx-auto">
        <PageHeader
          icon={Star}
          title="我的收藏"
          description={
            collections.length > 0
              ? `共 ${collections.length} 条收藏`
              : undefined
          }
        />

        {collections.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="p-4 rounded-full bg-muted/50 mb-4">
              <Inbox className="h-12 w-12 text-muted-foreground/50" />
            </div>
            <p className="text-lg font-medium text-foreground/70">
              暂无收藏内容
            </p>
            <p className="text-sm text-muted-foreground mt-2 max-w-[240px]">
              优化文字或获取回复建议后，点击收藏按钮保存到这里
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {collections.map((item, index) => (
              <div
                key={item.id}
                className="group bg-card border-2 border-border/50 rounded-2xl p-4
                  hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5
                  transition-all duration-300 animate-fade-in flex flex-col h-full"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* 来源标识 */}
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className={`p-1.5 rounded-lg ${
                      item.sourceType === "optimize"
                        ? "bg-primary/10 text-primary"
                        : "bg-blue-500/10 text-blue-500"
                    }`}
                  >
                    {item.sourceType === "optimize" ? (
                      <Sparkles className="h-3.5 w-3.5" />
                    ) : (
                      <MessageSquare className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {item.sourceType === "optimize" ? "文字优化" : "回复建议"}
                  </span>
                  <span className="text-xs text-muted-foreground/60">·</span>
                  <span className="text-xs text-muted-foreground/60">
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                {/* 内容 */}
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90 mb-3">
                  {item.content}
                </p>

                {/* 底部信息和操作 */}
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {SCENE_LABELS[item.scene]}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {STYLE_LABELS[item.style]}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopy(item.id, item.content)}
                      className={`h-8 w-8 rounded-lg transition-all ${
                        copiedId === item.id
                          ? "bg-green-500/10 text-green-600"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent"
                      }`}
                    >
                      {copiedId === item.id ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(item.id)}
                      className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
