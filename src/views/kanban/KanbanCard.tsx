import React from 'react';
import { KanbanCard } from '../../types/kanban';

interface KanbanCardComponentProps {
  card: KanbanCard;
  onClick?: (card: KanbanCard) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent, card: KanbanCard) => void;
  onDragEnd?: (e: React.DragEvent) => void;
}

/**
 * 看板卡片组件
 */
const KanbanCardComponent: React.FC<KanbanCardComponentProps> = ({
  card,
  onClick,
  draggable = true,
  onDragStart,
  onDragEnd
}) => {
  const handleClick = () => {
    if (onClick) {
      onClick(card);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    if (onDragStart) {
      onDragStart(e, card);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (onDragEnd) {
      onDragEnd(e);
    }
  };

  // 格式化日期
  const formatDate = (date?: Date): string => {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  };

  // 判断日期是否过期
  const isOverdue = (date?: Date): boolean => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  return (
    <div
      className="kanban-card"
      onClick={handleClick}
      draggable={draggable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-card-header">
        <h4 className="kanban-card-title">{card.title}</h4>
        {card.priority && (
          <span className={`kanban-card-priority priority-${card.priority.toLowerCase()}`}>
            {card.priority}
          </span>
        )}
      </div>

      {card.description && (
        <div className="kanban-card-description">
          {card.description}
        </div>
      )}

      <div className="kanban-card-footer">
        {card.tags && card.tags.length > 0 && (
          <div className="kanban-card-tags">
            {card.tags.map((tag, index) => (
              <span key={index} className="kanban-card-tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="kanban-card-meta">
          {card.assignee && (
            <span className="kanban-card-assignee" title={`Assigned to: ${card.assignee}`}>
              👤 {card.assignee}
            </span>
          )}

          {card.dueDate && (
            <span
              className={`kanban-card-due-date ${isOverdue(card.dueDate) ? 'overdue' : ''}`}
              title={`Due date: ${formatDate(card.dueDate)}`}
            >
              📅 {formatDate(card.dueDate)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default KanbanCardComponent;
