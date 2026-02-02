import { EChartsOption } from 'echarts';
import { TableData, Row, Column, ColumnType, CellValue, AggregationType } from '../types/table';
import { ChartType, ChartConfig, YAxisColumnConfig, COLOR_SCHEMES } from '../types/chart';

/**
 * 图表数据点
 */
export interface ChartDataPoint {
  name: string;
  value: number | string;
  category?: string;
}

/**
 * 图表数据集
 */
export interface ChartDataset {
  labels: string[];
  series: {
    name: string;
    data: number[];
    type?: string;
  }[];
}

/**
 * 图表配置服务
 * 负责将表格数据转换为 ECharts 配置
 */
export class ChartService {
  /**
   * 根据图表类型生成 ECharts 配置
   */
  static generateChartOption(
    tableData: TableData,
    chartType: ChartType,
    config: ChartConfig
  ): EChartsOption {
    const dataset = this.prepareDataset(tableData, config);

    switch (chartType) {
      case 'bar':
        return this.generateBarChartOption(dataset, config);
      case 'line':
        return this.generateLineChartOption(dataset, config);
      case 'pie':
        return this.generatePieChartOption(dataset, config);
      case 'doughnut':
        return this.generateDoughnutChartOption(dataset, config);
      case 'area':
        return this.generateAreaChartOption(dataset, config);
      case 'scatter':
        return this.generateScatterChartOption(dataset, config);
      default:
        return this.generateBarChartOption(dataset, config);
    }
  }

  /**
   * 准备数据集
   */
  private static prepareDataset(
    tableData: TableData,
    config: ChartConfig
  ): ChartDataset {
    const { xAxisColumn, yAxisColumns, xAxisSort = 'none', ignoreZero = false } = config;

    // 获取 X 轴列
    const xColumn = tableData.columns.find(col => col.id === xAxisColumn);
    if (!xColumn) {
      throw new Error('X axis column not found');
    }

    // 获取 Y 轴列及其聚合方式
    const yConfigs = yAxisColumns
      .map(yc => ({
        column: tableData.columns.find(col => col.id === yc.columnId),
        aggregation: yc.aggregation,
      }))
      .filter((item): item is { column: Column; aggregation: AggregationType } => item.column !== undefined);

    if (yConfigs.length === 0) {
      throw new Error('No Y axis columns found');
    }

    // 按 X 轴值分组数据
    const groupedData = new Map<string, Row[]>();
    tableData.rows.forEach(row => {
      const xValue = this.formatValue(row.cells[xAxisColumn], xColumn.type);
      if (!groupedData.has(xValue)) {
        groupedData.set(xValue, []);
      }
      groupedData.get(xValue)!.push(row);
    });

    // 提取标签
    let labels = Array.from(groupedData.keys());

    // 字母排序
    if (xAxisSort === 'asc') {
      labels.sort((a, b) => a.localeCompare(b));
    } else if (xAxisSort === 'desc') {
      labels.sort((a, b) => b.localeCompare(a));
    }

    // 提取系列数据 - 每个 Y 轴使用独立聚合
    const series = yConfigs.map(({ column, aggregation }) => {
      const data = labels.map(label => {
        const rows = groupedData.get(label) || [];
        const values = rows.map(row => this.toNumber(row.cells[column.id]));
        return this.aggregate(values, aggregation);
      });

      return {
        name: column.name,
        data,
        type: 'bar',
      };
    });

    // 基于Y轴值排序
    if ((xAxisSort === 'value_asc' || xAxisSort === 'value_desc') && series.length > 0) {
      const firstSeriesData = series[0].data;
      const indices = labels.map((_, i) => i);
      indices.sort((a, b) => xAxisSort === 'value_asc'
        ? firstSeriesData[a] - firstSeriesData[b]
        : firstSeriesData[b] - firstSeriesData[a]
      );
      labels = indices.map(i => labels[i]);
      series.forEach(s => {
        const sortedData = indices.map(i => s.data[i]);
        s.data = sortedData;
      });
    }

    // 忽略零值：过滤掉所有系列值都为 0 的标签
    if (ignoreZero) {
      const filteredIndices = labels.map((_, i) =>
        series.some(s => s.data[i] !== 0)
      );
      labels = labels.filter((_, i) => filteredIndices[i]);
      series.forEach(s => {
        s.data = s.data.filter((_, i) => filteredIndices[i]);
      });
    }

    return { labels, series };
  }

  /**
   * 聚合数值数组
   */
  private static aggregate(values: number[], type: AggregationType | string): number {
    if (values.length === 0) return 0;

    let result: number;
    switch (type) {
      case AggregationType.SUM:
      case 'sum':
        result = values.reduce((sum, val) => sum + val, 0);
        break;
      case AggregationType.COUNT:
      case 'count':
        return values.length;
      case AggregationType.AVERAGE:
      case 'average':
        result = values.reduce((sum, val) => sum + val, 0) / values.length;
        break;
      case AggregationType.MIN:
      case 'min':
        return Math.min(...values);
      case AggregationType.MAX:
      case 'max':
        return Math.max(...values);
      case AggregationType.MEDIAN:
      case 'median':
        const sorted = [...values].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        result = sorted.length % 2 === 0
          ? (sorted[mid - 1] + sorted[mid]) / 2
          : sorted[mid];
        break;
      default:
        result = values.reduce((sum, val) => sum + val, 0);
    }
    // 修复浮点数精度问题，保留2位小数
    return Math.round(result * 100) / 100;
  }

  /**
   * 获取颜色方案的颜色数组
   */
  private static getColors(config: ChartConfig): string[] {
    const scheme = config.colorScheme || 'auto';
    return COLOR_SCHEMES[scheme]?.colors || COLOR_SCHEMES.auto.colors;
  }

  /**
   * 生成柱状图配置
   */
  private static generateBarChartOption(
    dataset: ChartDataset,
    config: ChartConfig
  ): EChartsOption {
    const colors = this.getColors(config);
    return {
      color: colors,
      title: {
        text: config.title || '',
        show: !!config.title,
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      legend: {
        show: config.showLegend !== false,
        top: 'bottom',
        data: dataset.series.map(s => s.name),
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: dataset.labels,
        axisLabel: {
          rotate: config.rotateLabels ? 45 : 0,
        },
      },
      yAxis: {
        type: 'value',
      },
      series: dataset.series.map(s => ({
        name: s.name,
        type: 'bar',
        data: s.data.map((val, i) => ({
          value: val,
          itemStyle: { color: colors[i % colors.length] },
        })),
        barMaxWidth: 30,
        label: {
          show: config.showDataLabels || false,
          position: 'top',
        },
        emphasis: {
          focus: 'series',
        },
      })),
    };
  }

  /**
   * 生成折线图配置
   */
  private static generateLineChartOption(
    dataset: ChartDataset,
    config: ChartConfig
  ): EChartsOption {
    const colors = this.getColors(config);
    return {
      color: colors,
      title: {
        text: config.title || '',
        show: !!config.title,
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        show: config.showLegend !== false,
        top: 'bottom',
        data: dataset.series.map(s => s.name),
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dataset.labels,
      },
      yAxis: {
        type: 'value',
      },
      series: dataset.series.map(s => ({
        name: s.name,
        type: 'line',
        data: s.data,
        smooth: config.smoothLine || false,
        label: {
          show: config.showDataLabels || false,
          position: 'top',
        },
        emphasis: {
          focus: 'series',
        },
      })),
    };
  }

  /**
   * 生成饼图配置
   */
  private static generatePieChartOption(
    dataset: ChartDataset,
    config: ChartConfig
  ): EChartsOption {
    const colors = this.getColors(config);
    // 饼图只使用第一个系列的数据
    const seriesData = dataset.labels.map((label, index) => ({
      name: label,
      value: dataset.series[0]?.data[index] || 0,
    }));

    return {
      color: colors,
      title: {
        text: config.title || '',
        show: !!config.title,
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)',
      },
      legend: {
        show: config.showLegend !== false,
        top: 'bottom',
        data: dataset.labels,
      },
      series: [
        {
          name: dataset.series[0]?.name || 'Data',
          type: 'pie',
          radius: config.showPercentage ? ['40%', '70%'] : '70%',
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: config.showDataLabels !== false,
            formatter: '{b}: {d}%',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
            },
          },
          data: seriesData,
        },
      ],
    };
  }

  /**
   * 生成环形图配置
   */
  private static generateDoughnutChartOption(
    dataset: ChartDataset,
    config: ChartConfig
  ): EChartsOption {
    const pieOption = this.generatePieChartOption(dataset, config);

    // 修改为环形图
    if (pieOption.series && Array.isArray(pieOption.series) && pieOption.series[0]) {
      (pieOption.series[0] as any).radius = ['40%', '70%'];
    }

    if (pieOption.title && typeof pieOption.title === 'object' && !Array.isArray(pieOption.title)) {
      pieOption.title.text = config.title || '';
      pieOption.title.show = !!config.title;
    }

    return pieOption;
  }

  /**
   * 生成面积图配置
   */
  private static generateAreaChartOption(
    dataset: ChartDataset,
    config: ChartConfig
  ): EChartsOption {
    const lineOption = this.generateLineChartOption(dataset, config);

    // 添加面积填充
    if (lineOption.series && Array.isArray(lineOption.series)) {
      lineOption.series = lineOption.series.map(s => ({
        ...s,
        areaStyle: {},
      }));
    }

    if (lineOption.title && typeof lineOption.title === 'object' && !Array.isArray(lineOption.title)) {
      lineOption.title.text = config.title || '';
      lineOption.title.show = !!config.title;
    }

    return lineOption;
  }

  /**
   * 生成散点图配置
   */
  private static generateScatterChartOption(
    dataset: ChartDataset,
    config: ChartConfig
  ): EChartsOption {
    const colors = this.getColors(config);
    return {
      color: colors,
      title: {
        text: config.title || '',
        show: !!config.title,
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
      },
      legend: {
        show: config.showLegend !== false,
        top: 'bottom',
        data: dataset.series.map(s => s.name),
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: dataset.labels,
      },
      yAxis: {
        type: 'value',
      },
      series: dataset.series.map(s => ({
        name: s.name,
        type: 'scatter',
        data: s.data,
        symbolSize: 10,
        label: {
          show: config.showDataLabels || false,
          position: 'top',
        },
        emphasis: {
          focus: 'series',
        },
      })),
    };
  }

  /**
   * 格式化值为字符串
   */
  private static formatValue(value: CellValue, type: ColumnType): string {
    if (value === null || value === undefined) return '';

    switch (type) {
      case ColumnType.DATE:
        if (value instanceof Date) {
          return value.toISOString().split('T')[0];
        }
        return String(value);

      case ColumnType.NUMBER:
        if (typeof value === 'number') {
          return value.toString();
        }
        return String(value);

      default:
        return String(value);
    }
  }

  /**
   * 将值转换为数字
   */
  private static toNumber(value: CellValue): number {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const num = Number(value);
      return isNaN(num) ? 0 : num;
    }
    return 0;
  }

  /**
   * 应用主题配置
   */
  static applyTheme(option: EChartsOption, isDark: boolean): EChartsOption {
    const textColor = isDark ? '#e0e0e0' : '#333';
    const backgroundColor = isDark ? 'transparent' : 'transparent';

    return {
      ...option,
      backgroundColor,
      textStyle: {
        color: textColor,
      },
      title: {
        ...option.title,
        textStyle: {
          color: textColor,
        },
      },
      legend: {
        ...option.legend,
        textStyle: {
          color: textColor,
        },
      },
    };
  }
}
