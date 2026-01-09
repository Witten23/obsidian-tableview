/**
 * 插件设置接口
 */
export interface TableViewSettings {
  // 通用设置
  language: 'en' | 'zh-CN';

  // 表格视图设置
  defaultView: 'table' | 'chart' | 'calendar' | 'kanban';
  showRowNumbers: boolean;
  enableSorting: boolean;
  enableFiltering: boolean;
  enableGrouping: boolean;
  enableEditing: boolean;
  enableAggregation: boolean;
  pageSize: number;

  // 表格样式设置
  tableFontSize: number;      // 表格字体大小 (px)
  tableRowHeight: number;      // 表格行高 (px)

  // 图表视图设置
  defaultChartType: string;
  chartColors: string[];

  // 日历视图设置
  firstDayOfWeek: number;
  dateFormat: string;

  // 性能设置
  maxRows: number;
  enableVirtualScroll: boolean;
}

/**
 * 默认设置
 */
export const DEFAULT_SETTINGS: TableViewSettings = {
  // 通用设置
  language: 'zh-CN', // 默认中文

  // 表格视图
  defaultView: 'table',
  showRowNumbers: true,
  enableSorting: true,
  enableFiltering: true,
  enableGrouping: true,
  enableEditing: true,
  enableAggregation: true,
  pageSize: 50,

  // 表格样式
  tableFontSize: 14,        // 默认 14px
  tableRowHeight: 36,       // 默认 36px

  // 图表视图
  defaultChartType: 'bar',
  chartColors: [
    '#5470c6', '#91cc75', '#fac858', '#ee6666',
    '#73c0de', '#3ba272', '#fc8452', '#9a60b4'
  ],

  // 日历视图
  firstDayOfWeek: 1, // 周一
  dateFormat: 'YYYY-MM-DD',

  // 性能
  maxRows: 1000,
  enableVirtualScroll: true
};
