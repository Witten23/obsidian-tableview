/**
 * 性能指标接口
 */
export interface PerformanceMetrics {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  memory?: {
    used: number;
    total: number;
  };
}

/**
 * 性能监控服务
 */
export class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics>;
  private enabled: boolean;

  constructor(enabled: boolean = true) {
    this.metrics = new Map();
    this.enabled = enabled;
  }

  /**
   * 开始监控
   */
  start(name: string): void {
    if (!this.enabled) return;

    const metric: PerformanceMetrics = {
      name,
      startTime: performance.now(),
    };

    // 记录内存使用情况 (如果支持)
    // @ts-ignore - performance.memory is not standard but exists in Chrome
    if (typeof performance !== 'undefined' && performance.memory) {
      // @ts-ignore
      metric.memory = {
        // @ts-ignore
        used: performance.memory.usedJSHeapSize,
        // @ts-ignore
        total: performance.memory.totalJSHeapSize,
      };
    }

    this.metrics.set(name, metric);
  }

  /**
   * 结束监控
   */
  end(name: string): PerformanceMetrics | null {
    if (!this.enabled) return null;

    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`Performance metric "${name}" not found`);
      return null;
    }

    metric.endTime = performance.now();
    metric.duration = metric.endTime - metric.startTime;

    // 输出到控制台
    console.log(
      `[Performance] ${name}: ${metric.duration.toFixed(2)}ms`,
      metric.memory ? `Memory: ${this.formatBytes(metric.memory.used)}` : ''
    );

    return metric;
  }

  /**
   * 测量异步操作
   */
  async measure<T>(name: string, fn: () => Promise<T>): Promise<T> {
    if (!this.enabled) {
      return await fn();
    }

    this.start(name);
    try {
      const result = await fn();
      this.end(name);
      return result;
    } catch (error) {
      this.end(name);
      throw error;
    }
  }

  /**
   * 测量同步操作
   */
  measureSync<T>(name: string, fn: () => T): T {
    if (!this.enabled) {
      return fn();
    }

    this.start(name);
    try {
      const result = fn();
      this.end(name);
      return result;
    } catch (error) {
      this.end(name);
      throw error;
    }
  }

  /**
   * 获取所有指标
   */
  getMetrics(): PerformanceMetrics[] {
    return Array.from(this.metrics.values());
  }

  /**
   * 获取特定指标
   */
  getMetric(name: string): PerformanceMetrics | null {
    return this.metrics.get(name) || null;
  }

  /**
   * 清除所有指标
   */
  clear(): void {
    this.metrics.clear();
  }

  /**
   * 清除特定指标
   */
  clearMetric(name: string): boolean {
    return this.metrics.delete(name);
  }

  /**
   * 获取统计信息
   */
  getStats(): {
    total: number;
    avgDuration: number;
    minDuration: number;
    maxDuration: number;
  } {
    const metrics = Array.from(this.metrics.values()).filter(m => m.duration !== undefined);

    if (metrics.length === 0) {
      return {
        total: 0,
        avgDuration: 0,
        minDuration: 0,
        maxDuration: 0,
      };
    }

    const durations = metrics.map(m => m.duration!);
    const total = metrics.length;
    const sum = durations.reduce((a, b) => a + b, 0);
    const avg = sum / total;
    const min = Math.min(...durations);
    const max = Math.max(...durations);

    return {
      total,
      avgDuration: avg,
      minDuration: min,
      maxDuration: max,
    };
  }

  /**
   * 启用/禁用监控
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * 格式化字节数
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }
}

// 导出全局单例
export const performanceMonitor = new PerformanceMonitor(true);
