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
    { type: ViewType.TABLE, label: '表格', icon: 'grid_on' },
    { type: ViewType.CHART, label: '图表', icon: 'bar_chart' },
    { type: ViewType.CALENDAR, label: '日历', icon: 'calendar_today' },
    { type: ViewType.KANBAN, label: '看板', icon: 'view_kanban' }
  ];

  return (
    <div className="view-switcher">
      {views.map(view => (
        <button
          key={view.type}
          className={`view-switcher-btn ${currentView === view.type ? 'active' : ''}`}
          onClick={() => onViewChange(view.type)}
          title={view.label}
        >
          <span className="view-icon material-symbols-outlined">{view.icon}</span>
          <span className="view-label">{view.label}</span>
        </button>
      ))}
    </div>
  );
};

export default ViewSwitcher;
