// 内存存储作为降级方案
const memoryStorage = new Map<string, string>();

// 检测 localStorage 是否可用
export function isLocalStorageAvailable(): boolean {
  try {
    const test = '__storage_test__';
    if (typeof window === 'undefined') return false;
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

// 获取存储值
export function getStorageItem<T>(key: string): T | null {
  try {
    if (isLocalStorageAvailable()) {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    }
    const item = memoryStorage.get(key);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

// 设置存储值
export function setStorageItem<T>(key: string, value: T): boolean {
  try {
    const serialized = JSON.stringify(value);
    if (isLocalStorageAvailable()) {
      window.localStorage.setItem(key, serialized);
    } else {
      memoryStorage.set(key, serialized);
    }
    return true;
  } catch {
    return false;
  }
}

// 移除存储值
export function removeStorageItem(key: string): boolean {
  try {
    if (isLocalStorageAvailable()) {
      window.localStorage.removeItem(key);
    } else {
      memoryStorage.delete(key);
    }
    return true;
  } catch {
    return false;
  }
}

// 清空内存存储（用于测试）
export function clearMemoryStorage(): void {
  memoryStorage.clear();
}
