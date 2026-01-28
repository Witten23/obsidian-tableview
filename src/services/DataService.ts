import { App, TFile } from 'obsidian';
import { TableData, SortConfig, FilterConfig, GroupConfig, FilterOperator } from '../types/table';
import { MarkdownTableParser } from '../parser/MarkdownTableParser';
import { ColumnTypeInference } from '../parser/ColumnTypeInference';
import { tableDataCache } from './CacheService';
import { performanceMonitor } from '../utils/performance';

/**
 * 数据服务
 */
export class DataService {
  private app: App;
  private parser: MarkdownTableParser;
  private typeInference: ColumnTypeInference;
  private enableCache: boolean;

  constructor(app: App, enableCache: boolean = true) {
    this.app = app;
    this.parser = new MarkdownTableParser();
    this.typeInference = new ColumnTypeInference();
    this.enableCache = enableCache;
  }

  /**
   * 从文件加载表格数据
   * @param filePath 文件路径
   * @param tableContent 可选的嵌入表格内容，如果提供则直接解析，否则从文件中提取
   */
  async loadTableData(filePath: string, tableContent?: string): Promise<TableData> {
    return await performanceMonitor.measure(`loadTableData:${filePath}`, async () => {
      // 尝试从缓存获取
      if (this.enableCache) {
        const cached = tableDataCache.get(filePath, tableContent);
        if (cached) {
          console.log('Cache hit for:', filePath);
          return cached;
        }
      }

      let tableData: TableData;

      if (tableContent) {
        // 如果提供了表格内容，直接解析
        tableData = this.parser.parse(tableContent, filePath);
      } else {
        // 否则从文件中提取
        const file = this.app.vault.getAbstractFileByPath(filePath);

        if (!file || !(file instanceof TFile)) {
          throw new Error(`File not found: ${filePath}`);
        }

        const content = await this.app.vault.read(file);
        tableData = this.extractTableFromContent(content, filePath);
      }

      // 推断列类型
      performanceMonitor.measureSync('inferTypes', () => {
        this.typeInference.inferTypes(tableData);
      });

      // 存入缓存
      if (this.enableCache) {
        tableDataCache.set(filePath, tableData, tableContent);
        console.log('Cached table data for:', filePath);
      }

      return tableData;
    });
  }

  /**
   * 从内容提取表格
   */
  private extractTableFromContent(content: string, filePath: string): TableData {
    // 查找 Markdown 表格
    const tableRegex = /^\|.+\|$/gm;
    const matches = content.match(tableRegex);

    if (!matches || matches.length === 0) {
      throw new Error('No table found in file');
    }

    // 解析第一个表格
    const tableMarkdown = matches.join('\n');
    return this.parser.parse(tableMarkdown, filePath);
  }

  /**
   * 保存表格数据回文件
   */
  async saveTableData(tableData: TableData): Promise<void> {
    const file = this.app.vault.getAbstractFileByPath(tableData.metadata.sourceFile);

    if (!file || !(file instanceof TFile)) {
      throw new Error(`File not found: ${tableData.metadata.sourceFile}`);
    }

    const content = await this.app.vault.read(file);
    const newTableMarkdown = this.parser.toMarkdown(tableData);

    // 替换原表格 - 匹配完整的表格块（连续的管道符行）
    const tableRegex = /(^\|.+\|\s*\n)+/gm;
    const newContent = content.replace(tableRegex, newTableMarkdown + '\n');

    // 先更新缓存，确保重建时能命中
    // 用两个 key 存储：精确匹配(带 tableContent) + 兜底(仅 filePath)
    if (this.enableCache) {
      tableDataCache.set(tableData.metadata.sourceFile, tableData, newTableMarkdown);
      tableDataCache.set(tableData.metadata.sourceFile, tableData); // 兜底 key
    }

    await this.app.vault.modify(file, newContent);
    tableData.metadata.updatedAt = new Date();
  }

  /**
   * 应用排序
   */
  applySorting(tableData: TableData, sortConfigs: SortConfig[]): TableData {
    if (sortConfigs.length === 0) return tableData;

    const sorted = { ...tableData };
    sorted.rows = [...tableData.rows].sort((a, b) => {
      for (const config of sortConfigs) {
        const aVal = a.cells[config.columnId];
        const bVal = b.cells[config.columnId];
        const comparison = this.compareValues(aVal, bVal);

        if (comparison !== 0) {
          return config.direction === 'asc' ? comparison : -comparison;
        }
      }
      return 0;
    });

    return sorted;
  }

  /**
   * 比较两个值
   */
  private compareValues(a: any, b: any): number {
    if (a === null || a === undefined) return 1;
    if (b === null || b === undefined) return -1;

    if (a instanceof Date && b instanceof Date) {
      return a.getTime() - b.getTime();
    }

    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }

    return String(a).localeCompare(String(b));
  }

  /**
   * 应用筛选
   */
  applyFiltering(tableData: TableData, filterConfigs: FilterConfig[]): TableData {
    if (filterConfigs.length === 0) return tableData;

    const filtered = { ...tableData };
    filtered.rows = tableData.rows.filter(row => {
      return filterConfigs.every(config =>
        this.matchesFilter(row.cells[config.columnId], config)
      );
    });

    return filtered;
  }

  /**
   * 检查值是否匹配筛选条件
   */
  private matchesFilter(value: any, config: FilterConfig): boolean {
    const { operator, value: filterValue } = config;

    switch (operator) {
      case FilterOperator.EQUALS:
        return value === filterValue;
      case FilterOperator.NOT_EQUALS:
        return value !== filterValue;
      case FilterOperator.CONTAINS:
        return String(value).includes(String(filterValue));
      case FilterOperator.NOT_CONTAINS:
        return !String(value).includes(String(filterValue));
      case FilterOperator.STARTS_WITH:
        return String(value).startsWith(String(filterValue));
      case FilterOperator.ENDS_WITH:
        return String(value).endsWith(String(filterValue));
      case FilterOperator.GREATER_THAN:
        return Number(value) > Number(filterValue);
      case FilterOperator.LESS_THAN:
        return Number(value) < Number(filterValue);
      case FilterOperator.IS_EMPTY:
        return !value;
      case FilterOperator.IS_NOT_EMPTY:
        return !!value;
      default:
        return true;
    }
  }
}
