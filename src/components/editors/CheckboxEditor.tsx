import React, { useRef, useEffect } from 'react';
import { CellValue } from '../../types/table';

interface CheckboxEditorProps {
  value: CellValue;
  onChange: (value: CellValue) => void;
  onSave: () => void;
  onCancel: () => void;
  autoFocus?: boolean;
}

/**
 * 复选框编辑器组件
 * 支持布尔值编辑
 */
const CheckboxEditor: React.FC<CheckboxEditorProps> = ({
  value,
  onChange,
  onSave,
  autoFocus = true,
}) => {
  const checkboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && checkboxRef.current) {
      checkboxRef.current.focus();
    }
  }, [autoFocus]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.checked;
    onChange(newValue);
    // 复选框变化后立即保存
    setTimeout(onSave, 100);
  };

  const getBooleanValue = (val: CellValue): boolean => {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'string') {
      return val.toLowerCase() === 'true' || val === '✓' || val === 'x';
    }
    return false;
  };

  return (
    <div className="cell-editor checkbox-editor">
      <input
        ref={checkboxRef}
        type="checkbox"
        checked={getBooleanValue(value)}
        onChange={handleChange}
      />
    </div>
  );
};

export default CheckboxEditor;
