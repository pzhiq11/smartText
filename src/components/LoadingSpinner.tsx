'use client';

import { Loader2, Sparkles } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  variant?: 'default' | 'sparkle';
}

export function LoadingSpinner({ size = 'md', text, variant = 'default' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  if (variant === 'sparkle') {
    return (
      <div className="flex items-center justify-center gap-2">
        <Sparkles className={`${sizeClasses[size]} text-primary animate-pulse-soft`} />
        {text && <span className="text-sm text-muted-foreground">{text}</span>}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2">
      <Loader2 className={`${sizeClasses[size]} animate-spin text-primary`} />
      {text && <span className="text-sm text-muted-foreground">{text}</span>}
    </div>
  );
}

export function LoadingCard() {
  return (
    <div className="bg-card border-2 border-border/50 rounded-2xl p-6 animate-pulse">
      <div className="flex items-center justify-center gap-3">
        <div className="relative">
          <div className="h-8 w-8 rounded-full bg-primary/20" />
          <Sparkles className="absolute inset-0 m-auto h-4 w-4 text-primary animate-pulse-soft" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-24 bg-muted rounded-full" />
          <div className="h-2 w-16 bg-muted/60 rounded-full" />
        </div>
      </div>
    </div>
  );
}
