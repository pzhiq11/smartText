'use client';

import { AIConfigProvider, CollectionProvider, ToastProvider } from '@/contexts';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AIConfigProvider>
        <CollectionProvider>{children}</CollectionProvider>
      </AIConfigProvider>
    </ToastProvider>
  );
}
