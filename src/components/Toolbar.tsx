import React, { useState } from 'react';
import { TableData, Row, Column } from '../types/table';
import { ViewType } from '../types/view';

interface ToolbarProps {
  tableData: TableData;
  currentView: ViewType;
  onRefresh: () => void;
  onAddRow?: (row: Row) => void;
  onFilter?: (columnId: string, value: string) => void;
  onToggleColumnVisibility?: (columnId: string) => void;
  onToggleAllColumnsVisibility?: () => void;
  visibleColumns?: string[];
}

/**
 * 工具栏组件
 */
const Toolbar: React.FC<ToolbarProps> = ({
  tableData,
  currentView,
  onRefresh,
  onAddRow,
  onFilter,
  onToggleColumnVisibility,
  onToggleAllColumnsVisibility,
  visibleColumns
}) => {
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const handleExport = () => {
    // 导出为CSV格式
    try {
      const headers = tableData.columns.map(col => col.name).join(',');
      const rows = tableData.rows.map(row => {
        return tableData.columns.map(col => {
          const value = row.cells[col.id];
          // 处理包含逗号或引号的值
          if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value ?? '';
        }).join(',');
      }).join('\n');

      const csv = `${headers}\n${rows}`;

      // 创建下载链接
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${tableData.metadata.sourceFile.replace(/\..+$/, '')}_export.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('导出失败,请重试');
    }
  };

  const handleAddRow = () => {
    if (!onAddRow) {
      alert('添加行功能在此视图中不可用');
      return;
    }

    // 创建新行,使用空值
    const newRow: Row = {
      id: `row-${Date.now()}`,
      cells: {}
    };

    // 初始化所有列的空值
    tableData.columns.forEach(col => {
      newRow.cells[col.id] = '';
    });

    onAddRow(newRow);
  };

  return (
    <div className="tableview-toolbar">
      <div className="toolbar-right">
        {currentView === ViewType.TABLE && onFilter && (
          <>
            {/* 筛选按钮 */}
            <div className="filter-menu">
              <button
                className="toolbar-btn"
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                title="筛选"
              >
                🔍
              </button>
              {showFilterMenu && (
                <div className="filter-dropdown">
                  {tableData.columns.map(column => (
                    <div key={column.id} className="filter-item">
                      <label className="filter-label">{column.name}</label>
                      <input
                        type="text"
                        value={filters[column.id] || ''}
                        onChange={e => {
                          const value = e.target.value;
                          setFilters({ ...filters, [column.id]: value });
                          onFilter(column.id, value);
                        }}
                        placeholder={`筛选 ${column.name}...`}
                        className="filter-input-field"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 列显示/隐藏控制 */}
            <div className="column-visibility-menu">
              <button
                className="toolbar-btn"
                title="列设置"
                onClick={() => setShowColumnMenu(!showColumnMenu)}
              >
                ⚙️
              </button>
              {showColumnMenu && (
                <div className="dropdown-content">
                  <label>
                    <input
                      type="checkbox"
                      checked={visibleColumns?.length === tableData.columns.length}
                      onChange={() => onToggleAllColumnsVisibility && onToggleAllColumnsVisibility()}
                    />
                    全选/全不选
                  </label>
                  {tableData.columns.map(column => (
                    <label key={column.id}>
                      <input
                        type="checkbox"
                        checked={visibleColumns?.includes(column.id) !== false}
                        onChange={() => onToggleColumnVisibility && onToggleColumnVisibility(column.id)}
                      />
                      {column.name}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {currentView === ViewType.TABLE && (
          <button
            className="toolbar-btn"
            onClick={handleAddRow}
            title="添加行"
          >
            +
          </button>
        )}

        <button
          className="toolbar-btn"
          onClick={handleExport}
          title="导出"
        >
          📥
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
