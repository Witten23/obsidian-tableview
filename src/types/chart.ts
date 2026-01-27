import { AggregationType } from './table';

/**
 * 图表类型字符串
 */
export type ChartType = 'bar' | 'line' | 'pie' | 'doughnut' | 'area' | 'scatter';

/**
 * Y 轴列配置（每个 Y 轴字段独立聚合）
 */
export interface YAxisColumnConfig {
  columnId: string;
  aggregation: AggregationType;
}

/**
 * 图表配置
 */
export interface ChartConfig {
  title?: string;                // 图表标题
  xAxisColumn: string;           // X 轴列 ID
  yAxisColumns: YAxisColumnConfig[]; // Y 轴列配置数组
  groupByColumn?: string;        // 分组列 ID
  xAxisSort?: 'none' | 'asc' | 'desc' | 'value_asc' | 'value_desc'; // X 轴排序
  ignoreZero?: boolean;          // 忽略零值
  showDataLabels?: boolean;      // 显示数据标签
  showLegend?: boolean;          // 显示图例
  showPercentage?: boolean;      // 显示百分比
  smoothLine?: boolean;          // 平滑折线
  rotateLabels?: boolean;        // 旋转标签
}

/**
 * 图表数据
 */
export interface ChartData {
  labels: string[];          // 标签数组
  datasets: ChartDataset[];  // 数据集
}

/**
 * 图表数据集
 */
export interface ChartDataset {
  label: string;             // 数据集标签
  data: number[];            // 数据数组
  backgroundColor?: string | string[]; // 背景色
  borderColor?: string | string[];     // 边框色
  borderWidth?: number;      // 边框宽度
}

/**
 * 图表配置
 */
export interface ChartConfiguration {
  type: ChartType;           // 图表类型
  data: ChartData;           // 图表数据
  options: ChartOptions;     // 图表选项
}

/**
 * 图表选项
 */
export interface ChartOptions {
  responsive?: boolean;      // 响应式
  maintainAspectRatio?: boolean; // 保持宽高比
  title?: ChartTitle;        // 标题
  legend?: ChartLegend;      // 图例
  tooltip?: ChartTooltip;    // 提示框
  axes?: ChartAxes;          // 坐标轴
}

/**
 * 图表标题
 */
export interface ChartTitle {
  display: boolean;
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

/**
 * 图表图例
 */
export interface ChartLegend {
  display: boolean;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

/**
 * 图表提示框
 */
export interface ChartTooltip {
  enabled: boolean;
  mode?: 'point' | 'nearest' | 'index' | 'dataset';
}

/**
 * 图表坐标轴
 */
export interface ChartAxes {
  x?: ChartAxis;
  y?: ChartAxis;
}

/**
 * 坐标轴配置
 */
export interface ChartAxis {
  display: boolean;
  title?: {
    display: boolean;
    text: string;
  };
  grid?: {
    display: boolean;
  };
}
