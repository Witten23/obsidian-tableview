import { TableData } from '../types/table';

/**
 * 缓存项接口
 */
interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

/**
 * 缓存配置
 */
interface CacheConfig {
  ttl?: number;          // 缓存过期时间(毫秒), 默认 5 分钟
  maxSize?: number;      // 最大缓存条目数, 默认 50
  enableCompression?: boolean;  // 是否启用压缩, 默认 false
}

/**
 * 数据缓存服务
 * 提供数据缓存、过期管理、LRU 淘汰策略
 */
export class CacheService {
  private cache: Map<string, CacheItem<any>>;
  private accessOrder: string[];
  private config: Required<CacheConfig>;

  constructor(config: CacheConfig = {}) {
    this.cache = new Map();
    this.accessOrder = [];
    this.config = {
      ttl: config.ttl || 5 * 60 * 1000,  // 5 分钟
      maxSize: config.maxSize || 50,
      enableCompression: config.enableCompression || false,
    };
  }

  /**
   * 获取缓存数据
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);

    if (!item) {
      return null;
    }

    // 检查是否过期
    if (Date.now() > item.expiresAt) {
      this.delete(key);
      return null;
    }

    // 更新访问顺序 (LRU)
    this.updateAccessOrder(key);

    return item.data as T;
  }

  /**
   * 设置缓存数据
   */
  set<T>(key: string, data: T, ttl?: number): void {
    const expiresAt = Date.now() + (ttl || this.config.ttl);

    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      expiresAt,
    };

    // 如果缓存已满,删除最少使用的项
    if (this.cache.size >= this.config.maxSize && !this.cache.has(key)) {
      this.evictLRU();
    }

    this.cache.set(key, item);
    this.updateAccessOrder(key);
  }

  /**
   * 删除缓存数据
   */
  delete(key: string): boolean {
    this.removeFromAccessOrder(key);
    return this.cache.delete(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
    this.accessOrder = [];
  }

  /**
   * 获取缓存大小
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * 检查缓存是否存在
   */
  has(key: string): boolean {
    const item = this.cache.get(key);
    if (!item) return false;

    // 检查是否过期
    if (Date.now() > item.expiresAt) {
      this.delete(key);
      return false;
    }

    return true;
  }

  /**
   * 获取所有缓存键
   */
  keys(): string[] {
    // 过滤已过期的键
    const now = Date.now();
    const validKeys: string[] = [];

    this.cache.forEach((item, key) => {
      if (now <= item.expiresAt) {
        validKeys.push(key);
      } else {
        this.delete(key);
      }
    });

    return validKeys;
  }

  /**
   * 清理过期缓存
   */
  cleanExpired(): number {
    const now = Date.now();
    let cleaned = 0;

    this.cache.forEach((item, key) => {
      if (now > item.expiresAt) {
        this.delete(key);
        cleaned++;
      }
    });

    return cleaned;
  }

  /**
   * 获取缓存统计信息
   */
  getStats(): {
    size: number;
    maxSize: number;
    ttl: number;
    oldestEntry: number | null;
    newestEntry: number | null;
  } {
    let oldest: number | null = null;
    let newest: number | null = null;

    this.cache.forEach(item => {
      if (oldest === null || item.timestamp < oldest) {
        oldest = item.timestamp;
      }
      if (newest === null || item.timestamp > newest) {
        newest = item.timestamp;
      }
    });

    return {
      size: this.cache.size,
      maxSize: this.config.maxSize,
      ttl: this.config.ttl,
      oldestEntry: oldest,
      newestEntry: newest,
    };
  }

  /**
   * 更新访问顺序
   */
  private updateAccessOrder(key: string): void {
    // 移除旧位置
    this.removeFromAccessOrder(key);
    // 添加到末尾 (最近使用)
    this.accessOrder.push(key);
  }

  /**
   * 从访问顺序中移除
   */
  private removeFromAccessOrder(key: string): void {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
  }

  /**
   * 淘汰最少使用的项 (LRU)
   */
  private evictLRU(): void {
    if (this.accessOrder.length === 0) return;

    // 获取最少使用的键 (第一个)
    const lruKey = this.accessOrder[0];
    this.delete(lruKey);
  }
}

/**
 * 表格数据缓存服务
 */
export class TableDataCache {
  private cache: CacheService;

  constructor() {
    this.cache = new CacheService({
      ttl: 10 * 60 * 1000,  // 10 分钟
      maxSize: 20,          // 最多缓存 20 个表格
    });
  }

  /**
   * 生成缓存键
   */
  private generateKey(filePath: string, tableContent?: string): string {
    if (tableContent) {
      // 使用表格内容的哈希作为键的一部分
      const hash = this.simpleHash(tableContent);
      return `table:${filePath}:${hash}`;
    }
    return `table:${filePath}`;
  }

  /**
   * 简单哈希函数
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * 获取缓存的表格数据
   */
  get(filePath: string, tableContent?: string): TableData | null {
    const key = this.generateKey(filePath, tableContent);
    return this.cache.get<TableData>(key);
  }

  /**
   * 设置表格数据缓存
   */
  set(filePath: string, data: TableData, tableContent?: string): void {
    const key = this.generateKey(filePath, tableContent);
    this.cache.set(key, data);
  }

  /**
   * 删除表格数据缓存
   */
  delete(filePath: string, tableContent?: string): boolean {
    const key = this.generateKey(filePath, tableContent);
    return this.cache.delete(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * 获取缓存统计
   */
  getStats() {
    return this.cache.getStats();
  }

  /**
   * 清理过期缓存
   */
  cleanExpired(): number {
    return this.cache.cleanExpired();
  }
}

// 导出全局单例
export const tableDataCache = new TableDataCache();

// 滚动位置缓存（用于保存编辑后恢复滚动位置）
export const scrollPositionCache = new Map<string, number>();
