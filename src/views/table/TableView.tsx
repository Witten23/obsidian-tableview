import React, { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  ColumnSizingState,
} from '@tanstack/react-table';
import { TableData } from '../../types/table';
import { TableViewSettings } from '../../settings/defaultSettings';
import { createTableColumns } from '../../utils/columnAdapter';
import AggregationFooter from '../../components/AggregationFooter';

interface TableViewProps {
  tableData: TableData;
  onSave: (data: TableData) => Promise<void>;
  settings: TableViewSettings;
  columnFilters?: Record<string, string>;
  visibleColumns?: string[];
  onDeleteRow?: (rowId: string) => Promise<void>;
}

/**
 * 表格视图组件 - 集成 TanStack Table v8
 */
const TableView: React.FC<TableViewProps> = ({
  tableData,
  onSave,
  settings,
  columnFilters = {},
  visibleColumns = [],
  onDeleteRow
}) => {
  // 表格状态
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFiltersState, setColumnFiltersState] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; rowId: string } | null>(null);
  const [draggedRowId, setDraggedRowId] = useState<string | null>(null);
  const [dragOverRowId, setDragOverRowId] = useState<string | null>(null);

  // 应用外部筛选
  React.useEffect(() => {
    const filters = Object.entries(columnFilters)
      .filter(([_, value]) => value)
      .map(([id, value]) => ({ id, value }));
    setColumnFiltersState(filters);
  }, [columnFilters]);

  // 应用外部列可见性
  React.useEffect(() => {
    if (visibleColumns.length > 0) {
      const visibility: VisibilityState = {};
      tableData.columns.forEach(col => {
        visibility[col.id] = visibleColumns.includes(col.id);
      });
      setColumnVisibility(visibility);
    }
  }, [visibleColumns, tableData.columns]);

  // 处理单元格保存
  const handleCellSave = async (rowId: string, columnId: string, value: any) => {
    // 更新本地数据
    const updatedRows = tableData.rows.map(row => {
      if (row.id === rowId) {
        return {
          ...row,
          cells: {
            ...row.cells,
            [columnId]: value,
          },
        };
      }
      return row;
    });

    const updatedTableData = {
      ...tableData,
      rows: updatedRows,
    };

    // 调用父组件的保存方法
    await onSave(updatedTableData);
  };

  // 创建列定义
  const columns = useMemo(
    () => createTableColumns(
      tableData.columns,
      settings.enableEditing !== false,
      handleCellSave
    ),
    [tableData.columns, settings.enableEditing]
  );

  // 创建表格实例
  const table = useReactTable({
    data: tableData.rows,
    columns,
    state: {
      sorting,
      columnFilters: columnFiltersState,
      columnVisibility,
      columnSizing,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFiltersState,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnSizingChange: setColumnSizing,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    columnResizeMode: 'onChange',
    enableColumnResizing: true,
  });

  // 关闭上下文菜单
  React.useEffect(() => {
    const handleClick = () => {
      setContextMenu(null);
    };
    const handleContextMenu = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.row-drag-handle')) {
        setContextMenu(null);
      }
    };
    if (contextMenu) {
      setTimeout(() => {
        document.addEventListener('click', handleClick);
        document.addEventListener('contextmenu', handleContextMenu);
      }, 0);
      return () => {
        document.removeEventListener('click', handleClick);
        document.removeEventListener('contextmenu', handleContextMenu);
      };
    }
  }, [contextMenu]);

  // 使用Portal将菜单渲染到body
  React.useEffect(() => {
    if (!contextMenu) return;

    const menuDiv = document.createElement('div');
    menuDiv.className = 'row-context-menu';
    menuDiv.style.cssText = `
      position: fixed;
      left: ${contextMenu.x}px;
      top: ${contextMenu.y}px;
      background: #ffffff;
      border: 1px solid #ddd;
      border-radius: 4px;
      padding: 4px;
      z-index: 10000;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    `;

    const button = document.createElement('button');
    button.textContent = '删除该行';
    button.style.cssText = `
      width: 100%;
      padding: 6px 12px;
      background: transparent;
      border: none;
      text-align: left;
      cursor: pointer;
      color: #e74c3c;
      font-size: 0.875rem;
      border-radius: 2px;
    `;
    button.onmouseenter = () => button.style.background = '#f5f5f5';
    button.onmouseleave = () => button.style.background = 'transparent';
    button.onclick = async (e) => {
      e.stopPropagation();
      if (onDeleteRow) {
        await onDeleteRow(contextMenu.rowId);
      }
      setContextMenu(null);
    };

    menuDiv.appendChild(button);
    document.body.appendChild(menuDiv);

    return () => {
      document.body.removeChild(menuDiv);
    };
  }, [contextMenu, onDeleteRow]);

  return (
    <div
      className="table-view"
      style={{
        fontSize: `${settings.tableFontSize}px`,
        ['--row-height' as any]: `${settings.tableRowHeight}px`
      } as React.CSSProperties}
    >
      {/* 表格容器 */}
      <div className="table-container">
        <table className="tableview-table">
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {settings.showRowNumbers && (
                  <th className="row-number-header">#</th>
                )}
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    style={{ width: header.getSize() }}
                    className={header.column.getCanSort() ? 'sortable' : ''}
                  >
                    <div
                      className="header-content"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {header.column.getIsSorted() && (
                        <span className="sort-indicator">
                          {header.column.getIsSorted() === 'asc' ? ' ↑' : ' ↓'}
                        </span>
                      )}
                    </div>
                    {/* 列调整大小手柄 */}
                    {header.column.getCanResize() && (
                      <div
                        onMouseDown={header.getResizeHandler()}
                        onTouchStart={header.getResizeHandler()}
                        className={`resizer ${
                          header.column.getIsResizing() ? 'isResizing' : ''
                        }`}
                      />
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, rowIndex) => (
              <tr
                key={row.id}
                draggable={hoveredRowId === row.id}
                onMouseEnter={() => setHoveredRowId(row.id)}
                onMouseLeave={() => setHoveredRowId(null)}
                onDragStart={(e) => {
                  setDraggedRowId(row.original.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  setDragOverRowId(row.original.id);
                }}
                onDragLeave={() => setDragOverRowId(null)}
                onDrop={async (e) => {
                  e.preventDefault();
                  if (!draggedRowId || draggedRowId === row.original.id) return;

                  const fromIndex = tableData.rows.findIndex(r => r.id === draggedRowId);
                  const toIndex = tableData.rows.findIndex(r => r.id === row.original.id);

                  const newRows = [...tableData.rows];
                  const [movedRow] = newRows.splice(fromIndex, 1);
                  newRows.splice(toIndex, 0, movedRow);

                  await onSave({ ...tableData, rows: newRows });
                  setDraggedRowId(null);
                  setDragOverRowId(null);
                }}
                onDragEnd={() => {
                  setDraggedRowId(null);
                  setDragOverRowId(null);
                }}
                style={{
                  opacity: draggedRowId === row.original.id ? 0.5 : 1,
                  backgroundColor: dragOverRowId === row.original.id ? 'var(--background-modifier-hover)' : undefined
                }}
              >
                {settings.showRowNumbers && (
                  <td className="row-number" style={{ position: 'relative' }}>
                    {hoveredRowId === row.id && (
                      <button
                        className="row-drag-handle"
                        draggable
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                          console.log('右键点击，按钮位置:', rect, '行ID:', row.original.id);
                          setContextMenu({
                            x: rect.right + 5,
                            y: rect.top,
                            rowId: row.original.id
                          });
                        }}
                        style={{
                          position: 'absolute',
                          left: '4px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          cursor: 'grab',
                          background: 'transparent',
                          border: 'none',
                          fontSize: '16px',
                          padding: '2px 4px',
                          color: 'var(--text-muted)',
                          lineHeight: '1',
                          zIndex: 10
                        }}
                      >
                        ⋮⋮
                      </button>
                    )}
                    <span style={{
                      visibility: hoveredRowId === row.id ? 'hidden' : 'visible',
                      display: 'inline-block',
                      width: '100%',
                      textAlign: 'center'
                    }}>
                      {rowIndex + 1}
                    </span>
                  </td>
                )}
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} style={{ width: cell.column.getSize() }}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 聚合统计底栏 */}
      {settings.enableAggregation !== false && (
        <AggregationFooter
          rows={table.getFilteredRowModel().rows.map(r => r.original)}
          columns={tableData.columns}
          visibleColumnIds={table.getVisibleLeafColumns().map(c => c.id)}
          showRowNumbers={settings.showRowNumbers}
        />
      )}
    </div>
  );
};

export default TableView;
