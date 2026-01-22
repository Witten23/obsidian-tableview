import { Column, Row, TableData, TableMetadata, ColumnType } from '../types/table';

/**
 * Markdown 表格解析器
 */
export class MarkdownTableParser {
  /**
   * 解析 Markdown 表格
   */
  parse(markdown: string, sourcePath: string = ''): TableData {
    const lines = markdown.trim().split('\n');

    if (lines.length < 3) {
      throw new Error('Invalid table format: need at least header, separator, and one data row');
    }

    // 解析表头
    const columns = this.parseHeader(lines[0]);

    // 验证分隔符
    if (!this.isValidSeparator(lines[1])) {
      throw new Error('Invalid table separator');
    }

    // 解析数据行
    const rows = this.parseRows(lines.slice(2), columns);

    // 创建元数据
    const metadata: TableMetadata = {
      sourceFile: sourcePath,
      sourceContent: markdown,
      startLine: 0,
      endLine: lines.length - 1,
      totalRows: rows.length,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return { columns, rows, metadata };
  }

  /**
   * 解析表头
   */
  private parseHeader(headerLine: string): Column[] {
    const cells = this.parseLine(headerLine);

    return cells.map((name, index) => {
      const cleanName = name.trim();
      
      let type = ColumnType.TEXT;
      
      const typeMatch = cleanName.match(/\[([a-zA-Z_]+)\]$/);
      if (typeMatch) {
        const typeName = typeMatch[1];
        const displayName = cleanName.replace(/\[[a-zA-Z_]+\]$/, '').trim();
        
        if (typeName === 'select') type = ColumnType.SELECT;
        else if (typeName === 'multiSelect') type = ColumnType.MULTI_SELECT;
        else if (typeName === 'tag') type = ColumnType.TAG;
        else if (typeName === 'number') type = ColumnType.NUMBER;
        else if (typeName === 'date') type = ColumnType.DATE;
        else if (typeName === 'checkbox') type = ColumnType.CHECKBOX;
        else if (typeName === 'link') type = ColumnType.LINK;
        
        return {
          id: `col_${index}`,
          name: displayName,
          type,
          sortable: true,
          filterable: true,
          editable: true
        };
      }
      
      return {
        id: `col_${index}`,
        name: cleanName,
        type: ColumnType.TEXT,
        sortable: true,
        filterable: true,
        editable: true
      };
    });
  }

  /**
   * 验证分隔符行
   */
  private isValidSeparator(line: string): boolean {
    const pattern = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/;
    return pattern.test(line);
  }

  /**
   * 解析数据行
   */
  private parseRows(dataLines: string[], columns: Column[]): Row[] {
    return dataLines
      .filter(line => line.trim())
      .map((line, index) => {
        const cells = this.parseLine(line);
        const cellData: Record<string, any> = {};

        columns.forEach((col, colIndex) => {
          const value = cells[colIndex]?.trim() || '';
          cellData[col.id] = this.parseCellValue(value, col.type);
        });

        return {
          id: `row_${index}`,
          cells: cellData,
          metadata: {
            lineNumber: index + 2 // +2 for header and separator
          }
        };
      });
  }

  /**
   * 解析单行
   */
  private parseLine(line: string): string[] {
    // 移除首尾的 |
    let trimmed = line.trim();
    if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
    if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);

    // 分割单元格
    return trimmed.split('|').map(cell => cell.trim());
  }

  /**
   * 解析单元格值
   */
  private parseCellValue(value: string, columnType?: ColumnType): any {
    if (!value) return null;

    // 多选和标签类型：拆分空格分隔的值为数组
    if (columnType === ColumnType.MULTI_SELECT || columnType === ColumnType.TAG) {
      if (value.includes(' ')) {
        return value.split(/\s+/).filter(v => v);
      }
      return [value]; // 单个值也返回数组
    }

    // 检查是否是数字
    const num = Number(value);
    if (!isNaN(num) && value.trim() === String(num)) {
      return num;
    }

    // 检查是否是日期
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (datePattern.test(value)) {
      return new Date(value);
    }

    // 检查是否是布尔值
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;

    // 检查是否是标签 (以 # 开头)
    if (value.startsWith('#')) {
      return value;
    }

    // 默认返回字符串
    return value;
  }

  /**
   * 将表格数据转换回 Markdown
   */
  toMarkdown(tableData: TableData): string {
    const { columns, rows } = tableData;
    const lines: string[] = [];

    // 构建表头 - 包含列类型信息
    const headerCells = columns.map(col => {
      const typeInfo = col.type !== ColumnType.TEXT ? ` [${col.type}]` : '';
      return col.name + typeInfo;
    });
    lines.push('| ' + headerCells.join(' | ') + ' |');

    // 构建分隔符
    const separator = columns.map(() => '---').join(' | ');
    lines.push('| ' + separator + ' |');

    // 构建数据行
    rows.forEach(row => {
      const cells = columns.map(col => {
        const value = row.cells[col.id];
        return this.formatCellValue(value);
      });
      lines.push('| ' + cells.join(' | ') + ' |');
    });

    return lines.join('\n');
  }

  /**
   * 格式化单元格值
   */
  private formatCellValue(value: any): string {
    if (value === null || value === undefined) return '';
    if (value instanceof Date) return value.toISOString().split('T')[0];
    if (Array.isArray(value)) return value.join(' ');
    return String(value);
  }
}
