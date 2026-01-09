/**
 * 多语言翻译
 */

export interface Translation {
  // 设置页面
  settings: {
    title: string;
    language: string;
    languageDesc: string;
    defaultView: string;
    defaultViewDesc: string;
    tableView: string;
    showRowNumbers: string;
    showRowNumbersDesc: string;
    enableSorting: string;
    enableSortingDesc: string;
    enableFiltering: string;
    enableFilteringDesc: string;
    pageSize: string;
    pageSizeDesc: string;
    chartView: string;
    defaultChartType: string;
    defaultChartTypeDesc: string;
    calendarView: string;
    firstDayOfWeek: string;
    firstDayOfWeekDesc: string;
    performance: string;
    maxRows: string;
    maxRowsDesc: string;
  };

  // 图表视图
  chart: {
    chartType: string;
    xAxis: string;
    yAxis: string;
    aggregation: string;
    xAxisSort: string;
    noData: string;
    noNumericColumns: string;
    bar: string;
    line: string;
    pie: string;
    doughnut: string;
    area: string;
    scatter: string;
    sum: string;
    count: string;
    average: string;
    min: string;
    max: string;
    ascending: string;
    descending: string;
    none: string;
    export: string;
    options: string;
    showDataLabels: string;
    showLegend: string;
    smoothLine: string;
  };

  // 视图类型
  views: {
    table: string;
    chart: string;
    calendar: string;
    kanban: string;
  };

  // 日历视图
  calendar: {
    view: string;
    dateColumn: string;
    endDateColumn: string;
    titleColumn: string;
    colorColumn: string;
    options: string;
    showWeekends: string;
    noDateColumn: string;
    noDateColumnHint: string;
    noData: string;
    none: string;
    today: string;
    month: string;
    week: string;
    day: string;
    list: string;
    dayGridMonth: string;
    timeGridWeek: string;
    timeGridDay: string;
    listWeek: string;
  };

  // 星期
  weekdays: {
    sunday: string;
    monday: string;
    saturday: string;
  };

  // 看板视图
  kanban: {
    groupBy: string;
    titleColumn: string;
    descriptionColumn: string;
    tagsColumn: string;
    priorityColumn: string;
    assigneeColumn: string;
    dueDateColumn: string;
    options: string;
    showCardCount: string;
    compactMode: string;
    noGroupColumn: string;
    noGroupColumnHint: string;
    noData: string;
    none: string;
  };
}

export const translations: Record<'en' | 'zh-CN', Translation> = {
  'en': {
    settings: {
      title: 'TableView Settings',
      language: 'Language',
      languageDesc: 'Select interface language',
      defaultView: 'Default view',
      defaultViewDesc: 'Choose the default view type',
      tableView: 'Table View',
      showRowNumbers: 'Show row numbers',
      showRowNumbersDesc: 'Display row numbers in table view',
      enableSorting: 'Enable sorting',
      enableSortingDesc: 'Allow sorting columns',
      enableFiltering: 'Enable filtering',
      enableFilteringDesc: 'Allow filtering data',
      pageSize: 'Page size',
      pageSizeDesc: 'Number of rows per page',
      chartView: 'Chart View',
      defaultChartType: 'Default chart type',
      defaultChartTypeDesc: 'Choose the default chart type',
      calendarView: 'Calendar View',
      firstDayOfWeek: 'First day of week',
      firstDayOfWeekDesc: 'Choose the first day of the week',
      performance: 'Performance',
      maxRows: 'Maximum rows',
      maxRowsDesc: 'Maximum number of rows to display (for performance)',
    },
    chart: {
      chartType: 'Chart Type',
      xAxis: 'X Axis',
      yAxis: 'Y Axis',
      aggregation: 'Aggregation',
      xAxisSort: 'X Axis Sort',
      noData: 'No data available for chart visualization',
      noNumericColumns: 'No numeric columns available',
      bar: 'Bar',
      line: 'Line',
      pie: 'Pie',
      doughnut: 'Doughnut',
      area: 'Area',
      scatter: 'Scatter',
      sum: 'Sum',
      count: 'Count',
      average: 'Average',
      min: 'Min',
      max: 'Max',
      ascending: 'Ascending',
      descending: 'Descending',
      none: 'None',
      export: 'Export',
      options: 'Options',
      showDataLabels: 'Show Data Labels',
      showLegend: 'Show Legend',
      smoothLine: 'Smooth Line',
    },
    views: {
      table: 'Table',
      chart: 'Chart',
      calendar: 'Calendar',
      kanban: 'Kanban',
    },
    calendar: {
      view: 'View',
      dateColumn: 'Date Column',
      endDateColumn: 'End Date Column',
      titleColumn: 'Title Column',
      colorColumn: 'Color Column',
      options: 'Options',
      showWeekends: 'Show Weekends',
      noDateColumn: 'No date column found',
      noDateColumnHint: 'Please add a date column to use calendar view',
      noData: 'No data available for calendar view',
      none: 'None',
      today: 'Today',
      month: 'Month',
      week: 'Week',
      day: 'Day',
      list: 'List',
      dayGridMonth: 'Month',
      timeGridWeek: 'Week',
      timeGridDay: 'Day',
      listWeek: 'List',
    },
    weekdays: {
      sunday: 'Sunday',
      monday: 'Monday',
      saturday: 'Saturday',
    },
    kanban: {
      groupBy: 'Group By',
      titleColumn: 'Title Column',
      descriptionColumn: 'Description Column',
      tagsColumn: 'Tags Column',
      priorityColumn: 'Priority Column',
      assigneeColumn: 'Assignee Column',
      dueDateColumn: 'Due Date Column',
      options: 'Options',
      showCardCount: 'Show Card Count',
      compactMode: 'Compact Mode',
      noGroupColumn: 'No groupable column found',
      noGroupColumnHint: 'Please add a SELECT or TEXT column to use kanban view',
      noData: 'No data available for kanban view',
      none: 'None',
    },
  },
  'zh-CN': {
    settings: {
      title: 'TableView 设置',
      language: '语言',
      languageDesc: '选择界面语言',
      defaultView: '默认视图',
      defaultViewDesc: '选择默认的视图类型',
      tableView: '表格视图',
      showRowNumbers: '显示行号',
      showRowNumbersDesc: '在表格视图中显示行号',
      enableSorting: '启用排序',
      enableSortingDesc: '允许对列进行排序',
      enableFiltering: '启用筛选',
      enableFilteringDesc: '允许筛选数据',
      pageSize: '每页行数',
      pageSizeDesc: '每页显示的行数',
      chartView: '图表视图',
      defaultChartType: '默认图表类型',
      defaultChartTypeDesc: '选择默认的图表类型',
      calendarView: '日历视图',
      firstDayOfWeek: '每周第一天',
      firstDayOfWeekDesc: '选择每周的第一天',
      performance: '性能',
      maxRows: '最大行数',
      maxRowsDesc: '为提高性能，限制显示的最大行数',
    },
    chart: {
      chartType: '图表类型',
      xAxis: 'X 轴',
      yAxis: 'Y 轴',
      aggregation: '聚合方式',
      xAxisSort: 'X 轴排序',
      noData: '没有可用的数据来显示图表',
      noNumericColumns: '没有可用的数值列',
      bar: '柱状图',
      line: '折线图',
      pie: '饼图',
      doughnut: '环形图',
      area: '面积图',
      scatter: '散点图',
      sum: '总和',
      count: '计数',
      average: '平均值',
      min: '最小值',
      max: '最大值',
      ascending: '升序',
      descending: '降序',
      none: '无',
      export: '导出',
      options: '选项',
      showDataLabels: '显示数据标签',
      showLegend: '显示图例',
      smoothLine: '平滑曲线',
    },
    views: {
      table: '表格',
      chart: '图表',
      calendar: '日历',
      kanban: '看板',
    },
    calendar: {
      view: '视图',
      dateColumn: '日期列',
      endDateColumn: '结束日期列',
      titleColumn: '标题列',
      colorColumn: '颜色列',
      options: '选项',
      showWeekends: '显示周末',
      noDateColumn: '未找到日期列',
      noDateColumnHint: '请添加日期列以使用日历视图',
      noData: '没有可用的数据来显示日历',
      none: '无',
      today: '今天',
      month: '月',
      week: '周',
      day: '日',
      list: '列表',
      dayGridMonth: '月视图',
      timeGridWeek: '周视图',
      timeGridDay: '日视图',
      listWeek: '列表视图',
    },
    weekdays: {
      sunday: '星期日',
      monday: '星期一',
      saturday: '星期六',
    },
    kanban: {
      groupBy: '分组依据',
      titleColumn: '标题列',
      descriptionColumn: '描述列',
      tagsColumn: '标签列',
      priorityColumn: '优先级列',
      assigneeColumn: '负责人列',
      dueDateColumn: '截止日期列',
      options: '选项',
      showCardCount: '显示卡片数量',
      compactMode: '紧凑模式',
      noGroupColumn: '未找到可分组的列',
      noGroupColumnHint: '请添加 SELECT 或 TEXT 类型的列以使用看板视图',
      noData: '没有可用的数据来显示看板',
      none: '无',
    },
  },
};

/**
 * 获取翻译文本
 */
export function t(lang: 'en' | 'zh-CN', key: string): string {
  const keys = key.split('.');
  let value: any = translations[lang];

  for (const k of keys) {
    if (value && typeof value === 'object') {
      value = value[k];
    } else {
      return key; // 如果找不到翻译，返回键名
    }
  }

  return typeof value === 'string' ? value : key;
}
