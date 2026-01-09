import React, { useMemo, useState } from 'react';
import { Row, Column } from '../types/table';
import { AggregationService, AggregationType, ColumnAggregation } from '../services/AggregationService';

interface AggregationFooterProps {
  rows: Row[];
  columns: Column[];
  visibleColumnIds: string[];
  showRowNumbers?: boolean;
}

/**
 * 聚合统计底栏组件
 * 显示每列的统计信息
 */
const AggregationFooter: React.FC<AggregationFooterProps> = ({
  rows,
  columns,
  visibleColumnIds,
  showRowNumbers = false,
}) => {
  // 每列显示的聚合类型
  const [selectedAggregations, setSelectedAggregations] = useState<Record<string, AggregationType>>(() => {
    const initial: Record<string, AggregationType> = {};
    columns.forEach(col => {
      const defaults = AggregationService.getDefaultAggregations(col.type);
      initial[col.id] = defaults[0] || AggregationType.COUNT_NON_EMPTY;
    });
    return initial;
  });

  // 计算所有列的聚合
  const aggregations = useMemo(() => {
    const enabledAggregations: Record<string, AggregationType[]> = {};
    columns.forEach(col => {
      enabledAggregations[col.id] = [selectedAggregations[col.id]];
    });
    return AggregationService.calculateAllAggregations(rows, columns, enabledAggregations);
  }, [rows, columns, selectedAggregations]);

  // 获取列的聚合结果
  const getColumnAggregation = (columnId: string): ColumnAggregation | undefined => {
    return aggregations.find(agg => agg.columnId === columnId);
  };

  // 切换列的聚合类型
  const toggleAggregationType = (columnId: string) => {
    const column = columns.find(col => col.id === columnId);
    if (!column) return;

    const supportedTypes = AggregationService.getSupportedAggregations(column.type);
    const currentType = selectedAggregations[columnId];
    const currentIndex = supportedTypes.indexOf(currentType);
    const nextIndex = (currentIndex + 1) % supportedTypes.length;
    const nextType = supportedTypes[nextIndex];

    setSelectedAggregations(prev => ({
      ...prev,
      [columnId]: nextType,
    }));
  };

  // 过滤可见列
  const visibleColumns = columns.filter(col => visibleColumnIds.includes(col.id));

  return (
    <div className="aggregation-footer">
      <div className="aggregation-row">
        {showRowNumbers && (
          <div className="aggregation-cell row-number-cell">
            <span className="aggregation-label">Total</span>
          </div>
        )}
        {visibleColumns.map(column => {
          const agg = getColumnAggregation(column.id);
          const result = agg?.results[0];
          const aggregationType = selectedAggregations[column.id];
          const label = AggregationService.getAggregationLabel(aggregationType);

          return (
            <div
              key={column.id}
              className="aggregation-cell"
              onClick={() => toggleAggregationType(column.id)}
              title={`Click to change aggregation type\nCurrent: ${label}`}
            >
              <div className="aggregation-type">{label}</div>
              <div className="aggregation-value">
                {result?.formattedValue || '-'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AggregationFooter;
