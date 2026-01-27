import React, { useMemo, useRef, forwardRef, useImperativeHandle } from 'react';
import ReactECharts from 'echarts-for-react';
import { TableData } from '../../types/table';
import { TableViewSettings } from '../../settings/defaultSettings';
import { ChartType, ChartConfig } from '../../types/chart';
import { ChartService } from '../../services/ChartService';
import { t } from '../../i18n/translations';

export interface ChartViewHandle {
  getEchartsInstance: () => any;
}

interface ChartViewProps {
  tableData: TableData;
  settings: TableViewSettings;
  chartType: ChartType;
  chartConfig: ChartConfig;
}

const ChartView = forwardRef<ChartViewHandle, ChartViewProps>(({
  tableData,
  settings,
  chartType,
  chartConfig
}, ref) => {
  const lang = settings.language;
  const chartRef = useRef<ReactECharts>(null);

  useImperativeHandle(ref, () => ({
    getEchartsInstance: () => {
      if (chartRef.current) {
        return chartRef.current.getEchartsInstance();
      }
      return null;
    }
  }));

  const chartOption = useMemo(() => {
    try {
      if (!chartConfig.xAxisColumn || chartConfig.yAxisColumns.length === 0) {
        return null;
      }
      const option = ChartService.generateChartOption(tableData, chartType, chartConfig);
      const isDark = document.body.classList.contains('theme-dark');
      return ChartService.applyTheme(option, isDark);
    } catch (error) {
      console.error('Failed to generate chart:', error);
      return null;
    }
  }, [tableData, chartType, chartConfig]);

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
});

ChartView.displayName = 'ChartView';

export default ChartView;
