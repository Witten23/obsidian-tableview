import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Column, ColumnType, Row, CellValue, TableData } from '../types/table';
import EditableCell from '../components/editors/EditableCell';

/**
 * 格式化单元格值用于显示
 */
export function formatCellValue(value: CellValue, type: ColumnType): string {
  if (value === null || value === undefined) return '';

  switch (type) {
    case ColumnType.DATE:
      if (value instanceof Date) {
        return value.toISOString().split('T')[0];
      }
      return String(value);

    case ColumnType.CHECKBOX:
      if (typeof value === 'boolean') {
        return value ? '✓' : '';
      }
      return String(value);

    case ColumnType.TAG:
    case ColumnType.MULTI_SELECT:
      if (Array.isArray(value)) {
        return value.join(', ');
      }
      return String(value);

    case ColumnType.NUMBER:
      if (typeof value === 'number') {
        return value.toString();
      }
      return String(value);

    case ColumnType.LINK:
      return String(value);

    default:
      return String(value);
  }
}

/**
 * 将自定义 Column 转换为 TanStack Table 的 ColumnDef
 */
export function createTableColumns(
  columns: Column[],
  enableEditing: boolean = true,
  onCellSave?: (rowId: string, columnId: string, value: CellValue) => Promise<void>
): ColumnDef<Row>[] {
  return columns.map(column => {
    const columnDef: ColumnDef<Row> = {
      id: column.id,
      accessorFn: (row: Row) => row.cells[column.id],
      header: column.name,
      cell: (info) => {
        const value = info.getValue() as CellValue;
        const rowId = info.row.original.id;
        const editable = enableEditing && column.editable !== false;

        // 如果启用编辑且提供了保存回调,使用可编辑单元格
        if (editable && onCellSave) {
          return React.createElement(EditableCell, {
            value,
            columnType: column.type,
            columnId: column.id,
            rowId,
            editable,
            columnWidth: column.width,
            options: column.config?.options || [],
            onSave: onCellSave,
            formatValue: (val: CellValue) => formatCellValue(val, column.type),
          });
        }

        // 否则只显示格式化的值
        return formatCellValue(value, column.type);
      },
      size: column.width,
      enableSorting: column.sortable !== false,
      enableColumnFilter: column.filterable !== false,
      enableResizing: true,
      enableHiding: true,
      meta: {
        columnType: column.type,
        columnConfig: column.config,
        editable: column.editable !== false,
        type: column.type,
      }
    };

    return columnDef;
  });
}

/**
 * 获取列的排序函数
 */
export function getColumnSortingFn(columnType: ColumnType) {
  switch (columnType) {
    case ColumnType.NUMBER:
      return (rowA: any, rowB: any, columnId: string) => {
        const a = Number(rowA.getValue(columnId)) || 0;
        const b = Number(rowB.getValue(columnId)) || 0;
        return a - b;
      };

    case ColumnType.DATE:
      return (rowA: any, rowB: any, columnId: string) => {
        const a = new Date(rowA.getValue(columnId)).getTime() || 0;
        const b = new Date(rowB.getValue(columnId)).getTime() || 0;
        return a - b;
      };

    case ColumnType.CHECKBOX:
      return (rowA: any, rowB: any, columnId: string) => {
        const a = rowA.getValue(columnId) ? 1 : 0;
        const b = rowB.getValue(columnId) ? 1 : 0;
        return a - b;
      };

    default:
      // 文本类型使用默认排序
      return 'alphanumeric';
  }
}

/**
 * 获取列的过滤函数
 */
export function getColumnFilterFn(columnType: ColumnType) {
  switch (columnType) {
    case ColumnType.NUMBER:
      return 'inNumberRange';

    case ColumnType.DATE:
      return 'inDateRange';

    case ColumnType.CHECKBOX:
      return 'equals';

    case ColumnType.SELECT:
    case ColumnType.MULTI_SELECT:
    case ColumnType.TAG:
      return 'arrIncludes';

    default:
      return 'includesString';
  }
}
