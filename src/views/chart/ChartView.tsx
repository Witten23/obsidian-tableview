import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { EChartsOption } from 'echarts';
import { TableData, ColumnType, AggregationType } from '../../types/table';
import { TableViewSettings } from '../../settings/defaultSettings';
import { ChartType, ChartConfig } from '../../types/chart';
import { ChartService } from '../../services/ChartService';
import { t } from '../../i18n/translations';

interface ChartViewProps {
  tableData: TableData;
  settings: TableViewSettings;
}

/**
 * 图表视图组件
 */
const ChartView: React.FC<ChartViewProps> = ({
  tableData,
  settings
}) => {
  const lang = settings.language;
  const chartRef = useRef<ReactECharts>(null);

  // 获取数字列和日期列
  const numericColumns = useMemo(() =>
    tableData.columns.filter(col => col.type === ColumnType.NUMBER),
    [tableData.columns]
  );

  const categoricalColumns = useMemo(() =>
    tableData.columns.filter(col =>
      col.type === ColumnType.TEXT ||
      col.type === ColumnType.DATE ||
      col.type === ColumnType.SELECT
    ),
    [tableData.columns]
  );

  // 图表配置状态
  const [chartType, setChartType] = useState<ChartType>(
    (settings.defaultChartType as ChartType) || 'bar'
  );

  const [chartConfig, setChartConfig] = useState<ChartConfig>(() => ({
    xAxisColumn: categoricalColumns[0]?.id || tableData.columns[0]?.id || '',
    yAxisColumns: numericColumns.length > 0
      ? [numericColumns[0].id]
      : [tableData.columns[1]?.id || ''],
    title: 'Chart',
    showDataLabels: true,
    showLegend: true,
    aggregation: AggregationType.SUM,
    xAxisSort: 'none',
  }));

  // 生成图表配置
  const chartOption = useMemo(() => {
    try {
      if (!chartConfig.xAxisColumn || chartConfig.yAxisColumns.length === 0) {
        return null;
      }

      const option = ChartService.generateChartOption(
        tableData,
        chartType,
        chartConfig
      );

      // 应用主题
      const isDark = document.body.classList.contains('theme-dark');
      return ChartService.applyTheme(option, isDark);
    } catch (error) {
      console.error('Failed to generate chart:', error);
      return null;
    }
  }, [tableData, chartType, chartConfig]);

  // 处理图表类型切换
  const handleChartTypeChange = (type: ChartType) => {
    setChartType(type);
  };

  // 处理 X 轴列变化
  const handleXAxisChange = (columnId: string) => {
    setChartConfig(prev => ({
      ...prev,
      xAxisColumn: columnId,
    }));
  };

  // 处理 Y 轴列变化
  const handleYAxisChange = (columnId: string, checked: boolean) => {
    setChartConfig(prev => {
      const yAxisColumns = checked
        ? [...prev.yAxisColumns, columnId]
        : prev.yAxisColumns.filter(id => id !== columnId);

      return {
        ...prev,
        yAxisColumns,
      };
    });
  };

  // 处理聚合方式变化
  const handleAggregationChange = (aggregation: string) => {
    setChartConfig(prev => ({
      ...prev,
      aggregation: aggregation as AggregationType,
    }));
  };

  // 处理 X 轴排序变化
  const handleXAxisSortChange = (sort: 'none' | 'asc' | 'desc') => {
    setChartConfig(prev => ({
      ...prev,
      xAxisSort: sort,
    }));
  };

  // 处理图表导出为 PNG
  const handleExportPNG = () => {
    if (!chartRef.current) return;

    const echartsInstance = chartRef.current.getEchartsInstance();
    const url = echartsInstance.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#fff',
    });

    // 创建下载链接
    const link = document.createElement('a');
    link.download = `chart-${Date.now()}.png`;
    link.href = url;
    link.click();
  };

  // 处理图表导出为 SVG
  const handleExportSVG = () => {
    if (!chartRef.current) return;

    const echartsInstance = chartRef.current.getEchartsInstance();
    const url = echartsInstance.getDataURL({
      type: 'svg',
      backgroundColor: '#fff',
    });

    // 创建下载链接
    const link = document.createElement('a');
    link.download = `chart-${Date.now()}.svg`;
    link.href = url;
    link.click();
  };

  // 处理数据标签显示切换
  const handleToggleDataLabels = () => {
    setChartConfig(prev => ({
      ...prev,
      showDataLabels: !prev.showDataLabels,
    }));
  };

  // 处理图例显示切换
  const handleToggleLegend = () => {
    setChartConfig(prev => ({
      ...prev,
      showLegend: !prev.showLegend,
    }));
  };

  // 处理平滑折线切换
  const handleToggleSmoothLine = () => {
    setChartConfig(prev => ({
      ...prev,
      smoothLine: !prev.smoothLine,
    }));
  };

  if (tableData.rows.length === 0) {
    return (
      <div className="chart-view">
        <div className="chart-placeholder">
          <p>{t(lang, 'chart.noData')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chart-view">
      {/* 图表配置面板 */}
      <div className="chart-controls">
        <div className="chart-controls-section">
          <label className="control-label">{t(lang, 'chart.chartType')}:</label>
          <div className="chart-type-buttons">
            {(['bar', 'line', 'pie', 'doughnut', 'area', 'scatter'] as ChartType[]).map(type => (
              <button
                key={type}
                className={`chart-type-btn ${chartType === type ? 'active' : ''}`}
                onClick={() => handleChartTypeChange(type)}
              >
                {t(lang, `chart.${type}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="chart-controls-section">
          <label className="control-label">{t(lang, 'chart.export')}:</label>
          <div className="chart-export-buttons">
            <button
              className="chart-export-btn"
              onClick={handleExportPNG}
              title="Export as PNG"
            >
              PNG
            </button>
            <button
              className="chart-export-btn"
              onClick={handleExportSVG}
              title="Export as SVG"
            >
              SVG
            </button>
          </div>
        </div>

        <div className="chart-controls-section">
          <label className="control-label">{t(lang, 'chart.xAxis')}:</label>
          <select
            className="chart-select"
            value={chartConfig.xAxisColumn}
            onChange={e => handleXAxisChange(e.target.value)}
          >
            {tableData.columns.map(col => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="chart-controls-section">
          <label className="control-label">{t(lang, 'chart.xAxisSort')}:</label>
          <select
            className="chart-select"
            value={chartConfig.xAxisSort || 'none'}
            onChange={e => handleXAxisSortChange(e.target.value as 'none' | 'asc' | 'desc')}
          >
            <option value="none">{t(lang, 'chart.none')}</option>
            <option value="asc">{t(lang, 'chart.ascending')}</option>
            <option value="desc">{t(lang, 'chart.descending')}</option>
          </select>
        </div>

        <div className="chart-controls-section">
          <label className="control-label">{t(lang, 'chart.yAxis')}:</label>
          <div className="chart-checkbox-group">
            {numericColumns.map(col => (
              <label key={col.id} className="chart-checkbox-label">
                <input
                  type="checkbox"
                  checked={chartConfig.yAxisColumns.includes(col.id)}
                  onChange={e => handleYAxisChange(col.id, e.target.checked)}
                />
                {col.name}
              </label>
            ))}
            {numericColumns.length === 0 && (
              <span className="text-muted">{t(lang, 'chart.noNumericColumns')}</span>
            )}
          </div>
        </div>

        <div className="chart-controls-section">
          <label className="control-label">{t(lang, 'chart.aggregation')}:</label>
          <select
            className="chart-select"
            value={chartConfig.aggregation || AggregationType.SUM}
            onChange={e => handleAggregationChange(e.target.value)}
          >
            <option value={AggregationType.SUM}>{t(lang, 'chart.sum')}</option>
            <option value={AggregationType.COUNT}>{t(lang, 'chart.count')}</option>
            <option value={AggregationType.AVERAGE}>{t(lang, 'chart.average')}</option>
            <option value={AggregationType.MIN}>{t(lang, 'chart.min')}</option>
            <option value={AggregationType.MAX}>{t(lang, 'chart.max')}</option>
          </select>
        </div>

        <div className="chart-controls-section">
          <label className="control-label">{t(lang, 'chart.options')}:</label>
          <div className="chart-checkbox-group">
            <label className="chart-checkbox-label">
              <input
                type="checkbox"
                checked={chartConfig.showDataLabels !== false}
                onChange={handleToggleDataLabels}
              />
              {t(lang, 'chart.showDataLabels')}
            </label>
            <label className="chart-checkbox-label">
              <input
                type="checkbox"
                checked={chartConfig.showLegend !== false}
                onChange={handleToggleLegend}
              />
              {t(lang, 'chart.showLegend')}
            </label>
            {(chartType === 'line' || chartType === 'area') && (
              <label className="chart-checkbox-label">
                <input
                  type="checkbox"
                  checked={chartConfig.smoothLine || false}
                  onChange={handleToggleSmoothLine}
                />
                {t(lang, 'chart.smoothLine')}
              </label>
            )}
          </div>
        </div>
      </div>

      {/* 图表容器 */}
      <div className="chart-container">
        {chartOption ? (
          <ReactECharts
            ref={chartRef}
            option={chartOption}
            style={{ height: '500px', width: '100%' }}
            notMerge={true}
            lazyUpdate={true}
          />
        ) : (
          <div className="chart-placeholder">
            <p>Unable to generate chart with current configuration</p>
            <p>Please check your data and settings</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChartView;
