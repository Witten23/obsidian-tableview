import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ColumnType } from '../types/table';

interface ColumnMenuProps {
  columnId: string;
  currentType: ColumnType;
  onTypeChange: (columnId: string, newType: ColumnType) => void;
}

const COLUMN_TYPE_LABELS: Partial<Record<ColumnType, { label: string; icon: string }>> = {
  [ColumnType.TEXT]: { label: '文本', icon: '≡' },
  [ColumnType.NUMBER]: { label: '数字', icon: '#' },
  [ColumnType.DATE]: { label: '日期', icon: '📅' },
  [ColumnType.SELECT]: { label: '单选', icon: '🏷' },
  [ColumnType.MULTI_SELECT]: { label: '多选', icon: 'Aa' },
  [ColumnType.CHECKBOX]: { label: '复选框', icon: '⊙' },
  [ColumnType.LINK]: { label: '链接', icon: '🔗' },
};

const ColumnMenu: React.FC<ColumnMenuProps> = ({ columnId, currentType, onTypeChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node) &&
          buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setMenuPosition({
        top: rect.bottom + 4,
        left: rect.right - 200, // 200px是菜单宽度
      });
    }

    setIsOpen(!isOpen);
  };

  const handleTypeSelect = (type: ColumnType) => {
    if (type !== currentType) {
      onTypeChange(columnId, type);
    }
    setIsOpen(false);
  };

  return (
    <>
      <button
        ref={buttonRef}
        className="column-menu-button"
        onClick={handleButtonClick}
        title="列设置"
      >
        ⋮
      </button>
      {isOpen && createPortal(
        <div
          ref={menuRef}
          className="column-menu-dropdown"
          style={{
            position: 'fixed',
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
          }}
        >
          <div className="column-menu-section">
            <div className="column-menu-section-title">列类型</div>
            {Object.entries(COLUMN_TYPE_LABELS)
              .filter(([type]) => type !== ColumnType.TAG) // 过滤掉TAG类型
              .map(([type, { label, icon }]) => (
                <div
                  key={type}
                  className={`column-menu-item ${type === currentType ? 'active' : ''}`}
                  onClick={() => handleTypeSelect(type as ColumnType)}
                >
                  <span className="column-menu-icon">{icon}</span>
                  <span className="column-menu-label">{label}</span>
                  {type === currentType && <span className="column-menu-check">✓</span>}
                </div>
              ))}
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default ColumnMenu;
