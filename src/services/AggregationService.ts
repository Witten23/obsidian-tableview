import { CellValue, ColumnType, Row, Column } from '../types/table';

/**
 * 聚合类型枚举
 */
export enum AggregationType {
  COUNT = 'count',
  SUM = 'sum',
  AVERAGE = 'average',
  MIN = 'min',
  MAX = 'max',
  MEDIAN = 'median',
  COUNT_UNIQUE = 'count_unique',
  COUNT_EMPTY = 'count_empty',
  COUNT_NON_EMPTY = 'count_non_empty',
}

/**
 * 聚合结果接口
 */
export interface AggregationResult {
  type: AggregationType;
  value: number | string | null;
  formattedValue: string;
}

/**
 * 列聚合结果接口
 */
export interface ColumnAggregation {
  columnId: string;
  columnName: string;
  columnType: ColumnType;
  results: AggregationResult[];
}

/**
 * 聚合计算服务
 */
export class AggregationService {
  /**
   * 计算列的聚合值
   */
  static calculateColumnAggregation(
    rows: Row[],
    column: Column,
    aggregationTypes: AggregationType[]
  ): ColumnAggregation {
    const values = rows.map(row => row.cells[column.id]);
    const results: AggregationResult[] = [];

    for (const type of aggregationTypes) {
      const result = this.calculateAggregation(values, column.type, type);
      results.push(result);
    }

    return {
      columnId: column.id,
      columnName: column.name,
      columnType: column.type,
      results,
    };
  }

  /**
   * 计算单个聚合值
   */
  static calculateAggregation(
    values: CellValue[],
    columnType: ColumnType,
    aggregationType: AggregationType
  ): AggregationResult {
    let value: number | string | null = null;
    let formattedValue = '-';

    switch (aggregationType) {
      case AggregationType.COUNT:
        value = this.count(values);
        formattedValue = value.toString();
        break;

      case AggregationType.COUNT_NON_EMPTY:
        value = this.countNonEmpty(values);
        formattedValue = value.toString();
        break;

      case AggregationType.COUNT_EMPTY:
        value = this.countEmpty(values);
        formattedValue = value.toString();
        break;

      case AggregationType.COUNT_UNIQUE:
        value = this.countUnique(values);
        formattedValue = value.toString();
        break;

      case AggregationType.SUM:
        if (columnType === ColumnType.NUMBER) {
          value = this.sum(values);
          formattedValue = value !== null ? value.toFixed(2) : '-';
        }
        break;

      case AggregationType.AVERAGE:
        if (columnType === ColumnType.NUMBER) {
          value = this.average(values);
          formattedValue = value !== null ? value.toFixed(2) : '-';
        }
        break;

      case AggregationType.MIN:
        if (columnType === ColumnType.NUMBER) {
          value = this.min(values);
          formattedValue = value !== null ? value.toFixed(2) : '-';
        } else if (columnType === ColumnType.DATE) {
          const minDate = this.minDate(values);
          formattedValue = minDate ? minDate.toISOString().split('T')[0] : '-';
        }
        break;

      case AggregationType.MAX:
        if (columnType === ColumnType.NUMBER) {
          value = this.max(values);
          formattedValue = value !== null ? value.toFixed(2) : '-';
        } else if (columnType === ColumnType.DATE) {
          const maxDate = this.maxDate(values);
          formattedValue = maxDate ? maxDate.toISOString().split('T')[0] : '-';
        }
        break;

      case AggregationType.MEDIAN:
        if (columnType === ColumnType.NUMBER) {
          value = this.median(values);
          formattedValue = value !== null ? value.toFixed(2) : '-';
        }
        break;
    }

    return {
      type: aggregationType,
      value,
      formattedValue,
    };
  }

  /**
   * 计数 - 统计所有值
   */
  static count(values: CellValue[]): number {
    return values.length;
  }

  /**
   * 计数非空值
   */
  static countNonEmpty(values: CellValue[]): number {
    return values.filter(v => v !== null && v !== undefined && v !== '').length;
  }

  /**
   * 计数空值
   */
  static countEmpty(values: CellValue[]): number {
    return values.filter(v => v === null || v === undefined || v === '').length;
  }

  /**
   * 计数唯一值
   */
  static countUnique(values: CellValue[]): number {
    const uniqueValues = new Set(
      values
        .filter(v => v !== null && v !== undefined && v !== '')
        .map(v => JSON.stringify(v))
    );
    return uniqueValues.size;
  }

  /**
   * 求和 - 仅适用于数字类型
   */
  static sum(values: CellValue[]): number | null {
    const numbers = this.extractNumbers(values);
    if (numbers.length === 0) return null;
    return numbers.reduce((sum, num) => sum + num, 0);
  }

  /**
   * 平均值 - 仅适用于数字类型
   */
  static average(values: CellValue[]): number | null {
    const numbers = this.extractNumbers(values);
    if (numbers.length === 0) return null;
    const sum = numbers.reduce((sum, num) => sum + num, 0);
    return sum / numbers.length;
  }

  /**
   * 最小值 - 仅适用于数字类型
   */
  static min(values: CellValue[]): number | null {
    const numbers = this.extractNumbers(values);
    if (numbers.length === 0) return null;
    return Math.min(...numbers);
  }

  /**
   * 最大值 - 仅适用于数字类型
   */
  static max(values: CellValue[]): number | null {
    const numbers = this.extractNumbers(values);
    if (numbers.length === 0) return null;
    return Math.max(...numbers);
  }

  /**
   * 中位数 - 仅适用于数字类型
   */
  static median(values: CellValue[]): number | null {
    const numbers = this.extractNumbers(values).sort((a, b) => a - b);
    if (numbers.length === 0) return null;

    const mid = Math.floor(numbers.length / 2);
    if (numbers.length % 2 === 0) {
      return (numbers[mid - 1] + numbers[mid]) / 2;
    }
    return numbers[mid];
  }

  /**
   * 最小日期
   */
  static minDate(values: CellValue[]): Date | null {
    const dates = this.extractDates(values);
    if (dates.length === 0) return null;
    return new Date(Math.min(...dates.map(d => d.getTime())));
  }

  /**
   * 最大日期
   */
  static maxDate(values: CellValue[]): Date | null {
    const dates = this.extractDates(values);
    if (dates.length === 0) return null;
    return new Date(Math.max(...dates.map(d => d.getTime())));
  }

  /**
   * 从值数组中提取数字
   */
  private static extractNumbers(values: CellValue[]): number[] {
    return values
      .filter(v => v !== null && v !== undefined && v !== '')
      .map(v => {
        if (typeof v === 'number') return v;
        if (typeof v === 'string') {
          const num = Number(v);
          return isNaN(num) ? null : num;
        }
        return null;
      })
      .filter((n): n is number => n !== null);
  }

  /**
   * 从值数组中提取日期
   */
  private static extractDates(values: CellValue[]): Date[] {
    return values
      .filter(v => v !== null && v !== undefined && v !== '')
      .map(v => {
        if (v instanceof Date) return v;
        if (typeof v === 'string') {
          const date = new Date(v);
          return isNaN(date.getTime()) ? null : date;
        }
        return null;
      })
      .filter((d): d is Date => d !== null);
  }

  /**
   * 获取列类型支持的聚合类型
   */
  static getSupportedAggregations(columnType: ColumnType): AggregationType[] {
    const common = [
      AggregationType.COUNT,
      AggregationType.COUNT_NON_EMPTY,
      AggregationType.COUNT_EMPTY,
      AggregationType.COUNT_UNIQUE,
    ];

    switch (columnType) {
      case ColumnType.NUMBER:
        return [
          ...common,
          AggregationType.SUM,
          AggregationType.AVERAGE,
          AggregationType.MIN,
          AggregationType.MAX,
          AggregationType.MEDIAN,
        ];

      case ColumnType.DATE:
        return [
          ...common,
          AggregationType.MIN,
          AggregationType.MAX,
        ];

      default:
        return common;
    }
  }

  /**
   * 获取聚合类型的显示名称
   */
  static getAggregationLabel(type: AggregationType): string {
    const labels: Record<AggregationType, string> = {
      [AggregationType.COUNT]: 'Count',
      [AggregationType.COUNT_NON_EMPTY]: 'Count (Non-empty)',
      [AggregationType.COUNT_EMPTY]: 'Count (Empty)',
      [AggregationType.COUNT_UNIQUE]: 'Count (Unique)',
      [AggregationType.SUM]: 'Sum',
      [AggregationType.AVERAGE]: 'Average',
      [AggregationType.MIN]: 'Min',
      [AggregationType.MAX]: 'Max',
      [AggregationType.MEDIAN]: 'Median',
    };
    return labels[type];
  }

  /**
   * 批量计算所有列的聚合
   */
  static calculateAllAggregations(
    rows: Row[],
    columns: Column[],
    enabledAggregations?: Record<string, AggregationType[]>
  ): ColumnAggregation[] {
    return columns.map(column => {
      const aggregationTypes = enabledAggregations?.[column.id] ||
        this.getDefaultAggregations(column.type);
      return this.calculateColumnAggregation(rows, column, aggregationTypes);
    });
  }

  /**
   * 获取列类型的默认聚合
   */
  static getDefaultAggregations(columnType: ColumnType): AggregationType[] {
    switch (columnType) {
      case ColumnType.NUMBER:
        return [
          AggregationType.COUNT_NON_EMPTY,
          AggregationType.SUM,
          AggregationType.AVERAGE,
        ];

      case ColumnType.DATE:
        return [
          AggregationType.COUNT_NON_EMPTY,
          AggregationType.MIN,
          AggregationType.MAX,
        ];

      default:
        return [
          AggregationType.COUNT_NON_EMPTY,
          AggregationType.COUNT_UNIQUE,
        ];
    }
  }
}
