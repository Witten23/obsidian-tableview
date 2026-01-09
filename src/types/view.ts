import { SortConfig, FilterConfig, GroupConfig, AggregationType } from './table';

/**
 * 视图类型
 */
export enum ViewType {
  TABLE = 'table',
  CHART = 'chart',
  CALENDAR = 'calendar',
  KANBAN = 'kanban'
}

/**
 * 视图配置
 */
export interface ViewConfig {
  type: ViewType;                // 视图类型
  settings: ViewSettings;        // 视图设置
}

/**
 * 视图设置
 */
export type ViewSettings =
  | TableViewSettings
  | ChartViewSettings
  | CalendarViewSettings
  | KanbanViewSettings;

/**
 * 表格视图设置
 */
export interface TableViewSettings {
  sort?: SortConfig[];           // 排序配置
  filter?: FilterConfig[];       // 筛选配置
  groupBy?: GroupConfig;         // 分组配置
  hiddenColumns?: string[];      // 隐藏列
  columnOrder?: string[];        // 列顺序
  showRowNumbers?: boolean;      // 显示行号
  showAggregation?: boolean;     // 显示聚合统计
  enableGrouping?: boolean;      // 启用分组
  pageSize?: number;             // 分页大小
}

/**
 * 图表视图设置
 */
export interface ChartViewSettings {
  chartType: ChartType;          // 图表类型
  xAxis?: string;                // X 轴字段
  yAxis?: string;                // Y 轴字段
  groupBy?: string;              // 分组字段
  aggregation?: AggregationType; // 聚合方式
  sortBy?: 'value' | 'label';    // 排序方式
  sortDirection?: 'asc' | 'desc'; // 排序方向
  showLegend?: boolean;          // 显示图例
  showDataLabels?: boolean;      // 显示数据标签
  colors?: string[];             // 颜色配置
}

/**
 * 图表类型
 */
export enum ChartType {
  BAR = 'bar',
  LINE = 'line',
  PIE = 'pie',
  DOUGHNUT = 'doughnut',
  AREA = 'area',
  SCATTER = 'scatter'
}

/**
 * 日历视图设置
 */
export interface CalendarViewSettings {
  dateField: string;             // 日期字段
  labelField?: string;           // 标签字段
  colorField?: string;           // 颜色字段
  startDateField?: string;       // 开始日期字段
  endDateField?: string;         // 结束日期字段
  viewMode?: 'month' | 'week' | 'day'; // 视图模式
  firstDayOfWeek?: number;       // 每周第一天
  showWeekends?: boolean;        // 显示周末
  showWeekNumbers?: boolean;     // 显示周数
}

/**
 * 看板视图设置
 */
export interface KanbanViewSettings {
  groupBy: string;               // 分组字段
  cardTitle?: string;            // 卡片标题字段
  cardContent?: string[];        // 卡片内容字段
  sortBy?: string;               // 排序字段
  sortDirection?: 'asc' | 'desc'; // 排序方向
}

/**
 * 视图状态
 */
export interface ViewState {
  currentView: ViewType;         // 当前视图
  config: ViewConfig;            // 视图配置
  isLoading: boolean;            // 加载状态
  error?: string;                // 错误信息
}
