import { AggregationType } from './table';

/**
 * 图表类型字符串
 */
export type ChartType = 'bar' | 'line' | 'pie' | 'doughnut' | 'area' | 'scatter';

/**
 * 颜色方案类型
 */
export type ColorScheme = 'auto' | 'colorful' | 'gray' | 'blue' | 'yellow' | 'green' | 'purple' | 'teal' | 'orange' | 'pink' | 'red';

/**
 * 颜色方案定义
 */
export const COLOR_SCHEMES: Record<ColorScheme, { label: string; colors: string[] }> = {
  auto: {
    label: '自动',
    colors: ['#5B8FF9', '#61DDAA', '#F6BD16', '#7262FD', '#E8684A', '#78D3F8', '#9661BC', '#F6903D', '#008685', '#F08BB4'],
  },
  colorful: {
    label: '彩色',
    colors: ['#5B8FF9', '#61DDAA', '#F6BD16', '#7262FD', '#E8684A', '#78D3F8', '#9661BC', '#F6903D', '#008685', '#F08BB4'],
  },
  gray: {
    label: '黑白',
    colors: ['#4A4A4A', '#6B6B6B', '#8C8C8C', '#ADADAD', '#CECECE', '#E0E0E0', '#5A5A5A', '#7B7B7B', '#9C9C9C', '#BDBDBD'],
  },
  blue: {
    label: '蓝色',
    colors: ['#1E3A5F', '#2E5B8A', '#4A90D9', '#74B9FF', '#A0D2FF', '#C9E4FF', '#3B6FA0', '#5A8FC0', '#7AAFDF', '#9ACFFF'],
  },
  yellow: {
    label: '黄色',
    colors: ['#B8860B', '#DAA520', '#F4C430', '#FFD700', '#FFE44D', '#FFF0A0', '#C4962E', '#DEB040', '#F5CA50', '#FFE070'],
  },
  green: {
    label: '绿色',
    colors: ['#1D6B4D', '#2E8B67', '#3CB371', '#66CDAA', '#98E4C2', '#C8F7DC', '#2A7D5A', '#3E9D74', '#52BD8E', '#7DDDB0'],
  },
  purple: {
    label: '紫色',
    colors: ['#4B2D73', '#6B3FA0', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#5C3D8A', '#7C5DB0', '#9C7DD6', '#BC9DFC'],
  },
  teal: {
    label: '蓝绿色',
    colors: ['#0D5C5C', '#148F8F', '#14B8B8', '#2DD4D4', '#5EEAD4', '#99F6E4', '#1A7070', '#25A0A0', '#30D0D0', '#60F0E0'],
  },
  orange: {
    label: '橙色',
    colors: ['#C2410C', '#EA580C', '#F97316', '#FB923C', '#FDBA74', '#FED7AA', '#D4520E', '#F26810', '#FF8830', '#FFA860'],
  },
  pink: {
    label: '粉色',
    colors: ['#9D174D', '#BE185D', '#DB2777', '#EC4899', '#F472B6', '#FBCFE8', '#AD2760', '#CD3878', '#ED5898', '#FF78B8'],
  },
  red: {
    label: '红色',
    colors: ['#991B1B', '#B91C1C', '#DC2626', '#EF4444', '#F87171', '#FECACA', '#A92B2B', '#C93C3C', '#E95C5C', '#FF7C7C'],
  },
};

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
  colorScheme?: ColorScheme;     // 颜色方案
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
