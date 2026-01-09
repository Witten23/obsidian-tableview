import React, { useRef, useEffect, useState } from 'react';
import { CellValue } from '../../types/table';

interface SelectEditorProps {
  value: CellValue;
  onChange: (value: CellValue) => void;
  onSave: () => void;
  onCancel: () => void;
  autoFocus?: boolean;
  options: string[];
  multiple?: boolean;
}

/**
 * 下拉选择器组件
 * 支持单选和多选
 */
const SelectEditor: React.FC<SelectEditorProps> = ({
  value,
  onChange,
  onSave,
  onCancel,
  autoFocus = true,
  options,
  multiple = false,
}) => {
  const selectRef = useRef<HTMLSelectElement>(null);
  const [selectedValues, setSelectedValues] = useState<string[]>(() => {
    if (multiple && Array.isArray(value)) {
      return value.map(String);
    }
    return value ? [String(value)] : [];
  });

  useEffect(() => {
    if (autoFocus && selectRef.current) {
      selectRef.current.focus();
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

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (multiple) {
      const selected = Array.from(e.target.selectedOptions).map(opt => opt.value);
      setSelectedValues(selected);
      onChange(selected);
    } else {
      const selected = e.target.value;
      setSelectedValues([selected]);
      onChange(selected);
      // 单选时选择后立即保存
      setTimeout(onSave, 100);
    }
  };

  return (
    <select
      ref={selectRef}
      className={`cell-editor select-editor ${multiple ? 'multi-select' : 'single-select'}`}
      value={multiple ? selectedValues : selectedValues[0] || ''}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={onSave}
      multiple={multiple}
      size={multiple ? Math.min(options.length, 5) : 1}
    >
      {!multiple && <option value="">-- Select --</option>}
      {options.map(option => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
};

export default SelectEditor;
