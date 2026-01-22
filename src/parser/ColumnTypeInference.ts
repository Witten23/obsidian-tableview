import { Column, ColumnType, TableData } from '../types/table';

/**
 * 列类型推断器
 */
export class ColumnTypeInference {
  /**
   * 推断所有列的类型
   */
  inferTypes(tableData: TableData): void {
    tableData.columns.forEach(column => {
      const values = this.getColumnValues(tableData, column.id);
      
      // 如果列已经有明确的类型（不是 TEXT），则不进行类型推断
      // 但是仍然需要提取 options（如果是 SELECT/MULTI_SELECT 类型）
      if (column.type !== ColumnType.TEXT) {
        console.log(`[ColumnTypeInference] Column ${column.id} already has type ${column.type}, skipping type inference`);
        
        // 如果是 SELECT/MULTI_SELECT 类型，仍然需要提取 options
        if (column.type === ColumnType.SELECT || column.type === ColumnType.MULTI_SELECT) {
          column.config = {
            ...column.config,
            options: this.extractOptions(values),
            colors: this.generateColors(values)
          };
          console.log(`[ColumnTypeInference] Updated options for ${column.id}:`, column.config.options);
        }
        return;
      }

      column.type = this.inferColumnType(values);

      // 如果是 SELECT 类型,提取选项
      if (column.type === ColumnType.SELECT || column.type === ColumnType.MULTI_SELECT) {
        column.config = {
          ...column.config,
          options: this.extractOptions(values),
          colors: this.generateColors(values)
        };
      }
    });
  }

  /**
   * 获取列的所有值
   */
  private getColumnValues(tableData: TableData, columnId: string): any[] {
    return tableData.rows
      .map(row => row.cells[columnId])
      .filter(val => val !== null && val !== undefined && val !== '');
  }

  /**
   * 推断单列类型
   */
  private inferColumnType(values: any[]): ColumnType {
    if (values.length === 0) return ColumnType.TEXT;

    const samples = values.slice(0, Math.min(100, values.length));

    // 检查是否是日期 - 只要有超过50%是日期格式就判定为日期列
    // 注意：日期检查要在数字检查之前，因为某些日期格式可能被误判为数字
    const dateCount = samples.filter(v => this.isDate(v)).length;
    if (dateCount > 0 && dateCount / samples.length >= 0.5) {
      return ColumnType.DATE;
    }

    // 检查是否全是数字
    if (samples.every(v => typeof v === 'number' || !isNaN(Number(v)))) {
      return ColumnType.NUMBER;
    }

    // 检查是否是复选框
    if (samples.every(v => v === true || v === false || v === 'true' || v === 'false')) {
      return ColumnType.CHECKBOX;
    }

    // 检查是否是标签
    if (samples.every(v => String(v).startsWith('#'))) {
      return ColumnType.TAG;
    }

    // 检查是否是链接
    if (samples.every(v => this.isLink(String(v)))) {
      return ColumnType.LINK;
    }

    // 不自动推断为 SELECT 类型，避免误判

    return ColumnType.TEXT;
  }

  /**
   * 检查是否是日期
   */
  private isDate(value: any): boolean {
    if (value instanceof Date) return true;

    const datePatterns = [
      /^\d{4}-\d{2}-\d{2}$/,           // YYYY-MM-DD
      /^\d{4}\/\d{2}\/\d{2}$/,         // YYYY/MM/DD
      /^\d{2}-\d{2}-\d{4}$/,           // DD-MM-YYYY
      /^\d{2}\/\d{2}\/\d{4}$/          // DD/MM/YYYY
    ];

    const str = String(value);
    return datePatterns.some(pattern => pattern.test(str)) && !isNaN(Date.parse(str));
  }

  /**
   * 检查是否是链接
   */
  private isLink(value: string): boolean {
    return value.startsWith('http://') ||
           value.startsWith('https://') ||
           value.startsWith('[[') ||     // Obsidian 内部链接
           value.startsWith('[');        // Markdown 链接
  }

  /**
   * 提取选项列表
   */
  private extractOptions(values: any[]): string[] {
    const options = new Set<string>();

    values.forEach(value => {
      const str = String(value);
      // 处理多选 (逗号或空格分隔)
      if (str.includes(',') || str.includes(' ')) {
        str.split(/[,\s]+/).forEach(part => {
          const trimmed = part.trim();
          if (trimmed) options.add(trimmed);
        });
      } else {
        options.add(str);
      }
    });

    return Array.from(options).sort();
  }

  /**
   * 生成颜色映射
   */
  private generateColors(values: any[]): Record<string, string> {
    const options = this.extractOptions(values);
    const colors: Record<string, string> = {};

    const palette = [
      '#5470c6', '#91cc75', '#fac858', '#ee6666',
      '#73c0de', '#3ba272', '#fc8452', '#9a60b4',
      '#ea7ccc', '#9bca63', '#fad860', '#f3a43b'
    ];

    options.forEach((option, index) => {
      colors[option] = palette[index % palette.length];
    });

    return colors;
  }
}
