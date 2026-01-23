import React, { useState, useEffect, useRef } from 'react';
import { TableData, Row, Column } from '../types/table';
import { ViewType } from '../types/view';
import { ChartType } from '../types/chart';
import { ChartViewHandle } from '../views/chart/ChartView';

interface ToolbarProps {
  tableData: TableData;
  currentView: ViewType;
  onRefresh: () => void;
  onAddRow?: (row: Row) => void;
  onFilter?: (columnId: string, value: string) => void;
  onToggleColumnVisibility?: (columnId: string) => void;
  onToggleAllColumnsVisibility?: () => void;
  visibleColumns?: string[];
  chartType?: ChartType;
  onChartTypeChange?: (type: ChartType) => void;
  chartRef?: React.RefObject<ChartViewHandle>;
}

/**
 * 工具栏组件
 */
const Toolbar: React.FC<ToolbarProps> = ({
  tableData,
  currentView,
  onRefresh,
  onAddRow,
  onFilter,
  onToggleColumnVisibility,
  onToggleAllColumnsVisibility,
  visibleColumns,
  chartType,
  onChartTypeChange,
  chartRef
}) => {
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [showChartSettingsMenu, setShowChartSettingsMenu] = useState(false);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const filterMenuRef = useRef<HTMLDivElement>(null);
  const columnMenuRef = useRef<HTMLDivElement>(null);
  const chartSettingsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        setShowFilterMenu(false);
      }
      if (columnMenuRef.current && !columnMenuRef.current.contains(event.target as Node)) {
        setShowColumnMenu(false);
      }
      if (chartSettingsMenuRef.current && !chartSettingsMenuRef.current.contains(event.target as Node)) {
        setShowChartSettingsMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleExport = () => {
    // 导出为CSV格式
    try {
      const headers = tableData.columns.map(col => col.name).join(',');
      const rows = tableData.rows.map(row => {
        return tableData.columns.map(col => {
          const value = row.cells[col.id];
          // 处理包含逗号或引号的值
          if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value ?? '';
        }).join(',');
      }).join('\n');

      const csv = `${headers}\n${rows}`;

      // 创建下载链接
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${tableData.metadata.sourceFile.replace(/\..+$/, '')}_export.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('导出失败,请重试');
    }
  };

  const handleAddRow = () => {
    if (!onAddRow) {
      alert('添加行功能在此视图中不可用');
      return;
    }

    // 创建新行,使用空值
    const newRow: Row = {
      id: `row-${Date.now()}`,
      cells: {}
    };

    // 初始化所有列的空值
    tableData.columns.forEach(col => {
      newRow.cells[col.id] = '';
    });

    onAddRow(newRow);
  };

  const handleExportPNG = () => {
    if (!chartRef?.current) return;

    const echartsInstance = chartRef.current.getEchartsInstance();
    if (!echartsInstance) return;

    const url = echartsInstance.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#fff',
    });

    const link = document.createElement('a');
    link.download = `chart-${Date.now()}.png`;
    link.href = url;
    link.click();
  };

  const handleExportSVG = () => {
    if (!chartRef?.current) return;

    const echartsInstance = chartRef.current.getEchartsInstance();
    if (!echartsInstance) return;

    const url = echartsInstance.getDataURL({
      type: 'svg',
      backgroundColor: '#fff',
    });

    const link = document.createElement('a');
    link.download = `chart-${Date.now()}.svg`;
    link.href = url;
    link.click();
  };

  return (
    <div className="tableview-toolbar">
      <div className="toolbar-right">
        {currentView === ViewType.TABLE && onFilter && (
          <>
            {/* 筛选按钮 */}
            <div className="filter-menu" ref={filterMenuRef}>
              <button
                className="toolbar-btn"
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                title="筛选"
              >
                🔍
              </button>
              {showFilterMenu && (
                <div className="filter-dropdown">
                  {tableData.columns.map(column => (
                    <div key={column.id} className="filter-item">
                      <label className="filter-label">{column.name}</label>
                      <input
                        type="text"
                        value={filters[column.id] || ''}
                        onChange={e => {
                          const value = e.target.value;
                          setFilters({ ...filters, [column.id]: value });
                          onFilter(column.id, value);
                        }}
                        placeholder={`筛选 ${column.name}...`}
                        className="filter-input-field"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 列显示/隐藏控制 */}
            <div className="column-visibility-menu" ref={columnMenuRef}>
              <button
                className="toolbar-btn"
                title="列设置"
                onClick={() => setShowColumnMenu(!showColumnMenu)}
              >
                ⚙️
              </button>
              {showColumnMenu && (
                <div className="dropdown-content">
                  <label>
                    <input
                      type="checkbox"
                      checked={visibleColumns?.length === tableData.columns.length}
                      onChange={() => onToggleAllColumnsVisibility && onToggleAllColumnsVisibility()}
                    />
                    全选/全不选
                  </label>
                  {tableData.columns.map(column => (
                    <label key={column.id}>
                      <input
                        type="checkbox"
                        checked={visibleColumns?.includes(column.id) !== false}
                        onChange={() => onToggleColumnVisibility && onToggleColumnVisibility(column.id)}
                      />
                      {column.name}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {currentView === ViewType.TABLE && (
          <button
            className="toolbar-btn"
            onClick={handleAddRow}
            title="添加行"
          >
            +
          </button>
        )}

        {currentView === ViewType.CHART && (
          <div className="chart-settings-menu" ref={chartSettingsMenuRef}>
            <button
              className="toolbar-btn"
              title="图表设置"
              onClick={() => setShowChartSettingsMenu(!showChartSettingsMenu)}
            >
              ⚙️
            </button>
            {showChartSettingsMenu && (
              <div className="dropdown-content">
                <div className="chart-type-header">
                  <div className="chart-type-title">图表类型</div>
                </div>
                <div className="chart-type-buttons">
                  {(['bar', 'line', 'pie', 'doughnut', 'area', 'scatter'] as ChartType[]).map(type => (
                    <div
                      key={type}
                      className={`chart-type-button ${chartType === type ? 'chart-type-button-active' : ''}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        onChartTypeChange && onChartTypeChange(type);
                        setShowChartSettingsMenu(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          onChartTypeChange && onChartTypeChange(type);
                          setShowChartSettingsMenu(false);
                        }
                      }}
                    >
                      <svg className="chart-type-icon" viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeWidth="1.5">
                        {type === 'bar' && (
                          <path d="M194.56 386.048q31.744 0 46.592 19.456t14.848 43.008l0 447.488-192.512 0 0-443.392q0-31.744 19.968-49.152t43.52-17.408l67.584 0zM514.048 134.144q27.648 0 44.032 16.896t16.384 40.448l0 704.512-191.488 0 0-702.464q0-15.36 6.144-26.624t15.36-18.432 20.48-10.752 20.48-3.584l68.608 0zM832.512 577.536q9.216 0 19.968 5.12t20.48 14.336 16.384 20.992 6.656 25.088l0 252.928-191.488 0 0-250.88q0-11.264 4.608-23.552t12.8-22.016 19.456-15.872 24.576-6.144l66.56 0z" fill="currentColor" stroke="none"/>
                        )}
                        {type === 'line' && (
                          <>
                            <path d="M896 896H96a32 32 0 0 1-32-32V224a32 32 0 0 1 64 0v608h768a32 32 0 1 1 0 64z" fill="currentColor" stroke="none"/>
                            <path d="M247.008 640a32 32 0 0 1-20.992-56.192l200.992-174.24a32 32 0 0 1 42.272 0.288l172.128 153.44 229.088-246.304a32 32 0 0 1 46.88 43.616l-250.432 269.216a31.936 31.936 0 0 1-44.704 2.08l-174.56-155.52-179.744 155.84a31.872 31.872 0 0 1-20.928 7.776z" fill="currentColor" stroke="none"/>
                          </>
                        )}
                        {type === 'pie' && (
                          <>
                            <path d="M486.4 128C288 128 128 288 128 486.4s160 358.4 358.4 358.4V486.4h358.4c0-198.4-160-358.4-358.4-358.4z" fill="currentColor" stroke="none"/>
                            <path d="M537.6 537.6V896C736 896 896 736 896 537.6H537.6z" fill="currentColor" stroke="none"/>
                          </>
                        )}
                        {type === 'doughnut' && (
                          <path d="M469.333351 1.749333v257.791892a256.085227 256.085227 0 1 0 175.95726 471.039804l183.59459 183.59459A509.823788 509.823788 0 0 1 512 1023.999573C229.248118 1023.999573 0.000213 794.751669 0.000213 511.999787 0.000213 243.626565 206.506794 23.42399 469.333351 1.749333z m427.647822 847.786313l-181.759924-181.759924c24.874656-32.46932 42.197316-71.03997 49.237312-113.109286h257.791893a509.866454 509.866454 0 0 1-125.269281 294.86921zM1022.293121 469.333138h-257.791893A256.213227 256.213227 0 0 0 554.666649 259.498559V1.749333C803.413212 22.271991 1001.685129 220.629241 1022.207787 469.333138z" fill="currentColor" stroke="none"/>
                        )}
                        {type === 'area' && (
                          <>
                            <path d="M732.16 97.28c-130.56 0-166.4 261.12-256 261.12S367.616 296.96 250.88 296.96c-130.56 0-138.24 102.4-138.24 102.4v307.2h808.96V322.56s-58.88-225.28-189.44-225.28z" fill="currentColor" opacity="0.3" stroke="none"/>
                            <path d="M742.4 378.88c-130.56 0-171.52 122.88-261.12 122.88S303.616 343.04 204.8 343.04c-65.024 0-92.16 56.32-92.16 56.32v307.2h808.96V465.92s-48.64-87.04-179.2-87.04z" fill="currentColor" opacity="0.6" stroke="none"/>
                            <path d="M73.216 828.416h870.4v58.88h-870.4z" fill="currentColor" opacity="0.3" stroke="none"/>
                          </>
                        )}
                        {type === 'scatter' && (
                          <path d="M445.7 609.8c0 19.4 10.3 37.3 27.1 46.9 16.8 9.7 37.4 9.7 54.2 0 16.8-9.7 27.1-27.6 27.1-46.9 0-29.9-24.3-54.2-54.2-54.2s-54.2 24.3-54.2 54.2z m0 0M179.2 613.8c-42.2 0-76.5 34.3-76.5 76.5s34.3 76.5 76.5 76.5 76.5-34.3 76.5-76.5-34.3-76.5-76.5-76.5z m0 0M144.9 401.1c0 29 23.5 52.5 52.5 52.5s52.5-23.5 52.5-52.5-23.5-52.5-52.5-52.5-52.5 23.5-52.5 52.5z m0 0M598.7 404c0 42.2 34.3 76.5 76.5 76.5 42.3 0 76.5-34.3 76.5-76.5 0-42.3-34.3-76.5-76.5-76.5-42.3 0-76.5 34.3-76.5 76.5z m0 0M849.3 169.2c-42.2 0-76.5 34.3-76.5 76.5s34.3 76.5 76.5 76.5 76.5-34.3 76.5-76.5-34.3-76.5-76.5-76.5z m0 0M261.6 583.1c0 13.2 7.1 25.5 18.5 32.1 11.5 6.6 25.6 6.6 37.1 0s18.5-18.9 18.5-32.1c0-20.5-16.6-37.1-37.1-37.1-20.4 0.1-37 16.7-37 37.1z m0 0M276.8 425.1c0 42.3 34.3 76.5 76.5 76.5 42.3 0 76.5-34.3 76.5-76.5s-34.3-76.5-76.5-76.5-76.5 34.3-76.5 76.5z m0 0M445.7 421.4c0 18.5 9.9 35.5 25.8 44.8 16 9.2 35.7 9.2 51.7 0s25.8-26.3 25.8-44.8c0-28.5-23.1-51.7-51.7-51.7-28.5 0-51.6 23.2-51.6 51.7z m0 0M398.2 208.8c0 42.3 34.3 76.5 76.5 76.5s76.5-34.3 76.5-76.5c0-42.3-34.3-76.5-76.5-76.5s-76.5 34.3-76.5 76.5z m0 0M693.7 599.2c0 42.3 34.3 76.5 76.5 76.5s76.5-34.3 76.5-76.5-34.3-76.5-76.5-76.5c-42.3 0-76.5 34.3-76.5 76.5z m0 0M62.1 828.9H959v60.7H62.1z" fill="currentColor" stroke="none"/>
                        )}
                      </svg>
                      <span className="chart-type-tooltip">
                        {type === 'bar' && '柱状图'}
                        {type === 'line' && '折线图'}
                        {type === 'pie' && '饼图'}
                        {type === 'doughnut' && '环饼图'}
                        {type === 'area' && '面积图'}
                        {type === 'scatter' && '散点图'}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="chart-type-header">
                  <div className="chart-type-title">导出</div>
                </div>
                <div className="chart-type-buttons">
                  <div
                    className="chart-type-button"
                    role="button"
                    tabIndex={0}
                    onClick={handleExportPNG}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleExportPNG();
                      }
                    }}
                  >
                    <svg className="chart-type-icon" viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M220.5952 317.10208h187.904V100.6592h394.8032v300.95872h49.48992V51.2H372.51072L171.15648 283.17696v118.44096h49.43872zM114.432 440.77568v322.176h56.70912v209.1776l681.6256 0.6656v-209.82784h56.80128V440.77568H114.432z m495.6672 133.53472c5.26848-28.05248 22.17984-54.97856 48.68096-67.34336 13.19936-6.35392 27.72992-9.5232 42.368-9.84064 14.67904-0.29184 29.37856 2.33984 42.83904 7.808 24.41216 9.6256 44.032 32.62976 45.76256 59.29472h-41.35936c-3.40992-22.26176-27.93984-35.00032-48.83968-32.95232-21.50912 0.82944-39.76192 17.57184-45.45024 37.71904-6.67136 23.23968-7.02976 49.31584 2.95936 71.72096 8.0384 19.09248 28.08832 33.17248 49.21856 31.28832 23.17824-0.48128 44.98944-19.98848 45.37856-43.68896v-1.152h-43.4688v-32.78848h81.87904v105.40544h-33.94048c-0.31232-6.51776-0.59904-12.9536-0.9216-19.47648-11.88864 20.10112-36.95104 26.38336-58.84928 26.29632-22.1184 0.54272-43.6224-9.15968-58.76224-24.9856-26.96192-27.95008-34.98496-70.03648-27.4944-107.30496zM413.50144 503.63904h43.47904l77.98784 126.17728V503.63904h38.41024v196.23424h-37.87776L451.584 568.0128v131.86048h-38.08256V503.63904z m-179.5584 0c30.59712 0.07168 61.2608-0.23552 91.84256 0.15872 24.40192 0.98816 47.0272 18.02752 54.22592 41.44128 8.18688 25.00096 1.99168 56.25856-20.44416 71.808-13.40928 10.13248-30.6688 12.1856-46.95552 11.55584h-37.632v71.28576h-41.0368v-196.2496z m569.35936 419.67616l-582.70208-0.5632v-159.77984h582.70208v160.34304z" fill="currentColor" stroke="none"/>
                      <path d="M344.19712 580.37248c7.04-14.0032 2.41664-34.69312-13.4912-40.22272-6.18496-2.03264-12.63616-2.49856-19.07712-2.57024-6.41536-0.0768-12.928 0.3072-19.36896 0.07168h-17.27488v57.56928h38.99904c11.6736 0.34816 25.1392-3.17952 30.21312-14.848z" fill="currentColor" stroke="none"/>
                    </svg>
                    <span className="chart-type-text">PNG</span>
                    <span className="chart-type-tooltip">PNG</span>
                  </div>
                  <div
                    className="chart-type-button"
                    role="button"
                    tabIndex={0}
                    onClick={handleExportSVG}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleExportSVG();
                      }
                    }}
                  >
                    <svg className="chart-type-icon" viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M220.544 317.09696h187.9552V100.65408h394.82368v300.9536h49.46432V51.2H372.54656L171.16672 283.17184v118.43584h49.37728zM114.44224 440.77056v322.17088h56.70912v209.25952l681.62048 0.59904v-209.8432h56.79104V440.77056H114.44224z m486.57408 133.47328c5.36576-28.03712 22.26176-54.97856 48.70656-67.2512 13.19936-6.46144 27.73504-9.64096 42.42432-9.94816 14.62272-0.29184 29.31712 2.3552 42.78784 7.82336 24.38144 9.6256 44.07296 32.7168 45.80864 59.37152h-41.35424c-3.39968-22.26176-27.9552-35.06176-48.93184-32.95232-21.50912 0.75264-39.68512 17.48992-45.44 37.71904-6.58944 23.23456-7.04 49.3056 2.944 71.71584 8.13056 19.09248 28.12416 33.17248 49.24928 31.28832 23.23968-0.47616 45.05088-19.98848 45.35296-43.69408v-1.14688h-43.392v-32.7936h81.88416v105.4976h-34.02752c-0.29696-6.528-0.59904-13.0304-0.91648-19.56352-11.86304 20.10112-36.85888 26.38336-58.76224 26.38336-22.1184 0.52224-43.62752-9.18016-58.8544-25.07264-26.94144-27.9552-34.97472-70.1184-27.47904-107.37664zM462.4384 503.55712l42.84928 137.7792 42.5728-137.7792h42.5728l-66.50368 196.3008h-38.68672l-66.52416-196.3008h43.71968z m-103.05536 128.5632c-11.53536-10.69568-28.25728-11.05408-42.66496-15.06816-20.91008-5.22752-44.06784-9.99936-58.76224-27.13088-11.35616-13.98784-12.42112-33.83808-8.40704-50.81088 5.53984-22.56384 27.49952-36.71552 49.21856-40.5248a120.50944 120.50944 0 0 1 21.80096-1.90464c22.11328 0.07168 44.39552 6.28224 60.21632 22.17984 11.07968 11.15136 16.74752 26.80832 17.26976 42.42944h-38.99904c-0.44544-13.12256-9.53344-25.59488-22.72256-28.02176-13.99808-2.81088-29.99296-3.4816-42.62912 4.0704-11.98592 7.64416-11.67872 28.24192 1.41824 34.62144 15.3088 8.16128 33.11616 9.53856 49.46944 14.7456 17.18272 5.16608 36.26496 9.69728 48.768 23.57248 11.59168 15.00672 13.17376 35.90144 8.64256 53.7856-6.36928 20.9152-25.984 34.97984-46.66368 39.54176-20.50048 5.05344-42.25536 3.77856-62.71488-0.98816-20.44416-4.5312-38.62016-17.49504-45.80352-39.3728-1.96096-5.83168-3.77856-22.19008-3.77856-22.19008h39.53664c-0.44544 14.91968 11.8272 27.12064 25.73824 30.43328 14.71488 3.49184 31.29344 3.34336 44.75392-4.09088 12.12928-6.65088 15.22688-24.99584 6.31296-35.2768z m443.93984 291.2512l-582.77888-0.63488v-159.77984h582.77888v160.41472z" fill="currentColor" stroke="none"/>
                    </svg>
                    <span className="chart-type-text">SVG</span>
                    <span className="chart-type-tooltip">SVG</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <button
          className="toolbar-btn"
          onClick={handleExport}
          title="导出"
        >
          📥
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
