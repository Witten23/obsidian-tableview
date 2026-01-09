/**
 * 日历视图类型定义
 */

/**
 * 日历视图类型
 */
export type CalendarViewType = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'listWeek';

/**
 * 日历事件
 */
export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end?: Date;
  allDay?: boolean;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  extendedProps?: Record<string, any>;
}

/**
 * 日历配置
 */
export interface CalendarConfig {
  dateColumn: string;        // 日期列 ID
  endDateColumn?: string;    // 结束日期列 ID（可选）
  titleColumn: string;       // 标题列 ID
  colorColumn?: string;      // 颜色列 ID（可选）
  initialView: CalendarViewType; // 初始视图
  weekends: boolean;         // 显示周末
  firstDayOfWeek: number;    // 每周第一天（0=周日, 1=周一）
  showNow: boolean;          // 显示当前时间指示器
}

/**
 * 日历数据映射配置
 */
export interface CalendarDataMapping {
  dateField: string;
  endDateField?: string;
  titleField: string;
  colorField?: string;
  allDayField?: string;
}
