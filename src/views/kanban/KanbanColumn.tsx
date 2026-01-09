import React from 'react';
import { KanbanColumn, KanbanCard } from '../../types/kanban';
import KanbanCardComponent from './KanbanCard';

interface KanbanColumnComponentProps {
  column: KanbanColumn;
  showCardCount?: boolean;
  onCardClick?: (card: KanbanCard) => void;
  onToggleCollapse?: (columnId: string) => void;
  onDragStart?: (e: React.DragEvent, card: KanbanCard) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent, columnId: string) => void;
}

/**
 * 看板列组件
 */
const KanbanColumnComponent: React.FC<KanbanColumnComponentProps> = ({
  column,
  showCardCount = true,
  onCardClick,
  onToggleCollapse,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop
}) => {
  const handleToggleCollapse = () => {
    if (onToggleCollapse) {
      onToggleCollapse(column.id);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (onDragOver) {
      onDragOver(e);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (onDrop) {
      onDrop(e, column.id);
    }
  };

  return (
    <div className="kanban-column">
      <div className="kanban-column-header">
        <div className="kanban-column-title-wrapper">
          <h3 className="kanban-column-title">{column.title}</h3>
          {showCardCount && (
            <span className="kanban-column-count">{column.cards.length}</span>
          )}
        </div>
        <button
          className="kanban-column-toggle"
          onClick={handleToggleCollapse}
          aria-label={column.collapsed ? 'Expand column' : 'Collapse column'}
        >
          {column.collapsed ? '▶' : '▼'}
        </button>
      </div>

      {!column.collapsed && (
        <div
          className="kanban-column-content"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {column.cards.length === 0 ? (
            <div className="kanban-column-empty">
              Drop cards here
            </div>
          ) : (
            column.cards.map(card => (
              <KanbanCardComponent
                key={card.id}
                card={card}
                onClick={onCardClick}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default KanbanColumnComponent;
