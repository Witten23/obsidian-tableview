import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { TableData, Column, ColumnType, AggregationType } from '../../types/table';
import { ChartType, ChartConfig, YAxisColumnConfig, ColorScheme, COLOR_SCHEMES } from '../../types/chart';
import { ChartViewHandle } from '../../views/chart/ChartView';

interface ChartSettingsMenuProps {
  tableData: TableData;
  chartType: ChartType;
  onChartTypeChange: (type: ChartType) => void;
  chartConfig: ChartConfig;
  onChartConfigChange: (config: ChartConfig) => void;
  chartRef?: React.RefObject<ChartViewHandle>;
}

type SubMenuType = 'xAxisContent' | 'xAxisSort' | 'yAxisContent' | 'colorScheme' | null;
type ThirdMenuColumnId = string | null;

const AGGREGATION_OPTIONS: { value: AggregationType; label: string }[] = [
  { value: AggregationType.SUM, label: '总和' },
  { value: AggregationType.AVERAGE, label: '平均数' },
  { value: AggregationType.MIN, label: '最小值' },
  { value: AggregationType.MAX, label: '最大值' },
  { value: AggregationType.MEDIAN, label: '中位数' },
];

const CHART_TYPES: { type: ChartType; label: string }[] = [
  { type: 'bar', label: '柱状图' },
  { type: 'line', label: '折线图' },
  { type: 'pie', label: '饼图' },
  { type: 'doughnut', label: '环饼图' },
  { type: 'area', label: '面积图' },
  { type: 'scatter', label: '散点图' },
];

const ChartSettingsMenu: React.FC<ChartSettingsMenuProps> = ({
  tableData,
  chartType,
  onChartTypeChange,
  chartConfig,
  onChartConfigChange,
  chartRef,
}) => {
  const [activeSubMenu, setActiveSubMenu] = useState<SubMenuType>(null);
  const [thirdMenuColumnId, setThirdMenuColumnId] = useState<ThirdMenuColumnId>(null);
  const [colorMenuPos, setColorMenuPos] = useState<{ top: number; left: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const colorMenuItemRef = useRef<HTMLDivElement>(null);

  const updateConfig = useCallback((partial: Partial<ChartConfig>) => {
    onChartConfigChange({ ...chartConfig, ...partial });
  }, [chartConfig, onChartConfigChange]);

  // 计算颜色菜单位置
  useEffect(() => {
    if (activeSubMenu === 'colorScheme' && colorMenuItemRef.current) {
      const rect = colorMenuItemRef.current.getBoundingClientRect();
      const menuWidth = 200;
      const menuHeight = 380;
      const viewportHeight = window.innerHeight;
      // 如果下方空间不足，向上弹出
      const top = rect.bottom + menuHeight > viewportHeight
        ? Math.max(10, rect.top - menuHeight + rect.height)
        : rect.top;
      // 紧贴一级菜单左侧
      setColorMenuPos({ top, left: rect.left - menuWidth - 4 });
    } else {
      setColorMenuPos(null);
    }
  }, [activeSubMenu]);

  // 获取当前 X 轴列名
  const xAxisColumnName = tableData.columns.find(c => c.id === chartConfig.xAxisColumn)?.name || '选择';

  // 获取当前 Y 轴显示文本
  const yAxisDisplayText = (() => {
    if (chartConfig.yAxisColumns.length === 0) return '选择';
    const first = chartConfig.yAxisColumns[0];
    const col = tableData.columns.find(c => c.id === first.columnId);
    const aggLabel = AGGREGATION_OPTIONS.find(a => a.value === first.aggregation)?.label || '总和';
    if (!col) return '选择';
    if (chartConfig.yAxisColumns.length === 1) return `${col.name} (${aggLabel})`;
    return `${col.name} (${aggLabel}) +${chartConfig.yAxisColumns.length - 1}`;
  })();

  // 动态生成排序选项
  const sortOptions = (() => {
    const xColName = tableData.columns.find(c => c.id === chartConfig.xAxisColumn)?.name || 'X轴';
    const options = [
      { value: 'none', label: '手动' },
      { value: 'asc', label: `${xColName} 升序` },
      { value: 'desc', label: `${xColName} 降序` },
    ];
    if (chartConfig.yAxisColumns.length > 0) {
      const firstAgg = chartConfig.yAxisColumns[0].aggregation;
      const aggLabel = AGGREGATION_OPTIONS.find(a => a.value === firstAgg)?.label || '总和';
      options.push(
        { value: 'value_asc', label: `${aggLabel} 小→大` },
        { value: 'value_desc', label: `${aggLabel} 大→小` }
      );
    }
    return options;
  })();

  // 排序方式显示
  const sortDisplayText = (() => {
    const sort = chartConfig.xAxisSort || 'none';
    return sortOptions.find(s => s.value === sort)?.label || '手动';
  })();

  const handleXAxisSelect = (columnId: string) => {
    updateConfig({ xAxisColumn: columnId });
    setActiveSubMenu(null);
  };

  const handleYAxisToggle = (columnId: string, aggregation: AggregationType) => {
    const existing = chartConfig.yAxisColumns.find(y => y.columnId === columnId);
    let newYAxisColumns: YAxisColumnConfig[];
    if (existing) {
      // 如果已选中，更新聚合方式
      if (existing.aggregation === aggregation) {
        // 取消选中（至少保留一个）
        if (chartConfig.yAxisColumns.length > 1) {
          newYAxisColumns = chartConfig.yAxisColumns.filter(y => y.columnId !== columnId);
        } else {
          return;
        }
      } else {
        newYAxisColumns = chartConfig.yAxisColumns.map(y =>
          y.columnId === columnId ? { ...y, aggregation } : y
        );
      }
    } else {
      newYAxisColumns = [...chartConfig.yAxisColumns, { columnId, aggregation }];
    }
    updateConfig({ yAxisColumns: newYAxisColumns });
  };

  const handleYAxisColumnClick = (column: Column) => {
    if (column.type === ColumnType.NUMBER) {
      // number 类型 hover 展示三级弹窗，点击也可切换
      setThirdMenuColumnId(column.id);
    } else {
      // 非 number 类型直接切换选中
      const existing = chartConfig.yAxisColumns.find(y => y.columnId === column.id);
      if (existing) {
        if (chartConfig.yAxisColumns.length > 1) {
          updateConfig({ yAxisColumns: chartConfig.yAxisColumns.filter(y => y.columnId !== column.id) });
        }
      } else {
        updateConfig({
          yAxisColumns: [...chartConfig.yAxisColumns, { columnId: column.id, aggregation: AggregationType.COUNT }]
        });
      }
    }
  };

  const handleSortSelect = (sort: string) => {
    updateConfig({ xAxisSort: sort as 'none' | 'asc' | 'desc' | 'value_asc' | 'value_desc' });
    setActiveSubMenu(null);
  };

  const handleExportPNG = () => {
    if (!chartRef?.current) return;
    const instance = chartRef.current.getEchartsInstance();
    if (!instance) return;
    const url = instance.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' });
    const link = document.createElement('a');
    link.download = `chart-${Date.now()}.png`;
    link.href = url;
    link.click();
  };

  const handleExportSVG = () => {
    if (!chartRef?.current) return;
    const instance = chartRef.current.getEchartsInstance();
    if (!instance) return;
    const url = instance.getDataURL({ type: 'svg', backgroundColor: '#fff' });
    const link = document.createElement('a');
    link.download = `chart-${Date.now()}.svg`;
    link.href = url;
    link.click();
  };

  // SVG 图标组件
  const ChevronRight = () => (
    <svg viewBox="0 0 16 16" style={{ width: 14, height: 14, fill: 'var(--text-faint)', flexShrink: 0 }}>
      <path d="M6.722 3.238a.625.625 0 1 0-.884.884L9.716 8l-3.878 3.878a.625.625 0 0 0 .884.884l4.32-4.32a.625.625 0 0 0 0-.884z" />
    </svg>
  );

  const XAxisIcon = () => (
    <svg viewBox="0 0 20 20" style={{ width: 16, height: 16, fill: 'var(--text-muted)' }}>
      <path d="M4.375 4.75a.625.625 0 1 0-1.25 0v5c0 1.174.951 2.125 2.125 2.125h10.491l-3.333 3.333a.625.625 0 0 0 .884.884l4.4-4.4a.625.625 0 0 0 0-.884l-4.4-4.4a.625.625 0 0 0-.884.884l3.333 3.333H5.25a.875.875 0 0 1-.875-.875z" />
    </svg>
  );

  const SortIcon = () => (
    <svg viewBox="0 0 20 20" style={{ width: 16, height: 16, fill: 'var(--text-muted)', transform: 'rotate(-90deg)' }}>
      <path d="M14.075 3.45a.625.625 0 0 0-.884 0l-3.497 3.5a.625.625 0 0 0 .883.884l2.431-2.431v10.705a.625.625 0 0 0 1.25 0V5.402l2.431 2.43a.625.625 0 1 0 .884-.883zM2.427 12.167a.625.625 0 0 1 .884 0l2.43 2.431V3.893a.625.625 0 0 1 1.25 0v10.705l2.431-2.43a.625.625 0 0 1 .884.883L6.81 16.55a.625.625 0 0 1-.884 0l-3.498-3.498a.625.625 0 0 1 0-.884" />
    </svg>
  );

  const EyeSlashIcon = () => (
    <svg viewBox="0 0 20 20" style={{ width: 16, height: 16, fill: 'var(--text-muted)' }}>
      <path d="M3.893 2.875a.626.626 0 0 1 .79-.02l.092.088.126.146.016.035.072.105 11.273 13.15a.624.624 0 0 1-1.036.678l-1.615-1.884c-1.12.408-2.339.633-3.611.633-3.757 0-7.049-1.946-8.707-4.843l-.155-.283a1.46 1.46 0 0 1 0-1.359l.155-.283c.89-1.554 2.249-2.835 3.898-3.688L3.826 3.757l-.072-.105a.626.626 0 0 1 .14-.777M6.031 6.33c-1.564.744-2.842 1.913-3.653 3.33l-.134.243a.21.21 0 0 0 0 .197l.134.243c1.426 2.49 4.292 4.214 7.622 4.214.958 0 1.877-.144 2.734-.406l-1.1-1.284a3.3 3.3 0 0 1-1.634.438l-.17-.004a3.307 3.307 0 0 1-3.132-3.133l-.004-.17c0-.777.269-1.492.718-2.056zm2.904 3.387q-.037.135-.038.281a1.104 1.104 0 0 0 1.218 1.097zM10 4.194c3.878 0 7.26 2.075 8.862 5.127l.074.164c.125.332.125.7 0 1.032l-.074.163a9.3 9.3 0 0 1-2.987 3.327l-.82-.955c1.15-.764 2.084-1.779 2.7-2.953l.02-.048a.2.2 0 0 0 0-.1l-.02-.049C16.382 7.282 13.438 5.445 10 5.445q-.705 0-1.378.1l-.94-1.098A10.7 10.7 0 0 1 10 4.194" />
      <path d="M10.17 6.694a3.307 3.307 0 0 1 3.136 3.303l-.005.17a3.3 3.3 0 0 1-.116.702L9.624 6.713A3 3 0 0 1 10 6.691z" />
    </svg>
  );

  const YAxisIcon = () => (
    <svg viewBox="0 0 20 20" style={{ width: 16, height: 16, fill: 'var(--text-muted)' }}>
      <path d="M15.25 15.625a.625.625 0 1 1 0 1.25h-5a2.125 2.125 0 0 1-2.125-2.125V4.259L4.792 7.592a.625.625 0 1 1-.884-.884l4.4-4.4a.625.625 0 0 1 .884 0l4.4 4.4a.625.625 0 1 1-.884.884L9.375 4.259V14.75c0 .483.392.875.875.875z" />
    </svg>
  );

  const CheckIcon = () => (
    <svg viewBox="0 0 16 16" style={{ width: 14, height: 14, fill: 'var(--interactive-accent)', flexShrink: 0 }}>
      <path d="M6.385 14.162c.362 0 .642-.15.84-.444L13.652 3.71c.144-.226.206-.39.206-.567 0-.39-.295-.677-.677-.677-.247 0-.404.103-.567.363L6.362 12.588 3.358 8.84c-.17-.212-.335-.302-.568-.302-.39 0-.692.294-.692.677 0 .164.082.343.233.527l3.213 3.983c.24.302.479.438.841.438" />
    </svg>
  );

  return (
    <div className="notion-settings-menu" ref={menuRef}>
      {/* X 轴分组 */}
      <div className="notion-menu-section">
        <div className="notion-menu-section-title">X 轴</div>

        {/* 显示内容 */}
        <div
          className="notion-menu-item"
          onClick={() => setActiveSubMenu(activeSubMenu === 'xAxisContent' ? null : 'xAxisContent')}
        >
          <div className="notion-menu-item-icon"><XAxisIcon /></div>
          <div className="notion-menu-item-label">显示内容</div>
          <div className="notion-menu-item-value">
            <span className="notion-menu-item-value-text">{xAxisColumnName}</span>
            <ChevronRight />
          </div>
          {activeSubMenu === 'xAxisContent' && (
            <div className="notion-submenu notion-submenu-left">
              {tableData.columns.map(col => (
                <div
                  key={col.id}
                  className={`notion-submenu-item ${chartConfig.xAxisColumn === col.id ? 'active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); handleXAxisSelect(col.id); }}
                >
                  {chartConfig.xAxisColumn === col.id && <CheckIcon />}
                  <span>{col.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 排序方式 */}
        <div
          className="notion-menu-item"
          onClick={() => setActiveSubMenu(activeSubMenu === 'xAxisSort' ? null : 'xAxisSort')}
        >
          <div className="notion-menu-item-icon"><SortIcon /></div>
          <div className="notion-menu-item-label">排序方式</div>
          <div className="notion-menu-item-value">
            <span className="notion-menu-item-value-text">{sortDisplayText}</span>
            <ChevronRight />
          </div>
          {activeSubMenu === 'xAxisSort' && (
            <div className="notion-submenu notion-submenu-left">
              {sortOptions.map(opt => (
                <div
                  key={opt.value}
                  className={`notion-submenu-item ${(chartConfig.xAxisSort || 'none') === opt.value ? 'active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); handleSortSelect(opt.value); }}
                >
                  {(chartConfig.xAxisSort || 'none') === opt.value && <CheckIcon />}
                  <span>{opt.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 忽略零值 */}
        <div className="notion-menu-item" onClick={() => updateConfig({ ignoreZero: !chartConfig.ignoreZero })}>
          <div className="notion-menu-item-icon"><EyeSlashIcon /></div>
          <div className="notion-menu-item-label">忽略零值</div>
          <div className="notion-menu-item-value">
            <div className={`notion-toggle ${chartConfig.ignoreZero ? 'active' : ''}`}>
              <div className="notion-toggle-knob" />
              <input type="checkbox" checked={chartConfig.ignoreZero || false} readOnly />
            </div>
          </div>
        </div>
      </div>

      {/* Y 轴分组 */}
      <div className="notion-menu-section">
        <div className="notion-menu-section-title">Y 轴</div>

        {/* 显示内容 */}
        <div
          className="notion-menu-item"
          onClick={() => setActiveSubMenu(activeSubMenu === 'yAxisContent' ? null : 'yAxisContent')}
        >
          <div className="notion-menu-item-icon"><YAxisIcon /></div>
          <div className="notion-menu-item-label">显示内容</div>
          <div className="notion-menu-item-value">
            <span className="notion-menu-item-value-text">{yAxisDisplayText}</span>
            <ChevronRight />
          </div>
          {activeSubMenu === 'yAxisContent' && (
            <div className="notion-submenu notion-submenu-left">
              {tableData.columns.map(col => {
                const isSelected = chartConfig.yAxisColumns.some(y => y.columnId === col.id);
                const isNumber = col.type === ColumnType.NUMBER;
                return (
                  <div
                    key={col.id}
                    className={`notion-submenu-item ${isSelected ? 'active' : ''} ${isNumber ? 'has-third-menu' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isNumber) {
                        setThirdMenuColumnId(thirdMenuColumnId === col.id ? null : col.id);
                      } else {
                        handleYAxisColumnClick(col);
                      }
                    }}
                  >
                    {isSelected && <CheckIcon />}
                    <span>{col.name}</span>
                    {isNumber && <ChevronRight />}
                    {/* 三级弹窗：聚合方式 */}
                    {isNumber && thirdMenuColumnId === col.id && (
                      <div className="notion-submenu notion-submenu-left notion-third-menu">
                        {AGGREGATION_OPTIONS.map(agg => {
                          const yConfig = chartConfig.yAxisColumns.find(y => y.columnId === col.id);
                          const isAggActive = yConfig?.aggregation === agg.value;
                          return (
                            <div
                              key={agg.value}
                              className={`notion-submenu-item ${isAggActive ? 'active' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleYAxisToggle(col.id, agg.value);
                              }}
                            >
                              {isAggActive && <CheckIcon />}
                              <span>{agg.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 图表类型 */}
      <div className="notion-menu-section">
        <div className="notion-menu-section-title">图表类型</div>
        <div className="chart-type-buttons">
          {CHART_TYPES.map(({ type, label }) => (
            <div
              key={type}
              className={`chart-type-button ${chartType === type ? 'chart-type-button-active' : ''}`}
              role="button"
              tabIndex={0}
              onClick={() => onChartTypeChange(type)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onChartTypeChange(type); }}
            >
              <svg className="chart-type-icon" viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeWidth="1.5">
                {type === 'bar' && <path d="M194.56 386.048q31.744 0 46.592 19.456t14.848 43.008l0 447.488-192.512 0 0-443.392q0-31.744 19.968-49.152t43.52-17.408l67.584 0zM514.048 134.144q27.648 0 44.032 16.896t16.384 40.448l0 704.512-191.488 0 0-702.464q0-15.36 6.144-26.624t15.36-18.432 20.48-10.752 20.48-3.584l68.608 0zM832.512 577.536q9.216 0 19.968 5.12t20.48 14.336 16.384 20.992 6.656 25.088l0 252.928-191.488 0 0-250.88q0-11.264 4.608-23.552t12.8-22.016 19.456-15.872 24.576-6.144l66.56 0z" fill="currentColor" stroke="none"/>}
                {type === 'line' && <><path d="M896 896H96a32 32 0 0 1-32-32V224a32 32 0 0 1 64 0v608h768a32 32 0 1 1 0 64z" fill="currentColor" stroke="none"/><path d="M247.008 640a32 32 0 0 1-20.992-56.192l200.992-174.24a32 32 0 0 1 42.272 0.288l172.128 153.44 229.088-246.304a32 32 0 0 1 46.88 43.616l-250.432 269.216a31.936 31.936 0 0 1-44.704 2.08l-174.56-155.52-179.744 155.84a31.872 31.872 0 0 1-20.928 7.776z" fill="currentColor" stroke="none"/></>}
                {type === 'pie' && <><path d="M486.4 128C288 128 128 288 128 486.4s160 358.4 358.4 358.4V486.4h358.4c0-198.4-160-358.4-358.4-358.4z" fill="currentColor" stroke="none"/><path d="M537.6 537.6V896C736 896 896 736 896 537.6H537.6z" fill="currentColor" stroke="none"/></>}
                {type === 'doughnut' && <path d="M469.333351 1.749333v257.791892a256.085227 256.085227 0 1 0 175.95726 471.039804l183.59459 183.59459A509.823788 509.823788 0 0 1 512 1023.999573C229.248118 1023.999573 0.000213 794.751669 0.000213 511.999787 0.000213 243.626565 206.506794 23.42399 469.333351 1.749333z m427.647822 847.786313l-181.759924-181.759924c24.874656-32.46932 42.197316-71.03997 49.237312-113.109286h257.791893a509.866454 509.866454 0 0 1-125.269281 294.86921zM1022.293121 469.333138h-257.791893A256.213227 256.213227 0 0 0 554.666649 259.498559V1.749333C803.413212 22.271991 1001.685129 220.629241 1022.207787 469.333138z" fill="currentColor" stroke="none"/>}
                {type === 'area' && <><path d="M732.16 97.28c-130.56 0-166.4 261.12-256 261.12S367.616 296.96 250.88 296.96c-130.56 0-138.24 102.4-138.24 102.4v307.2h808.96V322.56s-58.88-225.28-189.44-225.28z" fill="currentColor" opacity="0.3" stroke="none"/><path d="M742.4 378.88c-130.56 0-171.52 122.88-261.12 122.88S303.616 343.04 204.8 343.04c-65.024 0-92.16 56.32-92.16 56.32v307.2h808.96V465.92s-48.64-87.04-179.2-87.04z" fill="currentColor" opacity="0.6" stroke="none"/><path d="M73.216 828.416h870.4v58.88h-870.4z" fill="currentColor" opacity="0.3" stroke="none"/></>}
                {type === 'scatter' && <path d="M445.7 609.8c0 19.4 10.3 37.3 27.1 46.9 16.8 9.7 37.4 9.7 54.2 0 16.8-9.7 27.1-27.6 27.1-46.9 0-29.9-24.3-54.2-54.2-54.2s-54.2 24.3-54.2 54.2z m0 0M179.2 613.8c-42.2 0-76.5 34.3-76.5 76.5s34.3 76.5 76.5 76.5 76.5-34.3 76.5-76.5-34.3-76.5-76.5-76.5z m0 0M144.9 401.1c0 29 23.5 52.5 52.5 52.5s52.5-23.5 52.5-52.5-23.5-52.5-52.5-52.5-52.5 23.5-52.5 52.5z m0 0M598.7 404c0 42.2 34.3 76.5 76.5 76.5 42.3 0 76.5-34.3 76.5-76.5 0-42.3-34.3-76.5-76.5-76.5-42.3 0-76.5 34.3-76.5 76.5z m0 0M849.3 169.2c-42.2 0-76.5 34.3-76.5 76.5s34.3 76.5 76.5 76.5 76.5-34.3 76.5-76.5-34.3-76.5-76.5-76.5z m0 0M261.6 583.1c0 13.2 7.1 25.5 18.5 32.1 11.5 6.6 25.6 6.6 37.1 0s18.5-18.9 18.5-32.1c0-20.5-16.6-37.1-37.1-37.1-20.4 0.1-37 16.7-37 37.1z m0 0M276.8 425.1c0 42.3 34.3 76.5 76.5 76.5 42.3 0 76.5-34.3 76.5-76.5s-34.3-76.5-76.5-76.5-76.5 34.3-76.5 76.5z m0 0M445.7 421.4c0 18.5 9.9 35.5 25.8 44.8 16 9.2 35.7 9.2 51.7 0s25.8-26.3 25.8-44.8c0-28.5-23.1-51.7-51.7-51.7-28.5 0-51.6 23.2-51.6 51.7z m0 0M398.2 208.8c0 42.3 34.3 76.5 76.5 76.5s76.5-34.3 76.5-76.5c0-42.3-34.3-76.5-76.5-76.5s-76.5 34.3-76.5 76.5z m0 0M693.7 599.2c0 42.3 34.3 76.5 76.5 76.5s76.5-34.3 76.5-76.5-34.3-76.5-76.5-76.5c-42.3 0-76.5 34.3-76.5 76.5z m0 0M62.1 828.9H959v60.7H62.1z" fill="currentColor" stroke="none"/>}
              </svg>
              <span className="chart-type-tooltip">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 选项 */}
      <div className="notion-menu-section">
        <div className="notion-menu-section-title">选项</div>
        <div className="notion-menu-item" onClick={() => updateConfig({ showDataLabels: !chartConfig.showDataLabels })}>
          <div className="notion-menu-item-label">数据标签</div>
          <div className="notion-menu-item-value">
            <div className={`notion-toggle ${chartConfig.showDataLabels !== false ? 'active' : ''}`}>
              <div className="notion-toggle-knob" />
              <input type="checkbox" checked={chartConfig.showDataLabels !== false} readOnly />
            </div>
          </div>
        </div>
        <div className="notion-menu-item" onClick={() => updateConfig({ showLegend: !chartConfig.showLegend })}>
          <div className="notion-menu-item-label">图例</div>
          <div className="notion-menu-item-value">
            <div className={`notion-toggle ${chartConfig.showLegend !== false ? 'active' : ''}`}>
              <div className="notion-toggle-knob" />
              <input type="checkbox" checked={chartConfig.showLegend !== false} readOnly />
            </div>
          </div>
        </div>
        {(chartType === 'line' || chartType === 'area') && (
          <div className="notion-menu-item" onClick={() => updateConfig({ smoothLine: !chartConfig.smoothLine })}>
            <div className="notion-menu-item-label">平滑折线</div>
            <div className="notion-menu-item-value">
              <div className={`notion-toggle ${chartConfig.smoothLine ? 'active' : ''}`}>
                <div className="notion-toggle-knob" />
                <input type="checkbox" checked={chartConfig.smoothLine || false} readOnly />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 风格 */}
      <div className="notion-menu-section">
        <div className="notion-menu-section-title">风格</div>
        <div
          className="notion-menu-item"
          ref={colorMenuItemRef}
          onClick={() => setActiveSubMenu(activeSubMenu === 'colorScheme' ? null : 'colorScheme')}
        >
          <div className="notion-menu-item-icon">
            <div style={{ width: 16, height: 16, borderRadius: 4, background: 'linear-gradient(135deg, #5B8FF9, #61DDAA, #F6BD16, #7262FD)' }} />
          </div>
          <div className="notion-menu-item-label">颜色</div>
          <div className="notion-menu-item-value">
            <span className="notion-menu-item-value-text">{COLOR_SCHEMES[chartConfig.colorScheme || 'auto'].label}</span>
            <ChevronRight />
          </div>
        </div>
      </div>

      {/* 颜色子菜单 Portal */}
      {activeSubMenu === 'colorScheme' && colorMenuPos && createPortal(
        <div
          className="notion-submenu"
          style={{
            position: 'fixed',
            top: colorMenuPos.top,
            left: colorMenuPos.left,
            zIndex: 10003,
          }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {(Object.keys(COLOR_SCHEMES) as ColorScheme[]).map(scheme => (
            <div
              key={scheme}
              className={`notion-submenu-item ${(chartConfig.colorScheme || 'auto') === scheme ? 'active' : ''}`}
              onClick={(e) => { e.stopPropagation(); updateConfig({ colorScheme: scheme }); setActiveSubMenu(null); }}
            >
              {(chartConfig.colorScheme || 'auto') === scheme && <CheckIcon />}
              <span>{COLOR_SCHEMES[scheme].label}</span>
              <div style={{ display: 'flex', gap: 3, marginLeft: 'auto' }}>
                {COLOR_SCHEMES[scheme].colors.slice(0, 5).map((color, i) => (
                  <div key={i} style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: color }} />
                ))}
              </div>
            </div>
          ))}
        </div>,
        document.body
      )}

      {/* 导出 */}
      <div className="notion-menu-section">
        <div className="notion-menu-section-title">导出</div>
        <div className="chart-type-buttons">
          <div className="chart-type-button" role="button" tabIndex={0} onClick={handleExportPNG}>
            <svg className="chart-type-icon" viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M220.5952 317.10208h187.904V100.6592h394.8032v300.95872h49.48992V51.2H372.51072L171.15648 283.17696v118.44096h49.43872zM114.432 440.77568v322.176h56.70912v209.1776l681.6256 0.6656v-209.82784h56.80128V440.77568H114.432z m495.6672 133.53472c5.26848-28.05248 22.17984-54.97856 48.68096-67.34336 13.19936-6.35392 27.72992-9.5232 42.368-9.84064 14.67904-0.29184 29.37856 2.33984 42.83904 7.808 24.41216 9.6256 44.032 32.62976 45.76256 59.29472h-41.35936c-3.40992-22.26176-27.93984-35.00032-48.83968-32.95232-21.50912 0.82944-39.76192 17.57184-45.45024 37.71904-6.67136 23.23968-7.02976 49.31584 2.95936 71.72096 8.0384 19.09248 28.08832 33.17248 49.21856 31.28832 23.17824-0.48128 44.98944-19.98848 45.37856-43.68896v-1.152h-43.4688v-32.78848h81.87904v105.40544h-33.94048c-0.31232-6.51776-0.59904-12.9536-0.9216-19.47648-11.88864 20.10112-36.95104 26.38336-58.84928 26.29632-22.1184 0.54272-43.6224-9.15968-58.76224-24.9856-26.96192-27.95008-34.98496-70.03648-27.4944-107.30496zM413.50144 503.63904h43.47904l77.98784 126.17728V503.63904h38.41024v196.23424h-37.87776L451.584 568.0128v131.86048h-38.08256V503.63904z m-179.5584 0c30.59712 0.07168 61.2608-0.23552 91.84256 0.15872 24.40192 0.98816 47.0272 18.02752 54.22592 41.44128 8.18688 25.00096 1.99168 56.25856-20.44416 71.808-13.40928 10.13248-30.6688 12.1856-46.95552 11.55584h-37.632v71.28576h-41.0368v-196.2496z m569.35936 419.67616l-582.70208-0.5632v-159.77984h582.70208v160.34304z" fill="currentColor" stroke="none"/>
              <path d="M344.19712 580.37248c7.04-14.0032 2.41664-34.69312-13.4912-40.22272-6.18496-2.03264-12.63616-2.49856-19.07712-2.57024-6.41536-0.0768-12.928 0.3072-19.36896 0.07168h-17.27488v57.56928h38.99904c11.6736 0.34816 25.1392-3.17952 30.21312-14.848z" fill="currentColor" stroke="none"/>
            </svg>
            <span className="chart-type-text">PNG</span>
            <span className="chart-type-tooltip">PNG</span>
          </div>
          <div className="chart-type-button" role="button" tabIndex={0} onClick={handleExportSVG}>
            <svg className="chart-type-icon" viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M220.544 317.09696h187.9552V100.65408h394.82368v300.9536h49.46432V51.2H372.54656L171.16672 283.17184v118.43584h49.37728zM114.44224 440.77056v322.17088h56.70912v209.25952l681.62048 0.59904v-209.8432h56.79104V440.77056H114.44224z m486.57408 133.47328c5.36576-28.03712 22.26176-54.97856 48.70656-67.2512 13.19936-6.46144 27.73504-9.64096 42.42432-9.94816 14.62272-0.29184 29.31712 2.3552 42.78784 7.82336 24.38144 9.6256 44.07296 32.7168 45.80864 59.37152h-41.35424c-3.39968-22.26176-27.9552-35.06176-48.93184-32.95232-21.50912 0.75264-39.68512 17.48992-45.44 37.71904-6.58944 23.23456-7.04 49.3056 2.944 71.71584 8.13056 19.09248 28.12416 33.17248 49.24928 31.28832 23.23968-0.47616 45.05088-19.98848 45.35296-43.69408v-1.14688h-43.392v-32.7936h81.88416v105.4976h-34.02752c-0.29696-6.528-0.59904-13.0304-0.91648-19.56352-11.86304 20.10112-36.85888 26.38336-58.76224 26.38336-22.1184 0.52224-43.62752-9.18016-58.8544-25.07264-26.94144-27.9552-34.97472-70.1184-27.47904-107.37664zM462.4384 503.55712l42.84928 137.7792 42.5728-137.7792h42.5728l-66.50368 196.3008h-38.68672l-66.52416-196.3008h43.71968z m-103.05536 128.5632c-11.53536-10.69568-28.25728-11.05408-42.66496-15.06816-20.91008-5.22752-44.06784-9.99936-58.76224-27.13088-11.35616-13.98784-12.42112-33.83808-8.40704-50.81088 5.53984-22.56384 27.49952-36.71552 49.21856-40.5248a120.50944 120.50944 0 0 1 21.80096-1.90464c22.11328 0.07168 44.39552 6.28224 60.21632 22.17984 11.07968 11.15136 16.74752 26.80832 17.26976 42.42944h-38.99904c-0.44544-13.12256-9.53344-25.59488-22.72256-28.02176-13.99808-2.81088-29.99296-3.4816-42.62912 4.0704-11.98592 7.64416-11.67872 28.24192 1.41824 34.62144 15.3088 8.16128 33.11616 9.53856 49.46944 14.7456 17.18272 5.16608 36.26496 9.69728 48.768 23.57248 11.59168 15.00672 13.17376 35.90144 8.64256 53.7856-6.36928 20.9152-25.984 34.97984-46.66368 39.54176-20.50048 5.05344-42.25536 3.77856-62.71488-0.98816-20.44416-4.5312-38.62016-17.49504-45.80352-39.3728-1.96096-5.83168-3.77856-22.19008-3.77856-22.19008h39.53664c-0.44544 14.91968 11.8272 27.12064 25.73824 30.43328 14.71488 3.49184 31.29344 3.34336 44.75392-4.09088 12.12928-6.65088 15.22688-24.99584 6.31296-35.2768z m443.93984 291.2512l-582.77888-0.63488v-159.77984h582.77888v160.41472z" fill="currentColor" stroke="none"/>
            </svg>
            <span className="chart-type-text">SVG</span>
            <span className="chart-type-tooltip">SVG</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartSettingsMenu;
