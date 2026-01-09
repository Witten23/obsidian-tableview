import React, { useRef, useEffect } from 'react';
import { CellValue } from '../../types/table';

interface NumberEditorProps {
  value: CellValue;
  onChange: (value: CellValue) => void;
  onSave: () => void;
  onCancel: () => void;
  autoFocus?: boolean;
}

/**
 * 数字编辑器组件
 * 支持整数和小数编辑
 */
const NumberEditor: React.FC<NumberEditorProps> = ({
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
      // number input 不支持 setSelectionRange，使用 setTimeout 延迟选中
      setTimeout(() => {
        if (inputRef.current) {
          try {
            const len = inputRef.current.value.length;
            inputRef.current.setSelectionRange(len, len);
          } catch (e) {
            // number input 不支持，忽略错误
          }
        }
      }, 0);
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
    const inputValue = e.target.value;

    // 允许空值
    if (inputValue === '') {
      onChange(null);
      return;
    }

    // 转换为数字
    const numValue = Number(inputValue);
    if (!isNaN(numValue)) {
      onChange(numValue);
    }
  };

  return (
    <input
      ref={inputRef}
      type="number"
      className="cell-editor number-editor"
      value={value !== null && value !== undefined ? String(value) : ''}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={onSave}
      step="any"
    />
  );
};

export default NumberEditor;
