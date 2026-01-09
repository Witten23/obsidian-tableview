import { CellValue, ColumnType } from '../types/table';

/**
 * 验证规则接口
 */
export interface ValidationRule {
  type: 'required' | 'min' | 'max' | 'minLength' | 'maxLength' | 'pattern' | 'custom';
  value?: any;
  message: string;
  validator?: (value: CellValue) => boolean;
}

/**
 * 验证结果接口
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * 数据验证工具类
 */
export class CellValidator {
  /**
   * 验证单元格值
   */
  static validate(
    value: CellValue,
    columnType: ColumnType,
    rules: ValidationRule[] = []
  ): ValidationResult {
    const errors: string[] = [];

    // 类型验证
    const typeError = this.validateType(value, columnType);
    if (typeError) {
      errors.push(typeError);
    }

    // 规则验证
    for (const rule of rules) {
      const ruleError = this.validateRule(value, rule);
      if (ruleError) {
        errors.push(ruleError);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * 验证类型
   */
  private static validateType(value: CellValue, columnType: ColumnType): string | null {
    if (value === null || value === undefined || value === '') {
      return null; // 空值由 required 规则处理
    }

    switch (columnType) {
      case ColumnType.NUMBER:
        if (typeof value !== 'number' || isNaN(value)) {
          return 'Value must be a valid number';
        }
        break;

      case ColumnType.DATE:
        if (!(value instanceof Date) || isNaN(value.getTime())) {
          return 'Value must be a valid date';
        }
        break;

      case ColumnType.CHECKBOX:
        if (typeof value !== 'boolean') {
          return 'Value must be a boolean';
        }
        break;

      case ColumnType.TAG:
      case ColumnType.MULTI_SELECT:
        if (!Array.isArray(value)) {
          return 'Value must be an array';
        }
        break;
    }

    return null;
  }

  /**
   * 验证单个规则
   */
  private static validateRule(value: CellValue, rule: ValidationRule): string | null {
    switch (rule.type) {
      case 'required':
        if (value === null || value === undefined || value === '') {
          return rule.message || 'This field is required';
        }
        break;

      case 'min':
        if (typeof value === 'number' && value < rule.value) {
          return rule.message || `Value must be at least ${rule.value}`;
        }
        break;

      case 'max':
        if (typeof value === 'number' && value > rule.value) {
          return rule.message || `Value must be at most ${rule.value}`;
        }
        break;

      case 'minLength':
        if (typeof value === 'string' && value.length < rule.value) {
          return rule.message || `Length must be at least ${rule.value}`;
        }
        break;

      case 'maxLength':
        if (typeof value === 'string' && value.length > rule.value) {
          return rule.message || `Length must be at most ${rule.value}`;
        }
        break;

      case 'pattern':
        if (typeof value === 'string' && rule.value instanceof RegExp) {
          if (!rule.value.test(value)) {
            return rule.message || 'Value does not match the required pattern';
          }
        }
        break;

      case 'custom':
        if (rule.validator && !rule.validator(value)) {
          return rule.message || 'Validation failed';
        }
        break;
    }

    return null;
  }

  /**
   * 验证数字范围
   */
  static validateNumberRange(value: number, min?: number, max?: number): ValidationResult {
    const errors: string[] = [];

    if (min !== undefined && value < min) {
      errors.push(`Value must be at least ${min}`);
    }

    if (max !== undefined && value > max) {
      errors.push(`Value must be at most ${max}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * 验证字符串长度
   */
  static validateStringLength(
    value: string,
    minLength?: number,
    maxLength?: number
  ): ValidationResult {
    const errors: string[] = [];

    if (minLength !== undefined && value.length < minLength) {
      errors.push(`Length must be at least ${minLength}`);
    }

    if (maxLength !== undefined && value.length > maxLength) {
      errors.push(`Length must be at most ${maxLength}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * 验证日期范围
   */
  static validateDateRange(value: Date, min?: Date, max?: Date): ValidationResult {
    const errors: string[] = [];

    if (min && value < min) {
      errors.push(`Date must be after ${min.toISOString().split('T')[0]}`);
    }

    if (max && value > max) {
      errors.push(`Date must be before ${max.toISOString().split('T')[0]}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
