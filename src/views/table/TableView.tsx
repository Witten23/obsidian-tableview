import React, { useMemo, useState, useRef, useEffect } from 'react';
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
import { ColumnType } from '../../types/table';
import ColumnMenu from '../../components/ColumnMenu';
import { scrollPositionCache } from '../../services/CacheService';

const getColumnIcon = (type: ColumnType): string => {
  switch (type) {
    case ColumnType.CHECKBOX: return '⊙';
    case ColumnType.NUMBER: return '#';
    case ColumnType.TEXT: return '≡';
    case ColumnType.DATE: return '📅';
    case ColumnType.SELECT: return 'Aa';
    case ColumnType.TAG: return '🏷';
    case ColumnType.MULTI_SELECT: return 'Aa';
    case ColumnType.LINK: return '🔗';
    default: return '≡';
  }
};

interface TableViewProps {
  tableData: TableData;
  onSave: (data: TableData) => Promise<void>;
  settings: TableViewSettings;
  columnFilters?: Record<string, string>;
  visibleColumns?: string[];
  onDeleteRow?: (rowId: string) => Promise<void>;
  onAddRow?: () => Promise<void>;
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
  onDeleteRow,
  onAddRow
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

  // 滚动容器 ref
  const containerRef = useRef<HTMLDivElement>(null);
  const cacheKey = tableData.metadata.sourceFile;

  // 获取 Obsidian 笔记页面的滚动容器
  const getPageScroller = () => {
    const el = containerRef.current;
    if (!el) return null;
    // Obsidian 的滚动容器
    return el.closest('.cm-scroller') || el.closest('.markdown-preview-view');
  };

  // 组件挂载后恢复滚动位置
  useEffect(() => {
    const savedScrollTop = scrollPositionCache.get(cacheKey);
    if (savedScrollTop !== undefined) {
      requestAnimationFrame(() => {
        const scroller = getPageScroller();
        if (scroller) {
          scroller.scrollTop = savedScrollTop;
        }
        scrollPositionCache.delete(cacheKey);
      });
    }
  }, [cacheKey]);

  // 使用 ref 保存最新的 tableData 和 onSave，避免 handleCellSave 频繁变化
  const tableDataRef = React.useRef(tableData);
  const onSaveRef = React.useRef(onSave);

  React.useEffect(() => {
    tableDataRef.current = tableData;
    onSaveRef.current = onSave;
  }, [tableData, onSave]);

  // 应用外部筛选
  React.useEffect(() => {
    const filters = Object.entries(columnFilters)
      .filter(([_, value]) => value)
      .map(([id, value]) => ({ id, value }));
    setColumnFiltersState(filters);
  }, [columnFilters]);

  // 应用外部列可见性 - 仅在 visibleColumns 列表变化时更新
  const visibleColumnsKey = visibleColumns.join(',');
  React.useEffect(() => {
    if (visibleColumns.length > 0) {
      const visibility: VisibilityState = {};
      tableData.columns.forEach(col => {
        visibility[col.id] = visibleColumns.includes(col.id);
      });
      setColumnVisibility(visibility);
    }
  }, [visibleColumnsKey]);

  // 处理单元格保存 - 使用稳定的引用
  const handleCellSave = React.useCallback(async (rowId: string, columnId: string, value: any) => {
    console.log('[TableView] handleCellSave called', { rowId, columnId, value });

    // 保存 Obsidian 页面滚动位置
    const scroller = getPageScroller();
    if (scroller) {
      scrollPositionCache.set(cacheKey, scroller.scrollTop);
    }

    const currentTableData = tableDataRef.current;

    // 更新本地数据
    const updatedRows = currentTableData.rows.map(row => {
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

    // 如果是 SELECT/MULTI_SELECT/TAG 类型，需要更新列的 options
    const updatedColumns = currentTableData.columns.map(col => {
      if (col.id !== columnId) return col;

      if (col.type === ColumnType.SELECT || col.type === ColumnType.MULTI_SELECT || col.type === ColumnType.TAG) {
        const currentOptions = col.config?.options || [];
        const newTags: string[] = [];

        if (Array.isArray(value)) {
          newTags.push(...value.map(v => String(v)));
        } else if (value) {
          newTags.push(String(value));
        }

        // 合并新标签到 options
        const updatedOptions = [...new Set([...currentOptions, ...newTags])].filter(v => v.trim() !== '');

        console.log('[TableView] updating column options', { columnId, currentOptions, newTags, updatedOptions });

        return {
          ...col,
          config: {
            ...col.config,
            options: updatedOptions,
          },
        };
      }

      return col;
    });

    const updatedTableData = {
      ...currentTableData,
      rows: updatedRows,
      columns: updatedColumns,
    };

    console.log('[TableView] calling onSave', { updatedTableData });

    // 调用父组件的保存方法
    await onSaveRef.current(updatedTableData);
  }, [cacheKey]); // cacheKey 用于滚动位置保存

  // 处理列类型修改
  const handleColumnTypeChange = async (columnId: string, newType: ColumnType) => {
    // 保存 Obsidian 页面滚动位置
    const scroller = getPageScroller();
    if (scroller) {
      scrollPositionCache.set(cacheKey, scroller.scrollTop);
    }

    const updatedColumns = tableData.columns.map(col => {
      if (col.id !== columnId) return col;

      // 如果切换到需要选项的类型，从现有数据中提取唯一值作为选项
      let config = col.config || {};
      if (newType === ColumnType.SELECT || newType === ColumnType.MULTI_SELECT || newType === ColumnType.TAG) {
        const uniqueValues = new Set<string>();
        tableData.rows.forEach(row => {
          const value = row.cells[columnId];
          if (value) {
            if (Array.isArray(value)) {
              value.forEach(v => uniqueValues.add(String(v)));
            } else {
              uniqueValues.add(String(value));
            }
          }
        });

        config = {
          ...config,
          options: Array.from(uniqueValues).filter(v => v.trim() !== ''),
        };
      }

      return { ...col, type: newType, config };
    });

    const updatedTableData = {
      ...tableData,
      columns: updatedColumns,
    };

    await onSave(updatedTableData);
  };

  // 创建列定义 - 基于列结构内容（而非引用）决定是否重建，避免编辑单元格时整表重建
  const columnsStructureKey = useMemo(
    () => tableData.columns.map(c =>
      `${c.id}:${c.type}:${c.name}:${(c.config?.options || []).join('|')}`
    ).join(','),
    [tableData.columns]
  );
  const columns = useMemo(
    () => createTableColumns(
      tableData.columns,
      settings.enableEditing !== false,
      handleCellSave
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [columnsStructureKey, settings.enableEditing, handleCellSave]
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
    getRowId: (row) => row.id,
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
      <div className="table-container" ref={containerRef}>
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
                      style={{ display: 'flex', alignItems: 'center' }}
                    >
                      <span className="column-icon" style={{ opacity: 0.6, marginRight: '6px' }}>
                        {getColumnIcon((header.column.columnDef.meta as any)?.type as ColumnType)}
                      </span>
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {header.column.getIsSorted() && (
                        <span className="sort-indicator">
                          {header.column.getIsSorted() === 'asc' ? ' ↑' : ' ↓'}
                        </span>
                      )}
                      <ColumnMenu
                        columnId={header.column.id}
                        currentType={(header.column.columnDef.meta as any)?.type as ColumnType}
                        onTypeChange={handleColumnTypeChange}
                      />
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

                  // 保存 Obsidian 页面滚动位置
                  const scroller = getPageScroller();
                  if (scroller) {
                    scrollPositionCache.set(cacheKey, scroller.scrollTop);
                  }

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

        {/* 新增行按钮 */}
        {onAddRow && (
          <div className="add-row-container">
            <button
              className="add-row-button"
              onClick={onAddRow}
            >
              + 新一行
            </button>
          </div>
        )}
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
