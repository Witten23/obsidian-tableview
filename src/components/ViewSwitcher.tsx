import React from 'react';
import { ViewType } from '../types/view';

interface ViewSwitcherProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

/**
 * 视图切换器组件
 */
const ViewSwitcher: React.FC<ViewSwitcherProps> = ({
  currentView,
  onViewChange
}) => {
  const views = [
    { type: ViewType.TABLE, label: '表格', icon: '📊' },
    { type: ViewType.CHART, label: '图表', icon: '📈' },
    { type: ViewType.CALENDAR, label: '日历', icon: '📅' },
    { type: ViewType.KANBAN, label: '看板', icon: '📋' }
  ];

  return (
    <div className="view-switcher">
      {views.map(view => (
        <button
          key={view.type}
          className={`view-switcher-btn ${currentView === view.type ? 'active' : ''}`}
          onClick={() => onViewChange(view.type)}
          title={view.label}
          style={currentView === view.type ? {
            backgroundColor: 'var(--background-secondary)',
            border: '1px solid var(--background-modifier-border)',
            borderRadius: '6px',
            padding: '0.4rem 0.75rem'
          } : {
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: '0',
            padding: '0.4rem 0.75rem',
            boxShadow: 'none',
            outline: 'none'
          }}
        >
          <span className="view-icon">{view.icon}</span>
          <span className="view-label">{view.label}</span>
        </button>
      ))}
    </div>
  );
};

export default ViewSwitcher;
