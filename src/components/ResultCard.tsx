'use client';

import { Copy, Star, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface ResultCardProps {
  content: string;
  onCopy: () => void;
  onCollect: () => void;
  isCollected?: boolean;
  index?: number;
}

export function ResultCard({
  content,
  onCopy,
  onCollect,
  isCollected = false,
  index = 0,
}: ResultCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="group relative bg-card border-2 border-border/50 rounded-2xl p-4 
        hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5
        transition-all duration-300 animate-fade-in"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* 装饰性渐变 */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
          {content}
        </p>
        
        <div className="flex justify-end gap-1 mt-4 pt-3 border-t border-border/50">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className={`rounded-xl px-3 transition-all duration-200 ${
              copied 
                ? 'bg-green-500/10 text-green-600 hover:bg-green-500/20' 
                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-1.5" />
                已复制
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-1.5" />
                复制
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCollect}
            className={`rounded-xl px-3 transition-all duration-200 ${
              isCollected 
                ? 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/20' 
                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            }`}
          >
            <Star className={`h-4 w-4 mr-1.5 ${isCollected ? 'fill-current' : ''}`} />
            {isCollected ? '已收藏' : '收藏'}
          </Button>
        </div>
      </div>
    </div>
  );
}
