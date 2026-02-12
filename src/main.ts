import { Plugin, MarkdownPostProcessorContext } from 'obsidian';
import { createRoot, Root } from 'react-dom/client';
import React from 'react';
import TableViewContainer from './views/TableViewContainer';
import { SettingTab } from './settings/SettingTab';
import { DEFAULT_SETTINGS, TableViewSettings } from './settings/defaultSettings';

/**
 * TableView 插件主类
 */
export default class TableViewPlugin extends Plugin {
  settings: TableViewSettings;
  private roots: Map<HTMLElement, Root> = new Map();

  /**
   * 插件加载
   */
  async onload() {
    console.log('Loading TableView Plugin');

    // 加载 Material Symbols 字体
    this.loadMaterialSymbols();

    // 加载设置
    await this.loadSettings();

    // 注册代码块处理器
    this.registerMarkdownCodeBlockProcessor(
      'tableview',
      this.processTableViewBlock.bind(this)
    );

    // 添加设置选项卡
    this.addSettingTab(new SettingTab(this.app, this));

    // 注册命令
    this.registerCommands();
  }

  /**
   * 加载 Material Symbols 字体（本地）
   */
  private loadMaterialSymbols() {
    const styleId = 'tableview-material-symbols';
    if (!document.getElementById(styleId)) {
      const fontPath = (this.app.vault.adapter as any).getResourcePath(
        `${this.manifest.dir}/assets/MaterialSymbolsOutlined.woff2`
      );
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `@font-face {
  font-family: 'Material Symbols Outlined';
  font-style: normal;
  font-weight: 100 700;
  font-display: block;
  src: url('${fontPath}') format('woff2');
}`;
      document.head.appendChild(style);
    }
  }

  /**
   * 插件卸载
   */
  onunload() {
    console.log('Unloading TableView Plugin');

    // 清理所有 React 根节点
    this.roots.forEach(root => root.unmount());
    this.roots.clear();
  }

  /**
   * 处理 tableview 代码块
   */
  private async processTableViewBlock(
    source: string,
    el: HTMLElement,
    ctx: MarkdownPostProcessorContext
  ) {
    try {
      // 解析配置
      const config = this.parseBlockConfig(source);

      // 创建容器
      const container = el.createDiv({ cls: 'tableview-container' });

      // 渲染 React 组件
      const root = createRoot(container);
      this.roots.set(container, root);

      root.render(
        React.createElement(TableViewContainer, {
          config,
          plugin: this,
          sourcePath: ctx.sourcePath
        })
      );

      // 注册清理函数
      const component = {
        load: () => {},
        unload: () => {
          const root = this.roots.get(container);
          if (root) {
            root.unmount();
            this.roots.delete(container);
          }
        }
      };
      ctx.addChild(component as any);
    } catch (error) {
      console.error('Error processing tableview block:', error);
      el.createDiv({
        cls: 'tableview-error',
        text: `Error: ${error.message}`
      });
    }
  }

  /**
   * 解析代码块配置
   */
  private parseBlockConfig(source: string): any {
    const config: any = {
      view: 'table',
      source: null,
      tableContent: null
    };

    // 分离配置行和表格内容
    const lines = source.split('\n');
    const tableLines: string[] = [];
    let inTable = false;

    for (const line of lines) {
      const trimmed = line.trim();

      // 检查是否是表格行
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        inTable = true;
        tableLines.push(trimmed);
        continue;
      }

      // 如果已经在表格中，但遇到非表格行，表格结束
      if (inTable && !trimmed.startsWith('|')) {
        inTable = false;
      }

      // 跳过空行和注释
      if (!trimmed || trimmed.startsWith('#')) continue;

      // 解析配置行
      const colonIndex = trimmed.indexOf(':');
      if (colonIndex === -1) continue;

      const key = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim();

      config[key] = this.parseValue(value);
    }

    // 保存表格内容
    if (tableLines.length > 0) {
      config.tableContent = tableLines.join('\n');
    }

    return config;
  }

  /**
   * 解析配置值
   */
  private parseValue(value: string): any {
    // 移除引号
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      return value.slice(1, -1);
    }

    // 解析布尔值
    if (value === 'true') return true;
    if (value === 'false') return false;

    // 解析数字
    if (!isNaN(Number(value))) return Number(value);

    // 解析数组
    if (value.startsWith('[') && value.endsWith(']')) {
      return value
        .slice(1, -1)
        .split(',')
        .map(v => this.parseValue(v.trim()));
    }

    return value;
  }

  /**
   * 注册命令
   */
  private registerCommands() {
    // 插入 tableview 代码块
    this.addCommand({
      id: 'insert-tableview-block',
      name: 'Insert TableView block',
      editorCallback: (editor) => {
        const template = `\`\`\`tableview
view: table
source: table
\`\`\``;
        editor.replaceSelection(template);
      }
    });
  }

  /**
   * 加载设置
   */
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  /**
   * 保存设置
   */
  async saveSettings() {
    await this.saveData(this.settings);
  }
}
