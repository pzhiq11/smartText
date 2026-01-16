"use client";

import { Textarea } from "@/components/ui/textarea";

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
}

export function TextInput({
  value,
  onChange,
  placeholder,
  maxLength = 2000,
  disabled = false,
  className,
}: TextInputProps) {
  const percentage = (value.length / maxLength) * 100;

  return (
    <div className="relative group">
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        className={`min-h-[140px] resize-none pr-4 pb-8 text-base leading-relaxed 
          bg-card border-2 border-border/50 rounded-2xl
          focus:border-primary/50 focus:ring-2 focus:ring-primary/20
          transition-all duration-200 placeholder:text-muted-foreground/60 ${
            className || ""
          }`}
      />
      <div className="absolute bottom-3 right-3 flex items-center gap-2">
        <div className="h-1.5 w-16 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary/60 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <span
          className={`text-xs font-medium transition-colors ${
            percentage > 90 ? "text-destructive" : "text-muted-foreground"
          }`}
        >
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  );
}
