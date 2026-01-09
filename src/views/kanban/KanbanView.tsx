import React, { useState, useMemo } from 'react';
import { TableData, ColumnType } from '../../types/table';
import { TableViewSettings } from '../../settings/defaultSettings';
import { KanbanConfig, KanbanColumn, KanbanCard } from '../../types/kanban';
import { KanbanService } from '../../services/KanbanService';
import KanbanColumnComponent from './KanbanColumn';
import { t } from '../../i18n/translations';

interface KanbanViewProps {
  tableData: TableData;
  settings: TableViewSettings;
}

/**
 * 看板视图组件
 */
const KanbanView: React.FC<KanbanViewProps> = ({
  tableData,
  settings
}) => {
  const lang = settings.language;

  // 获取可分组的列
  const groupableColumns = useMemo(() =>
    KanbanService.getGroupableColumns(tableData.columns),
    [tableData.columns]
  );

  const textColumns = useMemo(() =>
    KanbanService.getTextColumns(tableData.columns),
    [tableData.columns]
  );

  const dateColumns = useMemo(() =>
    KanbanService.getDateColumns(tableData.columns),
    [tableData.columns]
  );

  // 看板配置状态
  const [kanbanConfig, setKanbanConfig] = useState<KanbanConfig>(() => ({
    groupByColumn: groupableColumns[0]?.id || tableData.columns[0]?.id || '',
    titleColumn: textColumns[0]?.id || tableData.columns[1]?.id || '',
    showCardCount: true,
    allowDragAndDrop: true,
    compactMode: false
  }));

  // 看板列状态
  const [columns, setColumns] = useState<KanbanColumn[]>([]);

  // 拖拽状态
  const [draggedCard, setDraggedCard] = useState<KanbanCard | null>(null);

  // 生成看板数据
  useMemo(() => {
    try {
      if (!kanbanConfig.groupByColumn || !kanbanConfig.titleColumn) {
        setColumns([]);
        return;
      }

      const kanbanData = KanbanService.convertToKanban(tableData, kanbanConfig);
      setColumns(kanbanData.columns);
    } catch (error) {
      console.error('Failed to convert to kanban:', error);
      setColumns([]);
    }
  }, [tableData, kanbanConfig]);

  // 处理分组列变化
  const handleGroupByChange = (columnId: string) => {
    setKanbanConfig(prev => ({
      ...prev,
      groupByColumn: columnId
    }));
  };

  // 处理标题列变化
  const handleTitleColumnChange = (columnId: string) => {
    setKanbanConfig(prev => ({
      ...prev,
      titleColumn: columnId
    }));
  };

  // 处理描述列变化
  const handleDescriptionColumnChange = (columnId: string) => {
    setKanbanConfig(prev => ({
      ...prev,
      descriptionColumn: columnId === '' ? undefined : columnId
    }));
  };

  // 处理标签列变化
  const handleTagsColumnChange = (columnId: string) => {
    setKanbanConfig(prev => ({
      ...prev,
      tagsColumn: columnId === '' ? undefined : columnId
    }));
  };

  // 处理优先级列变化
  const handlePriorityColumnChange = (columnId: string) => {
    setKanbanConfig(prev => ({
      ...prev,
      priorityColumn: columnId === '' ? undefined : columnId
    }));
  };

  // 处理负责人列变化
  const handleAssigneeColumnChange = (columnId: string) => {
    setKanbanConfig(prev => ({
      ...prev,
      assigneeColumn: columnId === '' ? undefined : columnId
    }));
  };

  // 处理截止日期列变化
  const handleDueDateColumnChange = (columnId: string) => {
    setKanbanConfig(prev => ({
      ...prev,
      dueDateColumn: columnId === '' ? undefined : columnId
    }));
  };

  // 处理显示卡片数量切换
  const handleToggleCardCount = () => {
    setKanbanConfig(prev => ({
      ...prev,
      showCardCount: !prev.showCardCount
    }));
  };

  // 处理紧凑模式切换
  const handleToggleCompactMode = () => {
    setKanbanConfig(prev => ({
      ...prev,
      compactMode: !prev.compactMode
    }));
  };

  // 处理列折叠/展开
  const handleToggleCollapse = (columnId: string) => {
    setColumns(prev =>
      prev.map(col =>
        col.id === columnId
          ? { ...col, collapsed: !col.collapsed }
          : col
      )
    );
  };

  // 处理卡片点击
  const handleCardClick = (card: KanbanCard) => {
    console.log('Card clicked:', card);
    // 可以在这里添加弹出详情的逻辑
  };

  // 处理拖拽开始
  const handleDragStart = (e: React.DragEvent, card: KanbanCard) => {
    setDraggedCard(card);
    e.dataTransfer.effectAllowed = 'move';
  };

  // 处理拖拽结束
  const handleDragEnd = () => {
    setDraggedCard(null);
  };

  // 处理拖拽经过
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  // 处理放置
  const handleDrop = (e: React.DragEvent, targetColumnId: string) => {
    e.preventDefault();

    if (!draggedCard || !kanbanConfig.allowDragAndDrop) return;

    // 找到源列和目标列
    const sourceColumnIndex = columns.findIndex(col =>
      col.cards.some(c => c.id === draggedCard.id)
    );
    const targetColumnIndex = columns.findIndex(col => col.id === targetColumnId);

    if (sourceColumnIndex === -1 || targetColumnIndex === -1) return;

    // 如果是同一列,不做处理
    if (sourceColumnIndex === targetColumnIndex) {
      setDraggedCard(null);
      return;
    }

    // 更新列数据
    const newColumns = [...columns];
    const sourceColumn = { ...newColumns[sourceColumnIndex] };
    const targetColumn = { ...newColumns[targetColumnIndex] };

    // 从源列移除卡片
    const cardIndex = sourceColumn.cards.findIndex(c => c.id === draggedCard.id);
    if (cardIndex !== -1) {
      const [movedCard] = sourceColumn.cards.splice(cardIndex, 1);

      // 添加到目标列
      targetColumn.cards.push(movedCard);

      // 更新列
      newColumns[sourceColumnIndex] = sourceColumn;
      newColumns[targetColumnIndex] = targetColumn;

      setColumns(newColumns);

      // TODO: 这里应该更新源数据中的分组字段值
      console.log(`Move card "${draggedCard.title}" from "${sourceColumn.title}" to "${targetColumn.title}"`);
    }

    setDraggedCard(null);
  };

  // 检查是否有可用的分组列
  if (groupableColumns.length === 0) {
    return (
      <div className="kanban-view">
        <div className="kanban-placeholder">
          <p>{t(lang, 'kanban.noGroupColumn')}</p>
          <p>{t(lang, 'kanban.noGroupColumnHint')}</p>
        </div>
      </div>
    );
  }

  if (tableData.rows.length === 0) {
    return (
      <div className="kanban-view">
        <div className="kanban-placeholder">
          <p>{t(lang, 'kanban.noData')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`kanban-view ${kanbanConfig.compactMode ? 'compact' : ''}`}>
      {/* 看板配置面板 */}
      <div className="kanban-controls">
        <div className="kanban-controls-section">
          <label className="control-label">{t(lang, 'kanban.groupBy')}:</label>
          <select
            className="kanban-select"
            value={kanbanConfig.groupByColumn}
            onChange={e => handleGroupByChange(e.target.value)}
          >
            {groupableColumns.map(col => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="kanban-controls-section">
          <label className="control-label">{t(lang, 'kanban.titleColumn')}:</label>
          <select
            className="kanban-select"
            value={kanbanConfig.titleColumn}
            onChange={e => handleTitleColumnChange(e.target.value)}
          >
            {tableData.columns.map(col => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="kanban-controls-section">
          <label className="control-label">{t(lang, 'kanban.descriptionColumn')}:</label>
          <select
            className="kanban-select"
            value={kanbanConfig.descriptionColumn || ''}
            onChange={e => handleDescriptionColumnChange(e.target.value)}
          >
            <option value="">{t(lang, 'kanban.none')}</option>
            {textColumns.map(col => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div className="kanban-controls-section">
          <label className="control-label">{t(lang, 'kanban.options')}:</label>
          <div className="kanban-checkbox-group">
            <label className="kanban-checkbox-label">
              <input
                type="checkbox"
                checked={kanbanConfig.showCardCount}
                onChange={handleToggleCardCount}
              />
              {t(lang, 'kanban.showCardCount')}
            </label>
            <label className="kanban-checkbox-label">
              <input
                type="checkbox"
                checked={kanbanConfig.compactMode}
                onChange={handleToggleCompactMode}
              />
              {t(lang, 'kanban.compactMode')}
            </label>
          </div>
        </div>
      </div>

      {/* 看板容器 */}
      <div className="kanban-board">
        {columns.map(column => (
          <KanbanColumnComponent
            key={column.id}
            column={column}
            showCardCount={kanbanConfig.showCardCount}
            onCardClick={handleCardClick}
            onToggleCollapse={handleToggleCollapse}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          />
        ))}
      </div>
    </div>
  );
};

export default KanbanView;
