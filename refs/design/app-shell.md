---
ID: "DESIGN-003"
Feature: "主页框架：顶部 Header + 左侧菜单 + 内容区（需求 B3）"
Status: "Approved"
Author: "UI 设计（Agent 起草，PO: Kimi Yang 已确认）"
Source Record: "docs/TrainingSystemDemo要求.md §1.3 B3 / §6.4；DESIGN-001（配色方案 A 已选定）"
Policy Version: "1.0"
---

# DESIGN-003 · 应用框架

> 原型：`refs/design/app-shell.html`（可交互：折叠 / 展开、主题切换、内容区四态切换、菜单选中态）
> 配色：DESIGN-001 方案 A · 石墨蓝。**本文不重复令牌值**，只引用 `refs/design/src/theme.css`。
> 001 阶段按本设计展示静态示例；全局搜索、通知、业务菜单与业务按钮仅展示并明确标注暂不可用。原型中的演示交互不代表业务已实现。

## 0. 范围

| 项 | 内容 |
|---|---|
| 覆盖需求 | `docs/TrainingSystemDemo要求.md` §1.3 **B3 主页框架**（侧边菜单 + 顶栏 + 内容区 + 面包屑）、§6.4（三态齐全） |
| 关联 | B2 路由守卫（未登录拦截 + 回跳）、B4 错误页（404 与 ErrorBoundary 挂在内容区，见 §8 OQ-D9） |
| 不含 | 各业务页面（工作台 / 课程中心 / 在线学习 / 在线考试 / 个人中心）内部设计；讲师端、管理员端 |
| 版式决策 | 左侧菜单 **288px 常驻，可折叠到 80px**（2026-11-26 用户确认，按参考稿 `w-72`/`w-20` 调整） |

### 示例内容口径（课程分类维度）

公司是软件公司，内部培训按三条主线组织。后续所有页面（课程中心、搜索、推荐、笔记、考试出题）**统一沿用这三个分类**，避免各页面各写一套口径：

| 分类 | 覆盖范围 | 原型示例课程 |
|---|---|---|
| **信息安全** | 合规与法规、数据分级与出境、等保、个人信息保护、供应链与代码安全 | 信息安全意识与数据合规 |
| **软件开发** | 架构与设计、代码质量、测试、DevOps、性能与稳定性 | 微服务架构设计与 API 契约 |
| **AI 开发能力** | 提示词工程、AI 辅助编码、AI 代码评审与合规、模型接入与评测 | AI 辅助编码实践：从提示词到可维护代码 |

原型中的课程名、章节名、公告标题均为**占位示例**，落地时由 API 返回真实数据；此处先固化分类维度与命名口径。

| 分类 | 图标（lucide） | 令牌色 |
|---|---|---|
| 信息安全 | `shield-check` | `--chart-1`（蓝） |
| 软件开发 | `git-branch` | `--chart-2`（青） |
| AI 开发能力 | `cpu` | `--chart-3`（紫） |

## 1. 结构

```text
┌──────────────┬────────────────────────────────────────────────────────────┐
│              │ Header 64px  bg-card  border-b                              │
│  品牌区      │ ┌────────┬─────┬──────────────┬──────────────────────────┐ │
│  288px       │ │品牌区  │折叠 │ 面包屑        │ 搜索框（Ctrl K）         │ │
│  与侧栏同宽  │ │288px   │按钮 │ 首页/工作台   │   原型演示 状态胶囊 🔔☀ 张伟│ │
│  同步折叠    │ └────────┴─────┴──────────────┴──────────────────────────┘ │
├──────────────┤                                                              │
│ 学习业务      │ 内容区  独立滚动 overflow-y-auto  bg-background              │
│ ▣ 工作台(选中)│  p-6 / lg:p-8 / xl:p-10   区块间距 space-y-8               │
│ ▤ 课程中心    │                                                              │
│ ▥ 在线学习    │  欢迎横幅卡 rounded-2xl：问候 + 「3 门 / 1 场」+ 2 个按钮    │
│ ▦ 在线考试    │                                                              │
│              │  统计位 3 列  gap-5   卡片 rounded-xl border bg-card        │
│              │  ┌──────────────┬──────────────┬──────────────┐             │
│ 个人沉淀      │  │ 本周学习时长  │ 本周完成课程  │ 待考认证      │             │
│ ▧ 学习笔记    │  └──────────────┴──────────────┴──────────────┘             │
│              │                                                              │
│ ▤ 个人中心    │  12 栏栅格 lg:grid-cols-12  gap-8                           │
│              │  ┌────────────────────────┬───────────────┐                 │
│ ───────────  │  │ 左 8 栏 待学课程与进度   │ 右 4 栏        │                 │
│ ⏻ 退出登录    │  │ 标题 + 「3 门进行中」   │ 培训公告与动态 │                 │
│              │  │ 3 张课程卡 rounded-xl   │ 深色「考核提醒」│                 │
└──────────────┴──└────────────────────────┴───────────────┴─────────────────┘
   288px             折叠后 80px（只留图标 + 悬浮提示）
```

**布局要点**：侧栏与 Header 固定不动，**只有内容区滚动**（`min-h-0 flex-1 overflow-y-auto`），符合 B3「内容区独立滚动，侧栏固定」。Header 左端的**品牌区与侧栏同宽（288px）并同步折叠**，保证品牌标识始终与导航骨架对齐。

**窄屏布局**：视口宽度低于 768px 时，侧栏改为覆盖内容的 288px 抽屉，主内容占满视口宽度；Header 使用菜单按钮打开抽屉，点击遮罩或选择导航项后关闭。桌面侧栏折叠偏好不改变窄屏抽屉行为。

## 2. 尺寸规格

### Header（高 64px）

| 元素 | 规格 | Tailwind |
|---|---|---|
| 容器 | 高 64，底 `--card`，下边框，右侧内边距 24 | `flex h-16 items-center justify-between border-b border-border bg-card pr-6` |
| 品牌区 | **宽 288（与侧栏同宽）**，左内边距 24，右侧 1px 描边；渐变圆角方标 32 + 标题 16/600 + 「企业版」角标；折叠时收成 80 且只留方标 | `flex h-full w-72 shrink-0 items-center gap-2.5 border-r border-border px-6 transition-[width] duration-300` |
| 折叠按钮 | 32×32，圆角 8，图标 16，位于品牌区右侧 | `grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-accent` |
| 面包屑 | 14px；上级 muted，当前页 500 前置色，分隔符 `/` muted 60% | `text-sm` |
| 全局搜索 | 居中，`flex-1 max-w-2xl`，高 40，圆角 8，底 `--muted`，聚焦转 `--card` + 2px ring；右侧 `Ctrl K` 角标 | `mx-6 min-w-0 max-w-2xl flex-1` + `w-full rounded-lg border border-input bg-muted py-2 pl-9 pr-20 text-sm` |
| 原型状态胶囊 | 仅评审用，≥xl 显示；4 态按钮（正常/加载中/空状态/错误），选中态白底 + 主色字 | `hidden items-center gap-0.5 rounded-lg border border-border bg-muted p-0.5 xl:flex` |
| 通知铃铛 | 36×36，红点 8px（`--destructive`）+ 2px `--card` 描边环 | `relative grid size-9 place-items-center rounded-lg` |
| 主题切换 | 36×36，sun/moon 图标切换 | `grid size-9 place-items-center rounded-lg` |
| 分隔线 | 高 24 竖线 | `mx-1 h-6 w-px bg-border` |
| 用户区 | 32 圆形头像（品牌渐变底 + 白字 + 首字）、姓名 14/500 + 岗位 12 muted、下拉箭头 14 | `flex items-center gap-3 rounded-lg py-1 pl-1 pr-1.5 hover:bg-accent` |

### 左侧菜单

| 元素 | 规格 | Tailwind |
|---|---|---|
| 展开宽度 | 288px | `w-72` |
| 折叠宽度 | 80px | `w-20` |
| 菜单项 | 高 44（`py-2.5` + 16px 字），圆角 8，左右内边距 12，图标 16 + 间距 12，文字 16/500 | `flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium` |
| 分组标题 | 12px / 600 / 白 55%（深底上不用 muted 灰），左内边距 12 | `px-3 text-xs font-semibold text-sidebar-foreground/55` |
| 分组间距 | 两组之间 24px | `space-y-6` |
| 选中态 | 底 `--sidebar-primary` 10%、字 `--sidebar-primary`、1px `--sidebar-primary` 25% 内描边（`ring-1 ring-inset`）、左侧 4px `--sidebar-primary` 竖条 | `bg-sidebar-primary/10 text-sidebar-primary ring-1 ring-inset ring-sidebar-primary/25` + `absolute bottom-1.5 left-0 top-1.5 w-1 rounded-r-full bg-sidebar-primary` |
| 悬停态 | 底 `--sidebar-accent`（白 10%），字 `--sidebar-accent-foreground` | `hover:bg-sidebar-accent hover:text-sidebar-accent-foreground` |
| 折叠态 | 图标居中（`justify-center px-0`），隐藏文字与分组标题，悬浮显示提示 | `w-20` + `justify-center` |
| 底部区 | 上 1px 分隔线；仅「退出登录」一项，**16px 与菜单同级**，字 `--sidebar-destructive`（淡红），hover 底 10% + 字更亮 | `border-t border-sidebar-border p-4` + `text-sidebar-destructive hover:bg-sidebar-destructive/10 hover:text-sidebar-destructive-hover` |

> **为什么选中态用 `ring` 而不是 `border`**：非选中项要「无边框」，选中项要「有蓝边」。若给全部项加 `border`，则 `border-transparent` 与 `border-sidebar-primary/25` 谁生效取决于 Tailwind 生成顺序，不可控。改用 `ring-1 ring-inset`（内描边，不占布局尺寸）后，只有选中项带 ring，颜色不会冲突。

#### 侧栏配色（深蓝渐变底 + 白字）

侧栏**固定为深蓝**，与内容区明暗模式无关；底色改为**自上而下的纵深渐变**，与登录页品牌区同一套「深蓝渐变」思路（侧栏窄，用纵向而非 135° 斜向）：

| 模式 | 令牌 | 值 | 说明 |
|---|---|---|---|
| 浅色 | `--sidebar-surface` → `var(--sidebar)` | `oklch(0.29 0.062 261)`（深藏蓝） | **与内容区「考核提醒」卡同色**（该卡用 `bg-sidebar`），侧栏 / 品牌区 / 提醒卡三处同色 |
| 深色 | 同上，自动跟随 scheme | `oklch(0.135 0.042 261)` | 深色模式同样与考核提醒卡一致 |

侧栏与 Header 品牌区**统一使用纯色底**，不叠渐变、网格或光晕（v0.9 曾按参考稿 `dashboard2` 叠了三层背景，v0.12 按用户要求全部去掉）。

> **为什么直接引用 `--sidebar` 而不再单开一套值**：需求是「侧栏 / 顶部与考核提醒卡同色」，而考核提醒卡用的就是 `bg-sidebar`。让侧栏也用同一个令牌，浅色 / 深色两套值自动一致，不会出现「改了卡片忘了改侧栏」的漂移。

侧栏内部仅保留功能性描边：

| 元素 | 规格 | Tailwind / 令牌 |
|---|---|---|
| 分隔线（竖向 + 品牌区横线 + 底部区横线） | 比底色亮一档的蓝灰，用 `color-mix(in oklab, var(--sidebar) 88%, white)` 随底色自适应；**不用白 8%**——白描边在深底上刺眼 | `border-sidebar-divider`（`--sidebar-divider`） |
| 退出登录 | 侧栏专属淡红 `oklch(0.72 0.16 20)`，hover 提亮 | `text-sidebar-destructive` / `hover:text-sidebar-destructive-hover` |

装饰层已全部移除，侧栏恢复为单层纯色；`relative z-10` 包裹层也一并去掉（不再有绝对定位装饰层需要压盖）。

> **背景演变**：v0.8 深蓝渐变 → v0.9 按参考稿 `dashboard2` 叠三层（近黑蓝 175° 渐变 + 24px 网格点阵 + 3 个环境光晕球）→ **v0.12 全部去掉，只保留纯色底**。参考稿的亮色块与渐变属于其登录页 showcase 的装饰语言，与本系统的「克制」配色纪律冲突。

其余侧栏令牌：文字 `--sidebar-foreground`（近白）、分组标题白 55%、选中/悬停底白 8~10%、选中竖条与 Logo 底用 `--sidebar-primary`（blue-500，深底上更跳）、分隔线白 8~10%。

**退出登录的红色**：深蓝底上 `--destructive`（`oklch(0.577 0.245 27.325)`）过暗、看不清，因此侧栏单独用一组淡红令牌 `--sidebar-destructive`（`oklch(0.72 0.16 20)`，接近参考稿 rose-400）/ `--sidebar-destructive-hover`（`oklch(0.83 0.12 20)`）。内容区的 `--destructive` 不受影响。

**为什么两种模式都保持深色侧栏**：侧栏是导航骨架，深蓝让它与内容区形成稳定的「左深右浅」结构，切换主题时只换内容区明暗，导航不会跟着闪烁；同时浅色模式下的深侧栏提供最强的主次对比。

### 内容区

| 元素 | 规格 | Tailwind |
|---|---|---|
| 容器 | 独立滚动，内边距 24 / 32 / 40（p-6 / lg:p-8 / xl:p-10），区块间距 32 | `min-h-0 flex-1 overflow-y-auto bg-background` + `space-y-8 p-6 lg:p-8 xl:p-10` |
| 欢迎横幅 | 圆角 16（`rounded-2xl`），1px 描边，底 `--card`，内边距 24；标题 24/600 + 👋，副行 14 muted（「3 门」主色 / 「1 场」琥珀）；右侧两个按钮（描边 + 主色） | `flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 md:flex-row md:items-center` |
| 统计位 | 3 列（<sm 单列），间距 20，卡片内边距 20 | `grid gap-5 sm:grid-cols-2 lg:grid-cols-3` |
| 统计卡片 | 圆角 12（`rounded-xl`），1px 描边，底 `--card`，hover 上浮 2px + 阴影 | `rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md` |
| 统计数值 | 24/600，`tabular-nums` | `text-2xl font-semibold tabular-nums` |
| 统计进度条 | 高 6，全圆角；槽 `--muted`，填充按语义取 `--chart-1/3/4` | `h-1.5 w-full overflow-hidden rounded-full bg-muted` |
| 主体栅格 | 12 栏（≥lg），间距 32；左 8 栏课程，右 4 栏公告与提醒 | `grid items-start gap-8 lg:grid-cols-12` |
| 课程卡 | 圆角 12，1px 描边，内边距 20；48×48 圆角图标块（分类色 10% 底 + 20% 描边）+ 分类标签 + 16/600 标题 + 12 次要信息 + 进度条（宽 256）+ 主色「继续学习」按钮 | `rounded-xl border border-border bg-card p-5` |
| 课程标签 | 12/600，圆角 4，1px 描边，分类色 10% 底；`shrink-0 whitespace-nowrap` 防长标题挤压换行 | `shrink-0 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-semibold` |
| 公告卡 | 圆角 12，1px 描边，内边距 20；标题 14/600 + 铃铛图标；条目 12 文字 + 日期部门行 | `rounded-xl border border-border bg-card p-5 shadow-xs` |
| 考核提醒卡 | 深色（复用 `--sidebar` 深蓝），圆角 12，内边距 20；标题 16/600，题型 12/75% 白；底部 1px 白 10% 分隔 + 「进入考场」按钮 | `relative overflow-hidden rounded-xl bg-sidebar p-5 text-sidebar-foreground shadow-md` |
| 进度条 | 高 8（课程卡内）/ 6（统计卡内），全圆角；槽 `--muted` | `h-2 flex-1 overflow-hidden rounded-full bg-muted` |

### 字号阶梯（全站统一）

| 用途 | 字号 | Tailwind |
|---|---|---|
| 页面标题（欢迎横幅）、统计数值 | 24px / 600 | `text-2xl` |
| 区块标题（待学课程与进度、考核提醒标题） | 16px / 600 | `text-base` |
| 卡片标题、菜单项、正文、输入框、按钮 | 16px | `text-base` |
| 面包屑、统计标签、列表次要信息、辅助说明 | 14px | `text-sm` |
| 分组标题、徽标、角标 | 12px | `text-xs` |

> 只使用 Tailwind 原生档位，不引入 `text-[15px]` 之类的任意值；如需再放大一档，整体从 `text-base` 提到 `text-lg` 即可，不用逐处改。

### 中文字体

- 默认字体：**微软雅黑 UI**（`@theme { --font-sans }` 首位）。非 Windows 自动回落 PingFang SC（macOS）/ Noto Sans CJK（Linux）；**本机已装字体，不内嵌 Web Font**。
- 微软雅黑只有 Regular / Bold 两个真实字重：500 `font-medium` 实际是 Regular，600 `font-semibold` 实际是 Bold（真实字重，非合成）。
- 中文禁止 `italic`（伪斜体变形难看），只用 400 / 500 / 600 三档字重。
- 完整规则（字重、斜体、行高、字距、标点、可访问性）见 `refs/design/typography.md`（DESIGN-004）。

## 3. 菜单结构与图标

图标统一 `lucide-react`，16px，`stroke-width=2`，颜色继承文字色。

| 分组 | 菜单项 | 图标 | 路由 | 权限 |
|---|---|---|---|---|
| 学习业务 | 工作台 | `layout-dashboard` | `/dashboard` | 学员 |
| 学习业务 | 课程中心 | `book-open` | `/courses` | 学员 |
| 学习业务 | 在线学习 | `graduation-cap` | `/learn` | 学员 |
| 学习业务 | 在线考试 | `file-check` | `/exams` | 学员 |
| 个人沉淀 | 学习笔记 | `notebook-pen` | `/notes` | 学员 |
| 个人沉淀 | 个人中心 | `user-round` | `/profile` | 学员 |
| 底部 | 退出登录 | `log-out` | 触发登出 → `/login` | 学员 |

- 菜单**按所选场景渲染**：当前需求只做学员视角，因此不出现讲师/管理员入口；后续加角色时按分组插入，不改结构。
- 分组命名沿用参考稿口径：**学习业务**（工作台 / 课程中心 / 在线学习 / 在线考试）与**个人沉淀**（学习笔记 / 个人中心）。
- 「退出登录」放在底部独立区（上 1px 分隔线），与功能菜单视觉分离，避免误点；字号与菜单项同级（16px），颜色用侧栏淡红 `--sidebar-destructive`。
- 参考稿菜单项右侧的「概览」徽标、绿色在线圆点、`(1)` 待办角标**按用户要求移除**，避免在无真实数据时给出误导性状态。
- 参考稿中的「能力图谱」「专业证书」两个菜单项**超出需求文档范围，按 PO 裁决于 2026-11-26 删除**（见 OQ-D17）。
- 「帮助中心 & 常见问题」参考稿有、需求文档无对应入口，**按用户要求于 2026-11-26 移除**；底部区因此只剩「退出登录」一项，分隔线随之上移至其上方。

## 4. 状态与交互

| 交互 | 规则 |
|---|---|
| 折叠 / 展开 | 点击 Header 折叠按钮；宽度 288 ⇄ 80，**Header 品牌区同步折叠**，图标在 `panel-left-close` / `panel-left-open` 间切换 |
| 折叠态提示 | 悬浮菜单项显示名称浮层（`position: fixed` 跟随定位，**不占布局宽度**，避免侧栏出现横向滚动条） |
| 折叠态持久化 | 写入 `localStorage`（键 `ts-demo-sidebar-collapsed`），刷新后恢复 |
| 窄屏导航（视口 < 768px） | Header 菜单按钮打开 288px 侧栏抽屉；抽屉覆盖主内容并显示遮罩，点遮罩或导航后关闭；主内容保持全宽 |
| 菜单选中 | 已实现页面随路由同步选中态；001 中未实现的业务菜单仅作暂不可用展示，不模拟导航成功 |
| 面包屑 | 随路由同步更新（当前页 500 前置色，`/` 分隔） |
| 内容区滚动 | 只有内容区滚动；侧栏与 Header 固定 |
| 主题 | light / dark 两态可切换，`localStorage` 持久化；首次访问按 `prefers-color-scheme` 解析（TECH_STACK §1 主题要求）。**切换主题时侧栏保持深色**，只有内容区随之明暗切换（深色模式下侧栏比内容区更深一档） |

### 内容区三态（§6.4）

原型 Header 右侧提供「原型演示」状态胶囊，用于评审时验证框架对四种数据状态的承载：

| 状态 | 表现 |
|---|---|
| 正常 | 业务内容 |
| 加载中 | 骨架屏（`animate-pulse` 占位块，形状贴近真实布局，避免跳动） |
| 空状态 | 圆形图标底 + 主文案 + 说明 + 引导操作按钮（如「去课程中心」） |
| 错误 | 危险色图标 + 主文案 + 说明 + 「重新加载」按钮 |

## 5. 组件映射（shadcn/ui · Base UI）

| 设计元素 | shadcn 组件 / 实现 |
|---|---|
| 侧栏容器 | `Sidebar`（Base UI 版，可折叠 `collapsible="icon"` 模式），或自绘 `aside` + Tailwind（原型即此实现） |
| 侧栏菜单项 | `SidebarMenu` / `SidebarMenuButton` / `SidebarMenuItem`；选中态 `isActive` |
| 分组 | `SidebarGroup` + `SidebarGroupLabel` |
| 折叠按钮 | `SidebarTrigger` |
| 折叠提示 | `SidebarTooltip`（Base UI 版提供） |
| 面包屑 | `Breadcrumb` |
| 下拉菜单 | `DropdownMenu` |
| 头像 | `Avatar` |
| 进度条 | `Progress` |
| 骨架屏 | `Skeleton` |
| 空状态 | 自绘（`Empty` 组件 shadcn 较新，建议自绘统一风格） |
| 图标 | `lucide-react` |

> 原型用原生 `aside` + Tailwind 实现，是为了让尺寸规则可被逐条核对；实现阶段建议改用 shadcn `Sidebar`，折叠与提示由组件保证。

## 6. React 落地要点

```text
app/
├── layouts/
│   └── app-layout.tsx        // SidebarProvider + Header + <Outlet/>
├── components/
│   ├── layout/app-header.tsx // 折叠按钮 / 面包屑 / 搜索 / 通知 / 主题 / 用户
│   ├── layout/app-sidebar.tsx
│   └── layout/breadcrumb.tsx
├── providers/
│   └── theme-provider.tsx    // <html class="dark">，localStorage，system 解析
└── routes/                   // React Router 7，basename=/app
```

- 路由：React Router 7 `createBrowserRouter`，`basename="/app"`；`/login` 走独立布局，其余路由挂在 `app-layout` 下。
- 折叠状态存 `localStorage`；主题状态存 `localStorage`（`light`/`dark`/`system`）。
- 001 工作台仅展示静态示例；后续实现完整工作台时，统计位与课程数据来自 API，不得写死（§1.3 场景一实现要点）。

## 7. 验收对照

| 需求条目 | 本设计如何满足 | 验证方式 |
|---|---|---|
| B3 侧边菜单 + 顶栏 + 内容区 + 面包屑 | §1 结构图、§2 尺寸规格 | 手动：四区齐全 |
| B3 菜单随所选场景渲染 | §3 菜单表（当前仅学员角色） | 手动：菜单项与角色一致 |
| B3 当前项高亮 | §2 选中态（底色 + 竖条） | 手动：点击不同项，高亮唯一 |
| B3 路由切换后面包屑同步 | §4 交互表 | 手动：切换菜单，面包屑跟随 |
| B3 内容区独立滚动，侧栏固定 | §1 布局要点 | 手动：内容滚动时侧栏与 Header 不动 |
| §6.4 三态齐全 | §4 内容区三态 | 手动：原型顶部状态切换器 |
| §6.4 错误提示 + 重试 | §4 错误态 | 手动：切到「错误」态 |
| §6.4 无数据显示空状态 + 引导操作 | §4 空状态 | 手动：切到「空状态」 |
| TECH_STACK §1 主题 light/dark/system | §4 主题行 | 手动：切换后刷新仍保持 |

## 8. 未决项

| ID | 问题 | 状态 |
|---|---|---|
| OQ-D9 | 404 页面与全局 ErrorBoundary 的落地位置（B4）是否放内容区内 | Resolved —— 主题一致的简洁页面优先放内容区，框架无法渲染时全局兜底（2026-11-26） |
| OQ-D10 | 顶部全局搜索的实现范围（原型为占位输入框，是否要接课程/公告搜索） | Resolved —— 001 仅展示并标注暂不可用（2026-11-26） |
| OQ-D11 | 通知铃铛是否需要真实未读数与下拉列表 | Resolved —— 001 仅展示并标注暂不可用（2026-11-26） |
| OQ-D12 | 侧栏是否需要在登录后按角色动态过滤 | Resolved —— 本期按学员角色展示菜单，保留角色过滤基础能力（2026-11-26） |
| OQ-D16 | 参考稿统计位有 **4 个**（多一个「架构师成长积分」），需求 §1.3 场景一只列了 3 个（学习时长 / 完成课程 / 待考试） | **Resolved —— 保留需求文档的 3 个统计位，不加积分位，2026-11-26 PO 确认** |
| OQ-D17 | 参考稿有「能力图谱」「专业证书」两个菜单项，需求文档未列这两个页面 | **Resolved —— 按需求文档删除，不进菜单，2026-11-26 PO 确认** |

## 9. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v0.1 | 2026-11-26 | 初稿：框架结构、Header/侧栏/内容区尺寸规格、菜单与图标表、折叠与三态交互、组件映射 |
| v0.2 | 2026-11-26 | 按反馈调整：侧栏改为**深色底 + 白字**（Dark 模式下更深一档）；全站字号上调一档（新增 §2 字号阶梯表）；分组标题改白 55% |
| v0.3 | 2026-11-26 | 按反馈调整：侧栏由近黑改为**深藏蓝** `oklch(0.29 0.062 261)`（Dark `oklch(0.135 0.042 261)`）；新增中文优先字体栈说明（DESIGN-004） |
| v0.4 | 2026-11-26 | 默认字体改为**微软雅黑 UI**（字体栈首位），补充微软雅黑字重映射说明 |
| v0.5 | 2026-11-26 | 示例内容改为软件公司口径：课程分**信息安全 / 软件开发 / AI 开发能力**三条主线（新增 §0 分类维度表）；待学课程增至 3 门、公告改写为合规与 AI 规范口径；对比页预览同步 |
| v0.6 | 2026-11-26 | 按参考稿重做布局：Header 48→**64px** 并新增**品牌区**（288px，与侧栏同宽同步折叠）；新增居中全局搜索（Ctrl K）与 Header 右侧「原型演示」状态胶囊；侧栏 240/64→**288/80**（`w-72`/`w-20`）；菜单分组改 **学习业务 / 个人沉淀**；选中态改为「底色 + 内描边 + 4px 竖条」；内容区改为**欢迎横幅 + 3 统计卡 + 12 栏栅格（课程 8 栏 / 公告与考核提醒 4 栏）**；内边距 p-6 / lg:p-8 / xl:p-10；新增 OQ-D16（第 4 个统计位）、OQ-D17（两个新增菜单项） |
| v0.7 | 2026-11-26 | PO 裁决：**按需求文档裁剪**——删除参考稿超出范围的「能力图谱」「专业证书」两个菜单项；统计位保持需求要求的 3 个（不加「成长积分」位）。OQ-D16 / OQ-D17 关闭 |
| v0.8 | 2026-11-26 | 侧栏底部与配色调整：移除「帮助中心 & 常见问题」（需求无对应入口），底部区只留「退出登录」且**字号与菜单同级（16px）**、改用侧栏淡红 `--sidebar-destructive`（深蓝底上 `--destructive` 过暗）；侧栏底色由纯色改为**纵向深蓝渐变**（新增 `--sidebar-gradient` / `--sidebar-gradient-dark` 与 `.bg-sidebar-gradient` 工具类，思路与登录页品牌区一致） |
| v0.9 | 2026-11-26 | 侧栏背景改用参考稿 `dashboard2` 的做法：**近黑蓝 175° 三段渐变**（`#090d16 → #0c1222 → #10162f`，换算为 oklch）+ **24px 网格点阵**（`--sidebar-grid-pattern` / `--sidebar-grid-size` / `.bg-sidebar-grid`）+ **3 个环境光晕球**（`bg-primary/25`、`bg-brand-glow-indigo`、`bg-brand-glow-cyan` + `blur-3xl`）；Header 品牌区同步同款底色并把文字改为 `text-sidebar-foreground`；侧栏内容加 `relative z-10` 包裹层避免被装饰层覆盖 |
| v0.10 | 2026-11-26 | 分隔线换色：品牌区与侧栏的竖向描边由白 8%（`--sidebar-border`）改为**比底色亮一档的深蓝灰** `--sidebar-divider`（`oklch(0.2795 0.0368 260)`，参考稿 slate-800），白描边在近黑底上刺眼 |
| v0.11 | 2026-11-26 | Header 横向下边框改**分段绘制**：Header 本身不再画 `border-b`，而是品牌区段用 `border-b border-sidebar-divider`（深蓝灰），白色区段（折叠按钮 / 面包屑 / 搜索 / 右区）各画 `border-b border-border`（浅灰）。原先整条浅灰线横穿深色品牌区会显白。Header 改 `items-stretch`，各段容器 `h-full` + `items-center` 内部居中；搜索区外边距 `mx-6` 改为容器内 `px-6`，右区 `pr-6` 移入容器，保证横线连续不断口 |
| v0.12 | 2026-11-26 | 侧栏与 Header 品牌区改为**纯色底**：移除 175° 渐变、24px 网格点阵、3 个环境光晕球，以及为压盖装饰层而加的 `relative z-10` 包裹层与 `overflow-hidden`。渐变令牌 `--sidebar-gradient` / `--sidebar-gradient-dark` / `--sidebar-grid-pattern` / `--sidebar-grid-size` 与 `.bg-sidebar-gradient` / `.bg-sidebar-grid` 工具类删除，改为纯色令牌 `--sidebar-surface`（`oklch(0.1854 0.0342 267.4)`）/ `--sidebar-surface-dark`（`oklch(0.14 0.03 267.4)`）+ `.bg-sidebar-surface` |
| v0.13 | 2026-11-26 | 侧栏 / 顶部品牌区底色改为与**内容区「考核提醒」卡同色**：`--sidebar-surface` 直接引用 `var(--sidebar)`（浅色 `oklch(0.29 0.062 261)`、深色 `oklch(0.135 0.042 261)`），三处同源不再各写一套值；`--sidebar-surface-dark` 与 `.dark .bg-sidebar-surface` 删除（由 scheme 自动切换）；分隔线 `--sidebar-divider` 改用 `color-mix(in oklab, var(--sidebar) 88%, white)` 随底色自适应（底色变亮后，原写死的深蓝灰会变成比底色更暗） |
| v0.14 | 2026-11-27 | 用户确认视口宽度低于 768px 使用覆盖式 288px 导航抽屉；主内容保持全宽，抽屉通过 Header 菜单按钮打开并可由遮罩或导航项关闭 |
| v0.15 | 2026-12-01 | **原型层联动**（不涉及视觉与规格变更）：侧栏「课程中心」由 `href="#"` 改为真实链接 `./course-center.html`，与课程中心原型双向连通；菜单点击拦截逻辑改为对真实 href 放行（`href !== "#"` 时不 `preventDefault`、不改选中态），其余未实现菜单（在线学习 / 在线考试 / 学习笔记 / 个人中心 / 退出登录）仍按原逻辑只切换选中态 |
| v0.16 | 2026-12-01 | **分类色调整（随课程中心改版同步）**：`--chart-3` 由「深青」改为**偏紫**（浅色 `oklch(0.546 0.21 296)` / 深色 `oklch(0.72 0.15 296)`）——原青绿与 `--chart-2`（软件开发，青）色相过近，两个分类难以区分。分类维度、图标与令牌**槽位**不变，仅 AI 开发能力的色相改为紫；本页课程卡的分类色块 / 分类标签自动跟随新值；本页**统计卡与课程卡的进度填充**也用 `chart-3` 作第三序列色，会一并变为紫色（系列色语义，仍与 `--chart-1/4` 可区分） |
