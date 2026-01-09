import React, { useRef, useEffect } from 'react';
import { CellValue } from '../../types/table';

interface DateEditorProps {
  value: CellValue;
  onChange: (value: CellValue) => void;
  onSave: () => void;
  onCancel: () => void;
  autoFocus?: boolean;
}

/**
 * 日期编辑器组件
 * 支持日期选择
 */
const DateEditor: React.FC<DateEditorProps> = ({
  value,
  onChange,
  onSave,
  onCancel,
  autoFocus = true,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value;
    if (dateValue) {
      onChange(new Date(dateValue));
    } else {
      onChange(null);
    }
  };

  // 格式化日期为 YYYY-MM-DD
  const formatDateForInput = (val: CellValue): string => {
    if (!val) return '';

    let date: Date;
    if (val instanceof Date) {
      date = val;
    } else if (typeof val === 'string') {
      date = new Date(val);
    } else {
      return '';
    }

    if (isNaN(date.getTime())) return '';

    return date.toISOString().split('T')[0];
  };

  return (
    <input
      ref={inputRef}
      type="date"
      className="cell-editor date-editor"
      value={formatDateForInput(value)}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={onSave}
    />
  );
};

export default DateEditor;
