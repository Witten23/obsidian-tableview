import React, { useState, useEffect, useRef } from 'react';
import { CellValue, ColumnType } from '../../types/table';
import TextEditor from './TextEditor';
import NumberEditor from './NumberEditor';
import DateEditor from './DateEditor';
import SelectEditor from './SelectEditor';
import CheckboxEditor from './CheckboxEditor';

interface EditableCellProps {
  value: CellValue;
  columnType: ColumnType;
  columnId: string;
  rowId: string;
  editable?: boolean;
  options?: string[]; // 用于 SELECT 和 MULTI_SELECT 类型
  onSave: (rowId: string, columnId: string, value: CellValue) => Promise<void>;
  formatValue: (value: CellValue) => string;
}

/**
 * 可编辑单元格组件
 * 根据列类型自动选择合适的编辑器
 */
const EditableCell: React.FC<EditableCellProps> = ({
  value,
  columnType,
  columnId,
  rowId,
  editable = true,
  options = [],
  onSave,
  formatValue,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState<CellValue>(value);
  const [isSaving, setIsSaving] = useState(false);
  const cellRef = useRef<HTMLDivElement>(null);

  // 当外部 value 变化时,更新 editValue
  useEffect(() => {
    setEditValue(value);
  }, [value]);

  // 处理单击进入编辑模式
  const handleClick = () => {
    if (!editable) return;
    setIsEditing(true);
  };

  // 处理保存
  const handleSave = async () => {
    if (editValue === value) {
      // 值没有变化,直接退出编辑模式
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(rowId, columnId, editValue);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to save cell value:', error);
      // 保存失败,恢复原值
      setEditValue(value);
    } finally {
      setIsSaving(false);
    }
  };

  // 处理取消
  const handleCancel = () => {
    setEditValue(value);
    setIsEditing(false);
  };

  // 处理值变化
  const handleChange = (newValue: CellValue) => {
    setEditValue(newValue);
  };

  // 点击外部时保存
  useEffect(() => {
    if (!isEditing) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (cellRef.current && !cellRef.current.contains(event.target as Node)) {
        handleSave();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isEditing, editValue]);

  // 渲染编辑器
  const renderEditor = () => {
    const commonProps = {
      value: editValue,
      onChange: handleChange,
      onSave: handleSave,
      onCancel: handleCancel,
      autoFocus: true,
    };

    switch (columnType) {
      case ColumnType.TEXT:
      case ColumnType.LINK:
        return <TextEditor {...commonProps} />;

      case ColumnType.NUMBER:
        return <NumberEditor {...commonProps} />;

      case ColumnType.DATE:
        return <DateEditor {...commonProps} />;

      case ColumnType.CHECKBOX:
        return <CheckboxEditor {...commonProps} />;

      case ColumnType.SELECT:
        return <SelectEditor {...commonProps} options={options} multiple={false} />;

      case ColumnType.MULTI_SELECT:
      case ColumnType.TAG:
        return <SelectEditor {...commonProps} options={options} multiple={true} />;

      default:
        return <TextEditor {...commonProps} />;
    }
  };

  // 显示模式
  if (!isEditing) {
    return (
      <div
        ref={cellRef}
        className={`editable-cell ${editable ? 'editable' : 'readonly'}`}
        onClick={handleClick}
        title={editable ? '单击编辑' : '只读'}
      >
        {formatValue(value)}
      </div>
    );
  }

  // 编辑模式
  return (
    <div ref={cellRef} className="editable-cell editing">
      {isSaving ? (
        <div className="cell-saving">保存中...</div>
      ) : (
        <div style={{ width: '100%', display: 'flex', alignItems: 'center' }}>
          {renderEditor()}
        </div>
      )}
    </div>
  );
};

export default EditableCell;
