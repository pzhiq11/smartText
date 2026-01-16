import type { CollectionItem, Scene, Style } from '@/types';
import { getStorageItem, setStorageItem } from './storage';
import { STORAGE_KEYS } from './constants';

// 生成唯一 ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * 收藏服务类
 */
export class CollectionService {
  private storageKey = STORAGE_KEYS.COLLECTIONS;

  /**
   * 获取所有收藏项
   */
  getAll(): CollectionItem[] {
    return getStorageItem<CollectionItem[]>(this.storageKey) || [];
  }

  /**
   * 添加收藏项
   */
  add(item: {
    content: string;
    sourceType: 'optimize' | 'suggest';
    scene: Scene;
    style: Style;
  }): CollectionItem {
    const collections = this.getAll();
    const newItem: CollectionItem = {
      id: generateId(),
      content: item.content,
      sourceType: item.sourceType,
      scene: item.scene,
      style: item.style,
      createdAt: Date.now(),
    };
    collections.unshift(newItem);
    setStorageItem(this.storageKey, collections);
    return newItem;
  }

  /**
   * 删除收藏项
   */
  remove(id: string): boolean {
    const collections = this.getAll();
    const index = collections.findIndex((item) => item.id === id);
    if (index === -1) return false;
    collections.splice(index, 1);
    setStorageItem(this.storageKey, collections);
    return true;
  }

  /**
   * 检查内容是否已收藏
   */
  exists(content: string): boolean {
    const collections = this.getAll();
    return collections.some((item) => item.content === content);
  }

  /**
   * 根据 ID 获取收藏项
   */
  getById(id: string): CollectionItem | undefined {
    const collections = this.getAll();
    return collections.find((item) => item.id === id);
  }

  /**
   * 清空所有收藏
   */
  clear(): void {
    setStorageItem(this.storageKey, []);
  }
}

// 导出单例实例
export const collectionService = new CollectionService();
