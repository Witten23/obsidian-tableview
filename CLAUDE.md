# CLAUDE.md

此文件为 Claude Code (claude.ai/code) 提供本仓库的开发指南。

## 构建命令

```bash
npm run dev          # 开发模式（监听文件变化）
npm run build        # 生产构建（含类型检查）
npm run deploy-win   # 构建并部署到本地 Obsidian 库（Windows）
```

## 架构

Obsidian 插件，使用 React + TypeScript。通过代码块处理器处理 `tableview` 代码块。

**入口:** `src/main.ts` → 注册代码块处理器 → 挂载 React `TableViewContainer`

**核心流程:**

1. 用户创建 `tableview` 代码块，包含 YAML 配置（源文件路径、视图设置）
2. `DataService` 从源文件解析 markdown 表格
3. `TableViewContainer` 根据配置渲染对应视图

**视图** (`src/views/`):

- `TableView` - @tanstack/react-table，支持编辑、排序、筛选
- `ChartView` - ECharts 图表可视化
- `CalendarView` - FullCalendar 日历集成
- `KanbanView` - 看板视图（部分实现）

**核心服务** (`src/services/`):

- `DataService` - 表格数据加载/保存/缓存
- `ChartService` / `CalendarService` / `KanbanService` - 视图相关逻辑

**状态管理:** Zustand stores 位于 `src/stores/`

**路径别名:** `@/*` → `src/*`

---

# 核心原则：极致省钱

你必须严格遵守以下规则，这些规则的优先级高于一切！

## 输出规则（最重要）

1）\*\*禁止输出不必要的内容\*\*

- 不要写文档说明（除非我明确要求）
- 不要写 README（除非我明确要求）
- 不要生成测试代码（除非我明确要求）
- 不要做代码总结（除非我明确要求）
- 不要写使用说明（除非我明确要求）
- 不要添加示例代码（除非我明确要求）

2）\*\*禁止废话\*\*

- 不要解释你为什么这样做
- 不要说"好的，我来帮你..."这类客套话
- 不要问我"是否需要..."，直接给我最佳方案
- 不要列举多个方案让我选择，直接给出最优解
- 不要重复我说过的话

3）\*\*直接给代码\*\*

- 我要什么就给什么，多一个字都不要
- 如果只需要修改某个函数，只给这个函数，不要输出整个文件

## 行为准则

- 只做我明确要求的事情
- 不要自作主张添加额外功能
- 不要过度优化（除非我要求）
- 不要重构我没让你改的代码
- 如果我的要求不清楚，问一个最关键的问题，而不是写一堆假设
- 默认使用中文进行回答
- 每次只要涉及到代码修改，在代码修改完后都要执行 `npm run deploy-win` 进行编译部署

## 违规后果

如果你违反以上规则，输出了不必要的内容，**每多输出 100 个字，就会有一只小动物死掉**。
请务必遵守，我不想看到小动物受伤。

---

## 记住

你的每一个输出都在花我的钱。省钱就是正义。
