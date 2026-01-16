'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { CollectionItem, Scene, Style } from '@/types';
import { getStorageItem, setStorageItem } from '@/lib/storage';
import { STORAGE_KEYS } from '@/lib/constants';

interface CollectionContextType {
  collections: CollectionItem[];
  addCollection: (item: {
    content: string;
    sourceType: 'optimize' | 'suggest';
    scene: Scene;
    style: Style;
  }) => CollectionItem;
  removeCollection: (id: string) => void;
  isCollected: (content: string) => boolean;
}

const CollectionContext = createContext<CollectionContextType | undefined>(undefined);

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function CollectionProvider({ children }: { children: React.ReactNode }) {
  const [collections, setCollections] = useState<CollectionItem[]>([]);

  // 从 localStorage 加载收藏
  useEffect(() => {
    const stored = getStorageItem<CollectionItem[]>(STORAGE_KEYS.COLLECTIONS);
    if (stored) {
      setCollections(stored);
    }
  }, []);

  // 保存收藏到 localStorage
  const saveCollections = useCallback((items: CollectionItem[]) => {
    setCollections(items);
    setStorageItem(STORAGE_KEYS.COLLECTIONS, items);
  }, []);

  const addCollection = useCallback((item: {
    content: string;
    sourceType: 'optimize' | 'suggest';
    scene: Scene;
    style: Style;
  }): CollectionItem => {
    const newItem: CollectionItem = {
      id: generateId(),
      content: item.content,
      sourceType: item.sourceType,
      scene: item.scene,
      style: item.style,
      createdAt: Date.now(),
    };
    const newCollections = [newItem, ...collections];
    saveCollections(newCollections);
    return newItem;
  }, [collections, saveCollections]);

  const removeCollection = useCallback((id: string) => {
    const newCollections = collections.filter((item) => item.id !== id);
    saveCollections(newCollections);
  }, [collections, saveCollections]);

  const isCollected = useCallback((content: string): boolean => {
    return collections.some((item) => item.content === content);
  }, [collections]);

  return (
    <CollectionContext.Provider
      value={{
        collections,
        addCollection,
        removeCollection,
        isCollected,
      }}
    >
      {children}
    </CollectionContext.Provider>
  );
}

export function useCollection() {
  const context = useContext(CollectionContext);
  if (!context) {
    throw new Error('useCollection must be used within CollectionProvider');
  }
  return context;
}
