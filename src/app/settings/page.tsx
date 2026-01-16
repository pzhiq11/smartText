"use client";

import { useState } from "react";
import {
  Settings,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Cpu,
  ExternalLink,
  Key,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components";
import { useAIConfig, useToast } from "@/contexts";
import type { AIModel } from "@/types";

interface ModelFormData {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
}

const emptyForm: ModelFormData = {
  name: "",
  baseUrl: "",
  apiKey: "",
  model: "",
};

interface ModelFormProps {
  formData: ModelFormData;
  setFormData: (data: ModelFormData) => void;
  onSave: () => void;
  onCancel: () => void;
}

function ModelForm({
  formData,
  setFormData,
  onSave,
  onCancel,
}: ModelFormProps) {
  return (
    <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent border border-primary/20 space-y-4 animate-fade-in">
      <Input
        placeholder="模型名称 (如 DeepSeek)"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        className="h-11 rounded-xl bg-background/80 border-border/50 focus:border-primary/50"
      />
      <Input
        placeholder="API 地址 (如 https://api.deepseek.com/v1)"
        value={formData.baseUrl}
        onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
        className="h-11 rounded-xl bg-background/80 border-border/50 focus:border-primary/50"
      />
      <Input
        placeholder="API Key"
        type="password"
        value={formData.apiKey}
        onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
        className="h-11 rounded-xl bg-background/80 border-border/50 focus:border-primary/50"
      />
      <Input
        placeholder="模型标识 (如 deepseek-chat)"
        value={formData.model}
        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
        className="h-11 rounded-xl bg-background/80 border-border/50 focus:border-primary/50"
      />
      <div className="flex gap-3 pt-1">
        <Button
          size="sm"
          onClick={onSave}
          className="flex-1 h-10 rounded-xl bg-primary hover:bg-primary/90"
        >
          <Check className="h-4 w-4 mr-1.5" />
          保存
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onCancel}
          className="flex-1 h-10 rounded-xl"
        >
          <X className="h-4 w-4 mr-1.5" />
          取消
        </Button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const {
    models,
    currentModel,
    setCurrentModel,
    addModel,
    updateModel,
    removeModel,
  } = useAIConfig();
  const { showSuccess, showError } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<ModelFormData>(emptyForm);

  const handleEdit = (model: AIModel) => {
    setEditingId(model.id);
    setFormData({
      name: model.name,
      baseUrl: model.baseUrl,
      apiKey: model.apiKey,
      model: model.model,
    });
    setIsAdding(false);
  };

  const handleAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsAdding(false);
    setFormData(emptyForm);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      showError("请输入模型名称");
      return;
    }
    if (!formData.baseUrl.trim()) {
      showError("请输入 API 地址");
      return;
    }
    if (!formData.model.trim()) {
      showError("请输入模型标识");
      return;
    }

    if (isAdding) {
      addModel({
        name: formData.name.trim(),
        baseUrl: formData.baseUrl.trim(),
        apiKey: formData.apiKey.trim(),
        model: formData.model.trim(),
        enabled: true,
      });
      showSuccess("模型添加成功");
    } else if (editingId) {
      updateModel(editingId, {
        name: formData.name.trim(),
        baseUrl: formData.baseUrl.trim(),
        apiKey: formData.apiKey.trim(),
        model: formData.model.trim(),
      });
      showSuccess("模型更新成功");
    }

    handleCancel();
  };

  const handleDelete = (id: string) => {
    const success = removeModel(id);
    if (success) {
      showSuccess("模型已删除");
    } else {
      showError("无法删除最后一个模型");
    }
  };

  const handleSelect = (id: string) => {
    setCurrentModel(id);
    showSuccess("已切换模型");
  };

  return (
    <div className="min-h-screen pb-24">
      {/* 顶部装饰渐变 */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />

      <div className="relative p-4 md:p-8 max-w-lg md:max-w-4xl mx-auto">
        <PageHeader
          icon={Settings}
          title="设置"
          description="管理 AI 模型和应用配置"
        />

        {/* AI 模型配置卡片 */}
        <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-gradient-to-r from-primary/5 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-primary" />
                <h2 className="font-semibold">AI 模型配置</h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleAdd}
                className="h-9 rounded-xl border-primary/30 text-primary hover:bg-primary/10"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                添加模型
              </Button>
            </div>
          </div>

          <div className="p-4 space-y-3">
            {isAdding && (
              <ModelForm
                formData={formData}
                setFormData={setFormData}
                onSave={handleSave}
                onCancel={handleCancel}
              />
            )}

            {models.map((model, index) => (
              <div
                key={model.id}
                className={`group relative p-4 rounded-2xl border transition-all duration-200 animate-fade-in ${
                  currentModel?.id === model.id
                    ? "border-primary/50 bg-primary/5 shadow-sm"
                    : "border-border/50 hover:border-border hover:bg-muted/30"
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {editingId === model.id ? (
                  <ModelForm
                    formData={formData}
                    setFormData={setFormData}
                    onSave={handleSave}
                    onCancel={handleCancel}
                  />
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="flex-1 cursor-pointer min-w-0"
                      onClick={() => handleSelect(model.id)}
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground">
                          {model.name}
                        </span>
                        {currentModel?.id === model.id && (
                          <span className="inline-flex items-center gap-1 text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                            <Zap className="h-3 w-3" />
                            当前使用
                          </span>
                        )}
                        {model.isDefault && (
                          <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                            内置
                          </span>
                        )}
                        {!model.apiKey && (
                          <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full">
                            <Key className="h-3 w-3" />
                            需配置
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1.5 truncate">
                        {model.model}
                      </p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                        onClick={() => handleEdit(model)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {!model.isDefault && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(model.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 获取 API Key 帮助卡片 */}
        <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-muted/50 to-transparent border">
          <div className="flex items-center gap-2 mb-3">
            <Key className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-medium text-sm">获取 API Key</h3>
          </div>
          <div className="space-y-2">
            <a
              href="https://platform.deepseek.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-background/60 hover:bg-background transition-colors group"
            >
              <span className="text-sm">DeepSeek 开放平台</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
            <a
              href="https://dashscope.console.aliyun.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-background/60 hover:bg-background transition-colors group"
            >
              <span className="text-sm">阿里云百炼 (通义千问)</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            💡 提示：应用已内置免费模型，配置自己的 API Key 可获得更稳定的服务
          </p>
        </div>
      </div>
    </div>
  );
}
