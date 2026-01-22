import { TableData, Row, Column, ColumnType, CellValue } from '../types/table';
import { KanbanData, KanbanColumn, KanbanCard, KanbanConfig } from '../types/kanban';

/**
 * 看板服务
 * 负责将表格数据转换为看板数据
 */
export class KanbanService {
  /**
   * 将表格数据转换为看板数据
   */
  static convertToKanban(
    tableData: TableData,
    config: KanbanConfig
  ): KanbanData {
    const columns = this.createKanbanColumns(tableData, config);

    return {
      columns,
      config
    };
  }

  /**
   * 创建看板列
   */
  private static createKanbanColumns(
    tableData: TableData,
    config: KanbanConfig
  ): KanbanColumn[] {
    const groupColumn = tableData.columns.find(col => col.id === config.groupByColumn);
    if (!groupColumn) {
      return [];
    }

    // 获取所有分组值
    const groupValues = this.getGroupValues(tableData, config.groupByColumn);

    // 为每个分组值创建一列
    const columns: KanbanColumn[] = groupValues.map(value => ({
      id: String(value),
      title: String(value),
      cards: [],
      collapsed: false
    }));

    // 将行分配到对应的列
    tableData.rows.forEach(row => {
      const groupValue = String(row.cells[config.groupByColumn] || 'Uncategorized');
      const column = columns.find(col => col.id === groupValue);

      if (column) {
        const card = this.createKanbanCard(row, tableData.columns, config);
        column.cards.push(card);
      }
    });

    // 应用自定义列顺序
    if (config.columnOrder && config.columnOrder.length > 0) {
      return this.sortColumnsByOrder(columns, config.columnOrder);
    }

    return columns;
  }

  /**
   * 获取所有分组值
   */
  private static getGroupValues(tableData: TableData, columnId: string): any[] {
    const values = new Set<any>();

    tableData.rows.forEach(row => {
      const value = row.cells[columnId];
      if (value !== null && value !== undefined && value !== '') {
        values.add(value);
      }
    });

    // 如果有空值的行,添加 "Uncategorized" 分组
    const hasEmptyValues = tableData.rows.some(row => {
      const value = row.cells[columnId];
      return value === null || value === undefined || value === '';
    });

    const result = Array.from(values).sort();
    if (hasEmptyValues) {
      result.push('Uncategorized');
    }

    return result;
  }

  /**
   * 创建看板卡片
   */
  private static createKanbanCard(
    row: Row,
    columns: Column[],
    config: KanbanConfig
  ): KanbanCard {
    const card: KanbanCard = {
      id: row.id,
      row: row,
      title: String(row.cells[config.titleColumn] || 'Untitled')
    };

    // 添加可选字段
    if (config.descriptionColumn) {
      card.description = String(row.cells[config.descriptionColumn] || '');
    }

    if (config.tagsColumn) {
      const tagsValue = row.cells[config.tagsColumn];
      if (tagsValue) {
        if (Array.isArray(tagsValue)) {
          card.tags = tagsValue;
        } else {
          card.tags = String(tagsValue).split(/[,\s]+/).map(t => t.trim()).filter(t => t);
        }
      }
    }

    if (config.priorityColumn) {
      card.priority = String(row.cells[config.priorityColumn] || '');
    }

    if (config.assigneeColumn) {
      card.assignee = String(row.cells[config.assigneeColumn] || '');
    }

    if (config.dueDateColumn) {
      const dateValue = row.cells[config.dueDateColumn];
      if (dateValue) {
        card.dueDate = this.parseDate(dateValue);
      }
    }

    return card;
  }

  /**
   * 解析日期
   */
  private static parseDate(value: CellValue): Date | undefined {
    if (!value) return undefined;

    if (value instanceof Date) {
      return value;
    }

    if (typeof value === 'string') {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }

    return undefined;
  }

  /**
   * 根据自定义顺序排序列
   */
  private static sortColumnsByOrder(
    columns: KanbanColumn[],
    order: string[]
  ): KanbanColumn[] {
    const sorted: KanbanColumn[] = [];
    const remaining = [...columns];

    // 按照指定顺序添加列
    order.forEach(id => {
      const index = remaining.findIndex(col => col.id === id);
      if (index !== -1) {
        sorted.push(remaining.splice(index, 1)[0]);
      }
    });

    // 添加剩余的列
    return [...sorted, ...remaining];
  }

  /**
   * 获取可用于分组的列
   */
  static getGroupableColumns(columns: Column[]): Column[] {
    return columns.filter(col =>
      col.type === ColumnType.SELECT ||
      col.type === ColumnType.TEXT ||
      col.type === ColumnType.TAG
    );
  }

  /**
   * 获取文本列
   */
  static getTextColumns(columns: Column[]): Column[] {
    return columns.filter(col =>
      col.type === ColumnType.TEXT ||
      col.type === ColumnType.LINK
    );
  }

  /**
   * 获取日期列
   */
  static getDateColumns(columns: Column[]): Column[] {
    return columns.filter(col => col.type === ColumnType.DATE);
  }
}
