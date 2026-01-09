/**
 * 列类型枚举
 */
export enum ColumnType {
  TEXT = 'text',           // 文本
  NUMBER = 'number',       // 数字
  DATE = 'date',          // 日期
  SELECT = 'select',      // 单选
  MULTI_SELECT = 'multiSelect', // 多选
  CHECKBOX = 'checkbox',  // 复选框
  LINK = 'link',          // 链接
  TAG = 'tag'             // 标签
}

/**
 * 列定义
 */
export interface Column {
  id: string;                    // 列唯一标识
  name: string;                  // 列名称
  type: ColumnType;              // 列类型
  width?: number;                // 列宽度
  sortable?: boolean;            // 是否可排序
  filterable?: boolean;          // 是否可筛选
  editable?: boolean;            // 是否可编辑
  config?: ColumnConfig;         // 列配置
}

/**
 * 列配置
 */
export interface ColumnConfig {
  // Select 类型配置
  options?: string[];            // 选项列表
  colors?: Record<string, string>; // 选项颜色映射

  // Number 类型配置
  format?: string;               // 数字格式化
  precision?: number;            // 小数精度

  // Date 类型配置
  dateFormat?: string;           // 日期格式

  // 通用配置
  defaultValue?: any;            // 默认值
  required?: boolean;            // 是否必填
  validation?: ValidationRule;   // 验证规则
}

/**
 * 验证规则
 */
export interface ValidationRule {
  pattern?: RegExp;              // 正则验证
  min?: number;                  // 最小值
  max?: number;                  // 最大值
  minLength?: number;            // 最小长度
  maxLength?: number;            // 最大长度
  custom?: (value: any) => boolean | string; // 自定义验证
}

/**
 * 行数据
 */
export interface Row {
  id: string;                    // 行唯一标识
  cells: Record<string, CellValue>; // 单元格数据
  metadata?: RowMetadata;        // 行元数据
}

/**
 * 单元格值
 */
export type CellValue = string | number | boolean | Date | string[] | null;

/**
 * 行元数据
 */
export interface RowMetadata {
  lineNumber?: number;           // 源文件行号
  isNew?: boolean;               // 是否新增行
  isDeleted?: boolean;           // 是否删除
  isModified?: boolean;          // 是否修改
}

/**
 * 表格数据
 */
export interface TableData {
  columns: Column[];             // 列定义
  rows: Row[];                   // 行数据
  metadata: TableMetadata;       // 表格元数据
}

/**
 * 表格元数据
 */
export interface TableMetadata {
  sourceFile: string;            // 源文件路径
  sourceContent: string;         // 源 Markdown 内容
  startLine: number;             // 起始行号
  endLine: number;               // 结束行号
  totalRows: number;             // 总行数
  createdAt?: Date;              // 创建时间
  updatedAt?: Date;              // 更新时间
}

/**
 * 排序配置
 */
export interface SortConfig {
  columnId: string;              // 排序列
  direction: 'asc' | 'desc';     // 排序方向
}

/**
 * 筛选配置
 */
export interface FilterConfig {
  columnId: string;              // 筛选列
  operator: FilterOperator;      // 筛选操作符
  value: any;                    // 筛选值
}

/**
 * 筛选操作符
 */
export enum FilterOperator {
  EQUALS = 'equals',
  NOT_EQUALS = 'notEquals',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'notContains',
  STARTS_WITH = 'startsWith',
  ENDS_WITH = 'endsWith',
  GREATER_THAN = 'greaterThan',
  LESS_THAN = 'lessThan',
  GREATER_OR_EQUAL = 'greaterOrEqual',
  LESS_OR_EQUAL = 'lessOrEqual',
  IS_EMPTY = 'isEmpty',
  IS_NOT_EMPTY = 'isNotEmpty',
  IN = 'in',
  NOT_IN = 'notIn'
}

/**
 * 分组配置
 */
export interface GroupConfig {
  columnId: string;              // 分组列
  aggregation?: AggregationType; // 聚合类型
}

/**
 * 聚合类型
 */
export enum AggregationType {
  COUNT = 'count',
  SUM = 'sum',
  AVERAGE = 'average',
  MIN = 'min',
  MAX = 'max',
  MEDIAN = 'median',
  UNIQUE = 'unique'
}
