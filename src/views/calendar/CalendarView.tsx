import React, { useState, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import { EventClickArg, EventContentArg } from '@fullcalendar/core';
import { TableData, ColumnType } from '../../types/table';
import { TableViewSettings } from '../../settings/defaultSettings';
import { CalendarViewType, CalendarConfig } from '../../types/calendar';
import { CalendarService } from '../../services/CalendarService';
import { t } from '../../i18n/translations';

interface CalendarViewProps {
  tableData: TableData;
  settings: TableViewSettings;
}

/**
 * 日历视图组件
 */
const CalendarView: React.FC<CalendarViewProps> = ({
  tableData,
  settings
}) => {
  const lang = settings.language;

  // 获取日期列和文本列
  const dateColumns = useMemo(() =>
    CalendarService.getDateColumns(tableData.columns),
    [tableData.columns]
  );

  const textColumns = useMemo(() =>
    CalendarService.getTextColumns(tableData.columns),
    [tableData.columns]
  );

  const colorColumns = useMemo(() =>
    CalendarService.getColorColumns(tableData.columns),
    [tableData.columns]
  );

  // 日历配置状态
  const [calendarConfig, setCalendarConfig] = useState<CalendarConfig>(() => ({
    dateColumn: dateColumns[0]?.id || tableData.columns[0]?.id || '',
    titleColumn: textColumns[0]?.id || tableData.columns[1]?.id || '',
    initialView: 'dayGridMonth',
    weekends: true,
    firstDayOfWeek: settings.firstDayOfWeek || 0,
    showNow: true,
  }));

  const [currentView, setCurrentView] = useState<CalendarViewType>('dayGridMonth');

  // 生成日历事件
  const events = useMemo(() => {
    try {
      if (!calendarConfig.dateColumn || !calendarConfig.titleColumn) {
        return [];
      }

      return CalendarService.convertToEvents(tableData, calendarConfig);
    } catch (error) {
      console.error('Failed to convert to events:', error);
      return [];
    }
  }, [tableData, calendarConfig]);

  // 处理视图切换
  const handleViewChange = (view: CalendarViewType) => {
    setCurrentView(view);
  };

  // 处理日期列变化
  const handleDateColumnChange = (columnId: string) => {
    setCalendarConfig(prev => ({
      ...prev,
      dateColumn: columnId,
    }));
  };

  // 处理结束日期列变化
  const handleEndDateColumnChange = (columnId: string) => {
    setCalendarConfig(prev => ({
      ...prev,
      endDateColumn: columnId === '' ? undefined : columnId,
    }));
  };

  // 处理标题列变化
  const handleTitleColumnChange = (columnId: string) => {
    setCalendarConfig(prev => ({
      ...prev,
      titleColumn: columnId,
    }));
  };

  // 处理颜色列变化
  const handleColorColumnChange = (columnId: string) => {
    setCalendarConfig(prev => ({
      ...prev,
      colorColumn: columnId === '' ? undefined : columnId,
    }));
  };

  // 处理周末显示切换
  const handleToggleWeekends = () => {
    setCalendarConfig(prev => ({
      ...prev,
      weekends: !prev.weekends,
    }));
  };

  // 处理事件点击
  const handleEventClick = (info: EventClickArg) => {
    const row = info.event.extendedProps.row;
    console.log('Event clicked:', row);
    // 可以在这里添加弹出详情的逻辑
  };

  if (dateColumns.length === 0) {
    return (
      <div className="calendar-view">
        <div className="calendar-placeholder">
          <p>{t(lang, 'calendar.noDateColumn')}</p>
          <p>{t(lang, 'calendar.noDateColumnHint')}</p>
        </div>
      </div>
    );
  }

  if (tableData.rows.length === 0) {
    return (
      <div className="calendar-view">
        <div className="calendar-placeholder">
          <p>{t(lang, 'calendar.noData')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="calendar-view">
      {/* 日历配置面板 */}
      <div className="calendar-controls">
        <div className="calendar-controls-section">
          <label className="control-label">{t(lang, 'calendar.view')}:</label>
          <div className="calendar-view-buttons">
            {(['dayGridMonth', 'timeGridWeek', 'timeGridDay', 'listWeek'] as CalendarViewType[]).map(view => (
              <button
                key={view}
                className={`calendar-view-btn ${currentView === view ? 'active' : ''}`}
                onClick={() => handleViewChange(view)}
              >
                {t(lang, `calendar.${view}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="calendar-controls-section">
          <label className="control-label">{t(lang, 'calendar.dateColumn')}:</label>
          <select
            className="calendar-select"
            value={calendarConfig.dateColumn}
            onChange={e => handleDateColumnChange(e.target.value)}
          >
            {tableData.columns.map(col => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-controls-section">
          <label className="control-label">{t(lang, 'calendar.endDateColumn')}:</label>
          <select
            className="calendar-select"
            value={calendarConfig.endDateColumn || ''}
            onChange={e => handleEndDateColumnChange(e.target.value)}
          >
            <option value="">{t(lang, 'calendar.none')}</option>
            {dateColumns.map(col => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-controls-section">
          <label className="control-label">{t(lang, 'calendar.titleColumn')}:</label>
          <select
            className="calendar-select"
            value={calendarConfig.titleColumn}
            onChange={e => handleTitleColumnChange(e.target.value)}
          >
            {tableData.columns.map(col => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-controls-section">
          <label className="control-label">{t(lang, 'calendar.colorColumn')}:</label>
          <select
            className="calendar-select"
            value={calendarConfig.colorColumn || ''}
            onChange={e => handleColorColumnChange(e.target.value)}
          >
            <option value="">{t(lang, 'calendar.none')}</option>
            {colorColumns.map(col => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-controls-section">
          <label className="control-label">{t(lang, 'calendar.options')}:</label>
          <div className="calendar-checkbox-group">
            <label className="calendar-checkbox-label">
              <input
                type="checkbox"
                checked={calendarConfig.weekends}
                onChange={handleToggleWeekends}
              />
              {t(lang, 'calendar.showWeekends')}
            </label>
          </div>
        </div>
      </div>

      {/* 日历容器 */}
      <div className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
          initialView={currentView}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: ''
          }}
          events={events}
          eventClick={handleEventClick}
          weekends={calendarConfig.weekends}
          firstDay={calendarConfig.firstDayOfWeek}
          nowIndicator={calendarConfig.showNow}
          height="auto"
          locale={lang === 'zh-CN' ? 'zh-cn' : 'en'}
          buttonText={{
            today: t(lang, 'calendar.today'),
            month: t(lang, 'calendar.month'),
            week: t(lang, 'calendar.week'),
            day: t(lang, 'calendar.day'),
            list: t(lang, 'calendar.list'),
          }}
          views={{
            dayGridMonth: {
              type: 'dayGridMonth',
            },
            timeGridWeek: {
              type: 'timeGridWeek',
            },
            timeGridDay: {
              type: 'timeGridDay',
            },
            listWeek: {
              type: 'listWeek',
            },
          }}
          viewDidMount={(info) => {
            setCurrentView(info.view.type as CalendarViewType);
          }}
        />
      </div>
    </div>
  );
};

export default CalendarView;
