import React, { useEffect, useState, useMemo, useRef } from 'react';
import TableView from './table/TableView';
import ChartView, { ChartViewHandle } from './chart/ChartView';
import CalendarView from './calendar/CalendarView';
import KanbanView from './kanban/KanbanView';
import ViewSwitcher from '../components/ViewSwitcher';
import Toolbar from '../components/Toolbar';
import { TableData, ColumnType, AggregationType } from '../types/table';
import { ViewType } from '../types/view';
import { DataService } from '../services/DataService';
import { tableDataCache } from '../services/CacheService';
import { ChartType, ChartConfig } from '../types/chart';
import TableViewPlugin from '../main';

interface TableViewContainerProps {
  config: any;
  plugin: TableViewPlugin;
  sourcePath: string;
}

/**
 * 表格视图容器组件
 */
const TableViewContainer: React.FC<TableViewContainerProps> = ({
  config,
  plugin,
  sourcePath
}) => {
  // 同步从缓存初始化，避免保存后代码块重建时闪烁
  // 优先精确匹配，失败则用 filePath 兜底
  const source = config.source || sourcePath;
  const cachedData = tableDataCache.get(source, config.tableContent) || tableDataCache.get(source);
  const [tableData, setTableData] = useState<TableData | null>(cachedData);
  const [currentView, setCurrentView] = useState<ViewType>(
    config.view || ViewType.TABLE
  );
  const [isLoading, setIsLoading] = useState(!cachedData);
  const [error, setError] = useState<string | null>(null);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [chartType, setChartType] = useState<ChartType>(
    (config.chartType as ChartType) || 'bar'
  );
  const [chartConfig, setChartConfig] = useState<ChartConfig | null>(null);
  const chartRef = useRef<ChartViewHandle>(null);

  // 加载数据
  useEffect(() => {
    loadData();
  }, [config.source, config.tableContent, sourcePath]);

  // 初始化可见列 - 仅在列结构变化时更新，避免编辑单元格时触发级联渲染
  const columnIds = useMemo(
    () => tableData?.columns.map(col => col.id).join(',') ?? '',
    [tableData?.columns]
  );
  useEffect(() => {
    if (tableData) {
      setVisibleColumns(tableData.columns.map(col => col.id));
    }
  }, [columnIds]);

  // 初始化图表配置
  useEffect(() => {
    if (tableData && !chartConfig) {
      const numericColumns = tableData.columns.filter(col => col.type === ColumnType.NUMBER);
      const categoricalColumns = tableData.columns.filter(col =>
        col.type === ColumnType.TEXT || col.type === ColumnType.DATE || col.type === ColumnType.SELECT
      );
      setChartConfig({
        xAxisColumn: categoricalColumns[0]?.id || tableData.columns[0]?.id || '',
        yAxisColumns: numericColumns.length > 0
          ? [{ columnId: numericColumns[0].id, aggregation: AggregationType.SUM }]
          : [{ columnId: tableData.columns[1]?.id || '', aggregation: AggregationType.SUM }],
        title: '',
        showDataLabels: true,
        showLegend: true,
        xAxisSort: 'none',
      });
    }
  }, [columnIds]);

  const loadData = async () => {
    try {
      // 如果已有数据（来自缓存），不显示 loading 状态，静默刷新
      if (!tableData) {
        setIsLoading(true);
      }
      setError(null);

      const dataService = new DataService(plugin.app);

      // 确定数据源
      const source = config.source || sourcePath;
      const data = await dataService.loadTableData(source, config.tableContent);

      setTableData(data);
    } catch (err: any) {
      setError(err.message);
      console.error('Error loading table data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 保存数据
  const handleSave = async (newData: TableData) => {
    try {
      const dataService = new DataService(plugin.app);
      await dataService.saveTableData(newData);
      setTableData(newData);
    } catch (err) {
      console.error('Error saving table data:', err);
      throw err;
    }
  };

  // 添加新行
  const handleAddRow = async (newRow: any) => {
    if (!tableData) return;

    const updatedData = {
      ...tableData,
      rows: [...tableData.rows, newRow]
    };

    try {
      await handleSave(updatedData);
    } catch (err) {
      console.error('Error adding row:', err);
      alert('添加行失败,请重试');
    }
  };

  // 添加空白新行
  const handleAddNewRow = async () => {
    if (!tableData) return;

    const newRow = {
      id: `row-${Date.now()}`,
      cells: tableData.columns.reduce((acc, col) => {
        acc[col.id] = '';
        return acc;
      }, {} as Record<string, any>)
    };

    await handleAddRow(newRow);
  };

  // 删除行
  const handleDeleteRow = async (rowId: string) => {
    if (!tableData) return;

    const updatedData = {
      ...tableData,
      rows: tableData.rows.filter(row => row.id !== rowId)
    };

    try {
      await handleSave(updatedData);
    } catch (err) {
      console.error('Error deleting row:', err);
      alert('删除行失败,请重试');
    }
  };

  // 筛选处理
  const handleFilter = (columnId: string, value: string) => {
    setColumnFilters(prev => ({ ...prev, [columnId]: value }));
  };

  // 切换列可见性
  const handleToggleColumnVisibility = (columnId: string) => {
    setVisibleColumns(prev =>
      prev.includes(columnId)
        ? prev.filter(id => id !== columnId)
        : [...prev, columnId]
    );
  };

  // 切换所有列可见性
  const handleToggleAllColumnsVisibility = () => {
    if (!tableData) return;
    setVisibleColumns(prev =>
      prev.length === tableData.columns.length
        ? []
        : tableData.columns.map(col => col.id)
    );
  };

  // 处理图表类型变化
  const handleChartTypeChange = (type: ChartType) => {
    setChartType(type);
  };

  // 加载中状态
  if (isLoading) {
    return (
      <div className="tableview-loading">
        <div className="loading-spinner"></div>
        <div>正在加载表格数据...</div>
      </div>
    );
  }

  // 错误状态
  if (error) {
    return (
      <div className="tableview-error">
        <div className="error-icon">⚠️</div>
        <div className="error-message">{error}</div>
        <button onClick={loadData}>重试</button>
      </div>
    );
  }

  // 无数据状态
  if (!tableData) {
    return (
      <div className="tableview-empty">
        <div>未找到表格数据</div>
      </div>
    );
  }

  // 渲染视图
  const renderView = () => {
    switch (currentView) {
      case ViewType.TABLE:
        return (
          <TableView
            tableData={tableData}
            onSave={handleSave}
            settings={plugin.settings}
            columnFilters={columnFilters}
            visibleColumns={visibleColumns}
            onDeleteRow={handleDeleteRow}
            onAddRow={handleAddNewRow}
          />
        );
      case ViewType.CHART:
        return chartConfig ? (
          <ChartView
            ref={chartRef}
            tableData={tableData}
            settings={plugin.settings}
            chartType={chartType}
            chartConfig={chartConfig}
          />
        ) : null;
      case ViewType.CALENDAR:
        return (
          <CalendarView
            tableData={tableData}
            settings={plugin.settings}
          />
        );
      case ViewType.KANBAN:
        return (
          <KanbanView
            tableData={tableData}
            settings={plugin.settings}
          />
        );
      default:
        return <div>不支持的视图类型</div>;
    }
  };

  return (
    <div className="tableview-container">
      <div className="tableview-header">
        <ViewSwitcher
          currentView={currentView}
          onViewChange={setCurrentView}
        />
        <Toolbar
          tableData={tableData}
          currentView={currentView}
          onRefresh={loadData}
          onAddRow={handleAddRow}
          onFilter={handleFilter}
          onToggleColumnVisibility={handleToggleColumnVisibility}
          onToggleAllColumnsVisibility={handleToggleAllColumnsVisibility}
          visibleColumns={visibleColumns}
          chartType={chartType}
          onChartTypeChange={handleChartTypeChange}
          chartRef={chartRef}
          chartConfig={chartConfig}
          onChartConfigChange={setChartConfig}
        />
      </div>
      <div className="tableview-content">
        {renderView()}
      </div>
    </div>
  );
};

export default TableViewContainer;
