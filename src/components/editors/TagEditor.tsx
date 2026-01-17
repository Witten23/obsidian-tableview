import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CellValue } from '../../types/table';
import TagCell from './TagCell';

interface TagEditorProps {
  value: CellValue;
  options: string[];
  multiple: boolean;
  columnWidth?: number;
  onSave: (value: CellValue) => void;
  onCancel: () => void;
}

const TagEditor: React.FC<TagEditorProps> = ({
  value,
  options,
  multiple,
  columnWidth,
  onSave,
  onCancel
}) => {
  console.log('[TagEditor] mounted', { value, options, multiple, columnWidth });

  const [selectedTags, setSelectedTags] = useState<string[]>(() => {
    if (Array.isArray(value)) return value;
    if (value) return [String(value)];
    return [];
  });
  const [isOpen, setIsOpen] = useState(true);
  const [newTagInput, setNewTagInput] = useState('');
  const [availableOptions, setAvailableOptions] = useState<string[]>(options);
  const [isSaving, setIsSaving] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

  // 当 options prop 变化时，更新 availableOptions
  useEffect(() => {
    console.log('[TagEditor] options prop changed', { options });
    setAvailableOptions(options);
  }, [options]);

  useEffect(() => {
    if (editorRef.current && isOpen) {
      const rect = editorRef.current.getBoundingClientRect();
      const width = columnWidth || rect.width;
      setDropdownPosition({
        top: rect.bottom + 2,
        left: rect.left,
        width: width
      });
    }
  }, [isOpen, columnWidth]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      
      if (editorRef.current && editorRef.current.contains(target)) {
        return;
      }
      
      if (dropdownRef.current && dropdownRef.current.contains(target)) {
        return;
      }
      
      handleSave();
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, selectedTags]);

  const handleSave = () => {
    if (multiple) {
      onSave(selectedTags);
    } else {
      onSave(selectedTags[0] || null);
    }
    setIsOpen(false);
  };

  const toggleTag = async (tag: string) => {
    if (multiple) {
      setSelectedTags(prev =>
        prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
      );
    } else {
      setSelectedTags([tag]);
      await onSave(tag);
      setIsOpen(false);
    }
  };

  const removeTag = (tag: string) => {
    setSelectedTags(prev => prev.filter(t => t !== tag));
  };

  const handleAddNewTag = () => {
    const trimmedTag = newTagInput.trim();
    if (trimmedTag) {
      if (!availableOptions.includes(trimmedTag)) {
        setAvailableOptions(prev => [...prev, trimmedTag]);
      }
      toggleTag(trimmedTag);
      setNewTagInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddNewTag();
    }
  };

  return (
    <div ref={editorRef} className="tag-editor">
      <div className="tag-editor-selected">
        {selectedTags.map((tag, index) => (
          <span key={index} className="tag-with-remove">
            <TagCell value={tag} />
            <button
              className="tag-remove"
              onClick={() => removeTag(tag)}
              style={{ opacity: 0.6 }}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      {isOpen && createPortal(
        <div
          ref={dropdownRef}
          className="tag-editor-dropdown"
          style={{
            position: 'fixed',
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            width: `${dropdownPosition.width}px`,
            zIndex: 1000
          }}
        >
          <div className="tag-editor-add">
            <input
              ref={inputRef}
              type="text"
              className="tag-input"
              placeholder="输入新标签..."
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              onKeyPress={handleKeyPress}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            />
            <button 
              className="tag-add-button" 
              onClick={handleAddNewTag}
              onMouseDown={(e) => e.stopPropagation()}
            >+</button>
          </div>
          {availableOptions.map((option, index) => {
            const isSelected = selectedTags.includes(option);
            return (
              <div
                key={index}
                className={`tag-option ${isSelected ? 'selected' : ''}`}
                onClick={() => toggleTag(option)}
              >
                <TagCell value={option} />
                {isSelected && <span style={{ marginLeft: 'auto', color: '#2E7CF6' }}>✓</span>}
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </div>
  );
};

export default TagEditor;
