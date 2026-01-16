'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Scene, Style } from '@/types';
import { SCENES, STYLES, SCENE_LABELS, STYLE_LABELS } from '@/lib/constants';
import { MessageCircle, Palette } from 'lucide-react';

interface SceneStyleSelectorProps {
  scene: Scene;
  style: Style;
  onSceneChange: (scene: Scene) => void;
  onStyleChange: (style: Style) => void;
  disabled?: boolean;
}

export function SceneStyleSelector({
  scene,
  style,
  onSceneChange,
  onStyleChange,
  disabled = false,
}: SceneStyleSelectorProps) {
  return (
    <div className="flex gap-3">
      <div className="flex-1 space-y-2">
        <label className="flex items-center gap-1.5 text-sm font-medium text-foreground/80">
          <MessageCircle className="h-3.5 w-3.5" />
          场景
        </label>
        <Select
          value={scene}
          onValueChange={(value) => onSceneChange(value as Scene)}
          disabled={disabled}
        >
          <SelectTrigger className="h-11 rounded-xl border-2 border-border/50 bg-card hover:border-primary/30 transition-colors">
            <SelectValue placeholder="选择场景" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {SCENES.map((s) => (
              <SelectItem key={s} value={s} className="rounded-lg">
                {SCENE_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 space-y-2">
        <label className="flex items-center gap-1.5 text-sm font-medium text-foreground/80">
          <Palette className="h-3.5 w-3.5" />
          风格
        </label>
        <Select
          value={style}
          onValueChange={(value) => onStyleChange(value as Style)}
          disabled={disabled}
        >
          <SelectTrigger className="h-11 rounded-xl border-2 border-border/50 bg-card hover:border-primary/30 transition-colors">
            <SelectValue placeholder="选择风格" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {STYLES.map((s) => (
              <SelectItem key={s} value={s} className="rounded-lg">
                {STYLE_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
