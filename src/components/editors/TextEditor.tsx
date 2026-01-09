import React, { useRef, useEffect } from 'react';
import { CellValue } from '../../types/table';

interface TextEditorProps {
  value: CellValue;
  onChange: (value: CellValue) => void;
  onSave: () => void;
  onCancel: () => void;
  autoFocus?: boolean;
}

/**
 * 文本编辑器组件
 * 支持单行和多行文本编辑
 */
const TextEditor: React.FC<TextEditorProps> = ({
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
      const len = inputRef.current.value.length;
      inputRef.current.setSelectionRange(len, len);
    }
  }, [autoFocus]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <input
      ref={inputRef}
      type="text"
      className="cell-editor text-editor"
      value={String(value || '')}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={onSave}
    />
  );
};

export default TextEditor;
