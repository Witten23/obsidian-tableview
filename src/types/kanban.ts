import { Row } from './table';

/**
 * 看板列类型
 */
export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
  collapsed?: boolean;
  color?: string;
}

/**
 * 看板卡片类型
 */
export interface KanbanCard {
  id: string;
  row: Row;
  title: string;
  description?: string;
  tags?: string[];
  priority?: string;
  assignee?: string;
  dueDate?: Date;
}

/**
 * 看板配置类型
 */
export interface KanbanConfig {
  groupByColumn: string;        // 分组依据的列 ID
  titleColumn: string;           // 卡片标题列 ID
  descriptionColumn?: string;    // 卡片描述列 ID
  tagsColumn?: string;           // 标签列 ID
  priorityColumn?: string;       // 优先级列 ID
  assigneeColumn?: string;       // 负责人列 ID
  dueDateColumn?: string;        // 截止日期列 ID
  columnOrder?: string[];        // 列顺序
  showCardCount?: boolean;       // 显示卡片数量
  allowDragAndDrop?: boolean;    // 允许拖拽
  compactMode?: boolean;         // 紧凑模式
}

/**
 * 看板数据类型
 */
export interface KanbanData {
  columns: KanbanColumn[];
  config: KanbanConfig;
}
