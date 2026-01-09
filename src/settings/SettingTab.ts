import { App, PluginSettingTab, Setting } from 'obsidian';
import TableViewPlugin from '../main';
import { t } from '../i18n/translations';

/**
 * 设置选项卡
 */
export class SettingTab extends PluginSettingTab {
  plugin: TableViewPlugin;

  constructor(app: App, plugin: TableViewPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    const lang = this.plugin.settings.language;

    // 标题
    containerEl.createEl('h2', { text: t(lang, 'settings.title') });

    // 语言设置
    containerEl.createEl('h3', { text: t(lang, 'settings.language') });

    new Setting(containerEl)
      .setName(t(lang, 'settings.language'))
      .setDesc(t(lang, 'settings.languageDesc'))
      .addDropdown(dropdown => dropdown
        .addOption('en', 'English')
        .addOption('zh-CN', '简体中文')
        .setValue(this.plugin.settings.language)
        .onChange(async (value: 'en' | 'zh-CN') => {
          this.plugin.settings.language = value;
          await this.plugin.saveSettings();
          this.display(); // 重新渲染设置页面以应用新语言
        })
      );

    // 默认视图
    new Setting(containerEl)
      .setName(t(lang, 'settings.defaultView'))
      .setDesc(t(lang, 'settings.defaultViewDesc'))
      .addDropdown(dropdown => dropdown
        .addOption('table', t(lang, 'views.table'))
        .addOption('chart', t(lang, 'views.chart'))
        .addOption('calendar', t(lang, 'views.calendar'))
        .addOption('kanban', t(lang, 'views.kanban'))
        .setValue(this.plugin.settings.defaultView)
        .onChange(async (value: any) => {
          this.plugin.settings.defaultView = value;
          await this.plugin.saveSettings();
        })
      );

    // 表格设置
    containerEl.createEl('h3', { text: t(lang, 'settings.tableView') });

    new Setting(containerEl)
      .setName(t(lang, 'settings.showRowNumbers'))
      .setDesc(t(lang, 'settings.showRowNumbersDesc'))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.showRowNumbers)
        .onChange(async (value) => {
          this.plugin.settings.showRowNumbers = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t(lang, 'settings.enableSorting'))
      .setDesc(t(lang, 'settings.enableSortingDesc'))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.enableSorting)
        .onChange(async (value) => {
          this.plugin.settings.enableSorting = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t(lang, 'settings.enableFiltering'))
      .setDesc(t(lang, 'settings.enableFilteringDesc'))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.enableFiltering)
        .onChange(async (value) => {
          this.plugin.settings.enableFiltering = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t(lang, 'settings.pageSize'))
      .setDesc(t(lang, 'settings.pageSizeDesc'))
      .addText(text => text
        .setPlaceholder('50')
        .setValue(String(this.plugin.settings.pageSize))
        .onChange(async (value) => {
          const num = parseInt(value);
          if (!isNaN(num) && num > 0) {
            this.plugin.settings.pageSize = num;
            await this.plugin.saveSettings();
          }
        })
      );

    // 表格样式设置
    new Setting(containerEl)
      .setName('表格字体大小')
      .setDesc('设置表格内容的字体大小(像素),建议范围: 12-16')
      .addText(text => text
        .setPlaceholder('14')
        .setValue(String(this.plugin.settings.tableFontSize))
        .onChange(async (value) => {
          const num = parseInt(value);
          if (!isNaN(num) && num >= 10 && num <= 20) {
            this.plugin.settings.tableFontSize = num;
            await this.plugin.saveSettings();
          }
        })
      );

    new Setting(containerEl)
      .setName('表格行高')
      .setDesc('设置表格行的高度(像素),建议范围: 28-48')
      .addText(text => text
        .setPlaceholder('36')
        .setValue(String(this.plugin.settings.tableRowHeight))
        .onChange(async (value) => {
          const num = parseInt(value);
          if (!isNaN(num) && num >= 24 && num <= 60) {
            this.plugin.settings.tableRowHeight = num;
            await this.plugin.saveSettings();
          }
        })
      );

    // 图表设置
    containerEl.createEl('h3', { text: t(lang, 'settings.chartView') });

    new Setting(containerEl)
      .setName(t(lang, 'settings.defaultChartType'))
      .setDesc(t(lang, 'settings.defaultChartTypeDesc'))
      .addDropdown(dropdown => dropdown
        .addOption('bar', t(lang, 'chart.bar'))
        .addOption('line', t(lang, 'chart.line'))
        .addOption('pie', t(lang, 'chart.pie'))
        .addOption('doughnut', t(lang, 'chart.doughnut'))
        .setValue(this.plugin.settings.defaultChartType)
        .onChange(async (value) => {
          this.plugin.settings.defaultChartType = value;
          await this.plugin.saveSettings();
        })
      );

    // 日历设置
    containerEl.createEl('h3', { text: t(lang, 'settings.calendarView') });

    new Setting(containerEl)
      .setName(t(lang, 'settings.firstDayOfWeek'))
      .setDesc(t(lang, 'settings.firstDayOfWeekDesc'))
      .addDropdown(dropdown => dropdown
        .addOption('0', t(lang, 'weekdays.sunday'))
        .addOption('1', t(lang, 'weekdays.monday'))
        .addOption('6', t(lang, 'weekdays.saturday'))
        .setValue(String(this.plugin.settings.firstDayOfWeek))
        .onChange(async (value) => {
          this.plugin.settings.firstDayOfWeek = parseInt(value);
          await this.plugin.saveSettings();
        })
      );

    // 性能设置
    containerEl.createEl('h3', { text: t(lang, 'settings.performance') });

    new Setting(containerEl)
      .setName(t(lang, 'settings.maxRows'))
      .setDesc(t(lang, 'settings.maxRowsDesc'))
      .addText(text => text
        .setPlaceholder('1000')
        .setValue(String(this.plugin.settings.maxRows))
        .onChange(async (value) => {
          const num = parseInt(value);
          if (!isNaN(num) && num > 0) {
            this.plugin.settings.maxRows = num;
            await this.plugin.saveSettings();
          }
        })
      );
  }
}
