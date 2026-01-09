# Obsidian TableView Plugin - 开发指南

## 项目状态

✅ **已完成的基础功能:**

1. **项目结构** - 完整的项目目录和配置
2. **类型定义** - 完善的 TypeScript 类型系统
3. **Markdown 解析** - 表格解析和类型推断
4. **数据服务** - 数据读取、保存、排序和筛选
5. **React 组件** - 视图容器和基础表格视图
6. **构建系统** - esbuild 构建配置
7. **样式系统** - 基础 CSS 样式

## 如何使用

### 1. 安装插件

将以下文件复制到你的 Obsidian 插件目录:
```
.obsidian/plugins/obsidian-tableview/
├── main.js
├── manifest.json
└── styles/
    └── main.css
```

### 2. 在 Obsidian 中启用插件

1. 打开 Obsidian 设置
2. 进入 "社区插件" 部分
3. 刷新插件列表
4. 启用 "TableView Enhanced"

### 3. 使用 TableView 代码块

在任何 markdown 文件中使用:

\`\`\`tableview
view: table
source: path/to/your/file.md
\`\`\`

### 4. 支持的配置选项

- `view`: 视图类型 (`table`, `chart`, `calendar`, `kanban`)
- `source`: 数据源文件路径(相对于 vault 根目录)

## 开发指南

### 启动开发模式

```bash
npm run dev
```

这将启动 esbuild 的监听模式,自动编译修改的文件。

### 构建生产版本

```bash
npm run build
```

### 项目架构

```
src/
├── main.ts                    # 插件入口
├── types/                     # 类型定义
├── parser/                    # Markdown 解析器
├── services/                  # 数据服务
├── views/                     # React 视图组件
├── components/                # React 通用组件
├── settings/                  # 插件设置
└── utils/                     # 工具函数
```

### 核心流程

1. **数据解析**: `MarkdownTableParser` 解析表格
2. **类型推断**: `ColumnTypeInference` 推断列类型
3. **数据处理**: `DataService` 处理排序、筛选
4. **视图渲染**: React 组件渲染不同视图

## 下一步开发计划

### 短期目标 (1-2周)

1. **增强表格视图**
   - [ ] 使用 TanStack Table 实现高级表格功能
   - [ ] 实现列排序
   - [ ] 实现数据筛选
   - [ ] 实现单元格编辑

2. **完善用户体验**
   - [ ] 添加工具栏功能(添加行、删除行)
   - [ ] 实现数据导出(CSV, JSON)
   - [ ] 优化加载和错误提示

### 中期目标 (3-4周)

3. **图表视图**
   - [ ] 集成 ECharts
   - [ ] 实现柱状图
   - [ ] 实现折线图
   - [ ] 实现饼图
   - [ ] 图表配置面板

4. **日历视图**
   - [ ] 集成 FullCalendar
   - [ ] 日期字段映射
   - [ ] 事件显示和编辑

### 长期目标 (5-8周)

5. **看板视图**
   - [ ] 看板布局实现
   - [ ] 拖拽功能
   - [ ] 分组和排序

6. **性能优化**
   - [ ] 虚拟滚动
   - [ ] 大数据集优化
   - [ ] 缓存机制

7. **高级功能**
   - [ ] 数据聚合统计
   - [ ] 自定义列类型
   - [ ] 公式支持
   - [ ] 多表关联

## 技术栈

- **Obsidian API**: 插件核心
- **React 18**: UI 框架
- **TypeScript**: 类型安全
- **esbuild**: 快速构建
- **TanStack Table**: 表格组件(待集成)
- **ECharts**: 图表库(待集成)
- **FullCalendar**: 日历组件(待集成)

## 贡献指南

欢迎贡献代码!请确保:

1. 遵循现有的代码风格
2. 添加必要的类型定义
3. 更新相关文档
4. 测试你的更改

## 常见问题

### Q: 为什么表格没有显示?

A: 检查以下几点:
1. 确保 source 路径正确
2. 确保文件中包含标准的 Markdown 表格
3. 检查控制台是否有错误信息

### Q: 如何自定义样式?

A: 修改 `styles/main.css` 文件,插件使用 Obsidian 的 CSS 变量以适配主题。

### Q: 支持哪些数据类型?

A: 目前支持:
- 文本 (TEXT)
- 数字 (NUMBER)
- 日期 (DATE)
- 布尔值 (CHECKBOX)
- 标签 (TAG)
- 链接 (LINK)
- 单选 (SELECT)
- 多选 (MULTI_SELECT)

## 许可证

MIT License - 详见 LICENSE 文件
