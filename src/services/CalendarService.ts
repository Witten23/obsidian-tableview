import { TableData, Row, Column, ColumnType, CellValue } from '../types/table';
import { CalendarEvent, CalendarConfig } from '../types/calendar';

/**
 * 日历服务
 * 负责将表格数据转换为日历事件
 */
export class CalendarService {
  /**
   * 将表格数据转换为日历事件
   */
  static convertToEvents(
    tableData: TableData,
    config: CalendarConfig
  ): CalendarEvent[] {
    const events: CalendarEvent[] = [];

    const dateColumn = tableData.columns.find(col => col.id === config.dateColumn);
    const titleColumn = tableData.columns.find(col => col.id === config.titleColumn);
    const endDateColumn = config.endDateColumn
      ? tableData.columns.find(col => col.id === config.endDateColumn)
      : undefined;
    const colorColumn = config.colorColumn
      ? tableData.columns.find(col => col.id === config.colorColumn)
      : undefined;

    if (!dateColumn || !titleColumn) {
      return events;
    }

    tableData.rows.forEach(row => {
      const startDate = this.parseDate(row.cells[dateColumn.id]);
      if (!startDate) return;

      const title = String(row.cells[titleColumn.id] || 'Untitled');
      const endDate = endDateColumn
        ? this.parseDate(row.cells[endDateColumn.id])
        : undefined;

      // 过滤掉 null 值
      const finalEndDate = endDate === null ? undefined : endDate;

      const color = colorColumn
        ? this.parseColor(row.cells[colorColumn.id])
        : undefined;

      events.push({
        id: row.id,
        title,
        start: startDate,
        end: finalEndDate,
        allDay: !this.hasTime(startDate),
        backgroundColor: color,
        borderColor: color,
        extendedProps: {
          row: row
        }
      });
    });

    return events;
  }

  /**
   * 解析日期值
   */
  private static parseDate(value: CellValue): Date | null {
    if (!value) return null;

    if (value instanceof Date) {
      return value;
    }

    if (typeof value === 'string') {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }

    return null;
  }

  /**
   * 检查日期是否包含时间
   */
  private static hasTime(date: Date): boolean {
    return date.getHours() !== 0 || date.getMinutes() !== 0 || date.getSeconds() !== 0;
  }

  /**
   * 解析颜色值
   */
  private static parseColor(value: CellValue): string | undefined {
    if (!value) return undefined;

    const colorStr = String(value).trim();

    // 处理十六进制颜色
    if (colorStr.startsWith('#')) {
      return colorStr;
    }

    // 处理 CSS 颜色名称
    const colorMap: Record<string, string> = {
      'red': '#f44336',
      'pink': '#e91e63',
      'purple': '#9c27b0',
      'blue': '#2196f3',
      'cyan': '#00bcd4',
      'teal': '#009688',
      'green': '#4caf50',
      'lime': '#cddc39',
      'yellow': '#ffeb3b',
      'amber': '#ffc107',
      'orange': '#ff9800',
      'brown': '#795548',
      'grey': '#9e9e9e',
      'gray': '#9e9e9e',
    };

    return colorMap[colorStr.toLowerCase()] || undefined;
  }

  /**
   * 获取日期列候选
   */
  static getDateColumns(columns: Column[]): Column[] {
    return columns.filter(col => col.type === ColumnType.DATE);
  }

  /**
   * 获取文本列候选
   */
  static getTextColumns(columns: Column[]): Column[] {
    return columns.filter(col =>
      col.type === ColumnType.TEXT ||
      col.type === ColumnType.LINK
    );
  }

  /**
   * 获取颜色列候选
   */
  static getColorColumns(columns: Column[]): Column[] {
    return columns.filter(col =>
      col.type === ColumnType.TEXT ||
      col.type === ColumnType.SELECT ||
      col.type === ColumnType.TAG
    );
  }
}
