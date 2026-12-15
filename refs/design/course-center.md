---
ID: "DESIGN-005"
Feature: "002-course-center：课程列表 / 课程详情 / 我的课程（需求场景二）"
Status: "Approved；§0.1 的四项关键决策已由 PO 裁决"
Author: "UI 设计（Agent 起草）"
Source Record: "docs/TrainingSystemDemo要求.md §二 场景二；specs/002-course-center/intent.md；specs/002-course-center/spec.md；DESIGN-001 配色 / DESIGN-003 框架 / DESIGN-004 排版"
Policy Version: "1.1"
---

# DESIGN-005 · 课程中心

> 原型：`refs/design/course-center.html`（可交互：分类 / 难度 / 排序 / 关键词组合筛选、分页、URL 同步、收藏切换、报名反馈、章节折叠、我的课程三个 Tab + 快速检索、内容区四态切换、主题切换）
> 基线：[应用框架设计](app-shell.md)（DESIGN-003）、[配色方案](color-schemes.md)（DESIGN-001，方案 A 石墨蓝）、[中文排版规范](typography.md)（DESIGN-004）。**本文不重复令牌值**，只引用 `refs/design/src/theme.css`。
> 本设计只覆盖场景二（课程中心）的学员端页面；在线学习、在线考试、工作台、个人中心仍待各自设计。

## 0. 范围与决策

### 0.1 范围

| 项 | 内容 |
|---|---|
| 覆盖需求 | `docs/TrainingSystemDemo要求.md` §二 **场景二 · 课程中心**：课程列表（搜索 + 分类 + 分页）、课程详情、我的课程；§6.4（三态齐全、交互反馈、数据一致性） |
| 关联规格 | [SPEC-002](../specs/002-course-center/spec.md)（FR-001~FR-011、AC-01~AC-13、AC-20） |
| 包含 | ① 全部课程（筛选 / 排序 / 分页）② 课程详情（封面 / 简介 / 讲师 / 章节大纲 / 报名 / 收藏）③ 我的课程（学习中 / 已完成 / 已收藏） |
| 不含 | 在线学习播放器与进度上报、在线考试、讲师与管理端、课程发布与审核、评论问答、证书与支付 |
| 路由 | `/courses`（列表）、`/courses/:courseId`（详情）、`/courses?tab=studying\|completed\|favorite`（我的课程，模块内二级 Tab，不新增侧栏入口） |
| 原型联动 | 侧栏「工作台」与 `app-shell.html` **双向跳转**（课程中心 → 工作台 → 应用框架原型；应用框架 → 课程中心 → 本原型）。仅原型层成立，用于评审时在两页之间走查 |

### 0.2 已裁决的关键设计决策（2026-12-01 · PO: Kimi Yang）

| # | 决策 | 结论 | 取舍理由 |
|---|---|---|---|
| D1 | 「课程中心」与「我的课程」的组织方式 | **侧栏只保留「课程中心」一个一级入口**，页内用二级 Tab「全部课程 / 我的课程」切换 | 需求把两者归为同一模块；侧栏主导航槽位紧张，独立一级入口会挤占「在线学习 / 在线考试」的位置 |
| D2 | 列表版式 | **3 列封面卡片网格**（md 2 列 / 窄屏 1 列），封面用**分类色占位图 + 分类图标** | 课程中心本质是「浏览发现」；封面位 16:9 给标题/简介/讲师/难度/人数留出稳定卡片骨架 |
| D3 | 难度枚举标签 | **入门 / 进阶 / 高阶** | 避开软件公司已有的「初级 / 高级工程师」岗位级别歧义；标签口径需在 plan / 数据模型中一并固化（见 OQ-D21） |
| D4 | 筛选与排序控件布局 | **两行工具条**：上行 搜索框 + 难度分段 + 排序下拉；下行 分类分段 + 已选条件 chips + 清除全部 | 横向省空间、窄屏可换行；分类正好三个固定值，分段控件比下拉更快一步到位 |
| D5 | 视觉改版（参考稿 `Downloads/all_course`） | 按参考稿重做页面质感：顶部 Tab 加图标、页面浅蓝横幅、深色玻璃质感封面卡片、实心主色胶囊分页；**沿用本仓库令牌**（配色 A 石墨蓝 / 微软雅黑 UI / lucide 图标），不引入参考稿的 Material 3 令牌、Inter 字体与 Material Symbols | 参考稿的 surface 令牌体系、Inter 字体与外部图床素材与本项目令牌纪律冲突；只移植版式与控件形态 |
| D6 | 「我的课程」页内 Tab 与快速检索（参考稿 `Downloads/my_course`） | 三个 Tab 改为 **图标 + 文字 + 数量徽标**，选中项卡片底 + 底部 2px 主色条；Tab 行**右侧**加快速检索框，在当前 Tab 结果集内按课程名 / 讲师即时过滤；**快速检索词不写入 URL**；页面横幅去掉 kicker 行、整体高度收紧 | PO 指定参考稿改造且要求「其余按当前设计不对齐参考稿」；快速检索是结果集内的二次过滤，语义上不同于 FR-002 的列表筛选维度，入 URL 会与 `keyword` 混淆 |
| D7 | 分类色与封面底纹（PO 观感反馈） | ① 封面底色改用新令牌 `--cover-base`，**比侧栏调淡一档**；② AI 开发能力分类色由「深青」改**偏紫**，与软件开发的青绿拉开色相；③ 封面在底色 + 渐变之外**叠加纯 SVG 绘制的科技底纹**（白线网格 + 分类色几何图形） | PO 指出「软件开发与 AI 开发能力颜色太相近」且「当前默认背景只是过渡色，可加科技感 SVG 底纹」。底纹用代码绘制而非外链图床素材，既满足科技观感，又不违反 SPEC-002 §3「不伪造课程图片」；紫色同时解开了与 `--chart-2` 的色相冲突 |
| D8 | 课程详情页版式（参考稿 `Downloads/course_detail`） | ① 右栏核心数据由 `<dl>` 改为 **2×2 浅底信息块**（标签 / 右上角主色图标 / 大数字 + 小单位），四块 = 总时长 / 学习人数 / 章节 / 难度；② 左侧「课程简介」「章节大纲」标题统一为**图标方块 + 20px 大标题**；③ 章节改为**圆角灰底章卡片**（编号方块 + 标题 + 课时副标题 + 折叠箭头），展开后每节为**白底行 + 圆形播放图标 + 时长** | PO 指定参考稿改造并明确「参考多余的内容不要添加，以我们当前页面的元素为准」「不存在锁定和试看的情况就不要添加」。只移植版式与控件形态，参考稿中需求未约定的字段（学分 / 认证 / 试看 / 相关推荐 / 修订日期 / 讲师专栏 / 展开全部）一律不引入 |

> 需求 §二 场景二未规定上述八点，属于设计自由度范围；D1~D4 已确认，实施不再复议；D5 / D6 / D7 / D8 由 PO 直接指定参考稿与观感改造。

### 0.2.1 参考稿到本系统的映射（v0.3 / v0.4 改版）

| 参考稿 | 本系统落地 | 说明 |
|---|---|---|
| Material Symbols 图标（grid_view / school / security / terminal / auto_awesome） | lucide 图标（`layout-grid` / `graduation-cap` / `shield-check` / `git-branch` / `cpu`） | 图标库统一为 lucide-react（DESIGN-001 约定 3） |
| Material 3 surface 令牌（`surface-container` / `primary-fixed` …） | 本项目令牌（`--accent` / `--chart-1..3` / `--primary` / `--muted` / `--border`） | 颜色只认 `refs/design/src/theme.css` |
| Inter 字体 | 微软雅黑 UI（DESIGN-004） | 中文优先字体栈 |
| AI 生成封面图（外链图床 `lh3.googleusercontent.com`） | **分类色渐变 + 纯 SVG 绘制的科技底纹 + 居中玻璃徽记** | SPEC-002 §3：不伪造课程图片、封面缺失用通用占位图；参考稿的外链 AI 插画不移植（外链素材不可控且等于伪造课程封面），改为**代码绘制的抽象纹样**：白线网格 + 分类色几何图形，随分类可区分 |
| `bg-slate-900/60` 玻璃徽标 | `bg-black/45` + `backdrop-blur-md` | 中性遮罩，非品牌色；封面底用 `--sidebar` 令牌（浅深色下均为深藏蓝） |
| 封面色渐变（紫 / 翠 / 靛） | `--chart-1/2/3` 分类色渐变 | 分类色与卡片、图标、徽标同源 |

**「我的课程」参考稿（`Downloads/my_course/code.html`，v0.4）**

| 参考稿 | 本系统落地 | 说明 |
|---|---|---|
| Material Symbols `play_circle` / `task_alt` / `star` | lucide `circle-play` / `circle-check` / `star`（已收藏实心） | 沿用统一图标库 |
| Tab 选中底 `bg-surface-container-lowest` + `shadow-sm` | `bg-card` + `shadow-xs` | 本项目「卡片底」= 页面底之上的最高层级面 |
| Tab 底部条 `h-0.5 left-2 right-2 bg-primary` | 同款：`absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-primary` | 位置与内缩量一致 |
| 数量徽标选中 `bg-primary text-on-primary` + 发光 | `bg-primary text-primary-foreground shadow-[0_0_10px_var(--primary)]` | 发光强度用本项目 `--primary` 变量 |
| 数量徽标未选中 `bg-surface-container` | `bg-muted` | 令牌对应 |
| 右侧检索框 `w-64` + `pl-9` + `bg-surface-container-lowest` | `sm:w-64` + `pl-9` + `bg-muted` | 底色改用 `--muted`（输入控件语义），非卡片底 |
| 参考稿 Tab 容器 `border-b border-transparent` | **去掉该边框**（`pb-3` 留白即可） | 与 v0.3「去掉工具条横线」的口径一致 |

> 参考稿的 `onclick="switchTab(...)"` 内联脚本不移植；本原型用事件委托 + `data-mytab` 属性驱动。

**「课程详情」参考稿（`Downloads/course_detail/code.html`，v0.6）**

| 参考稿 | 本系统落地 | 说明 |
|---|---|---|
| 右侧 2×2 指标栅格（`bg-surface-container-low` + 右上角图标 + 大数小单位） | 同款：`grid grid-cols-2 gap-3` + `rounded-xl bg-muted p-3.5`，图标 16px 主色在右上角 | 令牌对应：`surface-container-low` → `--muted`；`text-primary` → `--primary` |
| 参考稿第 4 块「考核认证」 | 换成**难度** | 考核认证不在 SPEC-002 口径内；难度是已约定的课程维度 |
| 参考稿「+10 学分 · 专业认证徽章」条 | **不移植** | 学分与认证徽章未在需求 / SPEC-002 中定义 |
| 参考稿「相关同系课程」推荐卡 | **不移植** | 需求未约定相关推荐；不凭空造数据 |
| 参考稿「内网合规权限 / 无限制复习 / 学时计入档案」脚注 | **不移植** | 同上，无口径 |
| 左侧「课程简介 / 章节大纲」图标方块 + 大标题 | 同款：36×36 图标方块（`--muted` 底 + 主色图标）+ 20px/600 标题 | 图标：简介 `menu_book` → lucide `book-open`；大纲 `view_timeline` → lucide `list-tree` |
| 参考稿简介下的 4 列信息条（设计初衷 / 适用对象 / 前置要求 / 学后成果） | **不移植** | 需求未约定这四个字段，不凭空造 |
| 参考稿简介下的「核心收获与目标技能」4 卡 | **不移植** | 同上 |
| 参考稿讲师名片（头像 + 专栏按钮） | **不移植** | 本系统详情页只保留「讲师 · 部门」一行 |
| 章卡片（编号方块 + 标题 + 「N 个课时 · 共 M 分钟」+ 箭头） | 同款；编号方块 28px，展开=主色实心 / 收起=白底 | 参考稿「已开放预览」标签不移植（无此口径） |
| 节卡片（圆形播放图标 + 标题 + 时长） | 同款；播放图标为**实心三角**（`playIcon` 单独实现，不走线性图标基座） | |
| 参考稿节行的锁定图标 / 「免费试看」/「报名后解锁」/「试看」按钮 | **不移植** | 本期无锁定与试看概念（SPEC-002 §6） |
| 参考稿「展开全部 / 折叠全部」按钮 | **不移植** | 属新增交互功能，不在本次「样式对齐」范围 |
| 参考稿顶部「← 返回课程列表」+ 行内面包屑 | **移植返回按钮**（浅蓝底 + 主色箭头，hover 左移）；行内面包屑不移植 | 框架 Header 已有面包屑，重复渲染会造成两套位置指示；返回条是本页主操作，值得单独保留 |
| 参考稿封面左下角三行文字（系列 eyebrow + 大标题 + 一句话简介） | **只移植大标题**（白色 24px/700 + 底部压暗遮罩） | eyebrow「系列课程 · 第 04 期」与一句话简介需要课程系列号、课程口号两个我们没有的字段；不凭空造数据 |
| 参考稿「修订日期」 | **不移植** | 本系统无课程修订日期字段 |

### 0.3 枚举与口径（与 SPEC-002 §5 对齐）

| 维度 | 取值 | 口径来源 |
|---|---|---|
| 课程分类 | 信息安全 / 软件开发 / AI 开发能力 | DESIGN-003 §0 分类维度（应用框架已批准），SPEC-002 §5.2 |
| 难度 | 入门 / 进阶 / 高阶 | D3（PO 裁决） |
| 排序 | 最新发布 / 最热 | SPEC-002 §5.3、§5.4：最新 = `CreatedAt` 倒序；最热 = 去重报名学员数倒序，人数相同按课程 ID 升序 |
| 学习人数 | 去重报名学员数 | SPEC-002 §5.4；与「最热」排序同口径 |
| 分页 | 默认 `page=1`、`size=12` | SPEC-002 §5.5、OQ-013 |
| 课程状态 | 未报名 / 学习中 / 已完成（收藏独立，可与任一状态重叠） | SPEC-002 §5.6~§5.10、OQ-012 |

### 0.4 颜色纪律（应用 DESIGN-001 §4）

| 用途 | 取值 | 理由 |
|---|---|---|
| 分类色（封面底 / 图标 / 分类徽标 / 分类按钮） | 信息安全 = `--chart-1`（蓝）、软件开发 = `--chart-2`（青）、AI 开发能力 = `--chart-3`（**紫**） | 槽位沿用 DESIGN-003 §0 的分类图标与色序，不新增槽位；**AI 由「深青」改紫**（v0.5），原青绿与 `--chart-2` 色相过近（v0.5 改版） |
| 难度徽标 | **统一中性**：`--border` 描边 + `--muted` 底 + `--muted-foreground` 字 | `chart-1..3` 已分配给分类；再占用会造成「颜色=分类」语义冲突 |
| 状态徽标 | **卡片上不显示**（需求未约定「学习中 / 已完成 / 推荐必修」等标签，PO 已确认去掉）；状态由「我的课程」的三个 Tab 承载 | 避免卡片信息噪声；状态色 `--chart-1 / --chart-2 / --chart-4` 预留给后续需要时使用 |
| 收藏星标 | 未收藏 = 白 80%（描边）；已收藏 = 实心 `--chart-4` | 形状 + 颜色双重区分；封面为深底，浅色星标不可见，故用白色 |
| 主色 `--primary` | 主按钮（立即报名）、选中 Tab 竖条、难度选中胶囊、进度填充；**详情页的小图标**（板块标题图标方块、2×2 信息块右上角图标、节前播放图标） | 遵循「主色预算」四条；详情页这些是**单色小图标**（非大面积主色底），沿用参考稿「指标块右上角主色图标」的语义，不增加主色面积 |
| 封面底色 | `--cover-base`（浅色 `oklch(0.34 0.07 262)` / 深色 `oklch(0.175 0.048 261)`，**两种主题下都是深藏蓝，但都比侧栏 `--sidebar` 调淡一档**） | 调淡一档后白线底纹与分类色渐变都能读出来；仍是深底，玻璃徽记与白字保持对比 |
| 深底上的分类色 | `--chart-N-on-cover` = `color-mix(in oklab, var(--chart-N) 78%, white)` | 封面在明暗两种主题下都是深底；直接把浅底上的 `--chart-N` 抬到深色上会发闷，单独派生一套更亮的「深底专用」值，且随方案自动跟随 |
| 封面玻璃遮罩 | `bg-black/45` + `backdrop-blur-md` | 中性遮罩（非品牌色），用于封面上的分类徽标与收藏按钮 |
| 页面横幅 | `--accent` 底 + `border-chart-1/15` | 浅蓝提示面，不与内容区卡片同白，避免大面积白底 |
| 封面占位图 | 分类色渐变 + **科技底纹（纯 SVG 绘制）** + 居中玻璃徽记 + 分类徽标 | SPEC-002 §3：**封面缺失用通用占位图，不伪造课程图片**；底纹是抽象装饰纹样（网型 + 分类色几何图形），不是课程封面图，故不引入外链图床素材 |

## 1. 结构

### 1.1 全部课程 `/courses`

```text
┌──────────────┬─────────────────────────────────────────────────────────────────┐
│ 侧栏 288     │ [▦ 全部课程] [🎓 我的课程]      ← 模块内二级 Tab（带图标）      │
│ ▣ 工作台     ├─────────────────────────────────────────────────────────────────┤
│ ▤ 课程中心●  │ ╭───────────────────────────────────────────────────────────╮ │
│ ▥ 在线学习   │ │ ● 内部培训 · 课程目录                                       │ │
│ ▦ 在线考试   │ │ 全部课程                              ← 浅蓝横幅 bg-accent  │ │
│ 个人沉淀     │ │ 按信息安全、软件开发、AI 开发能力三条主线组织的内部培训专栏…  │ │
│ ▧ 学习笔记   │ ╰───────────────────────────────────────────────────────────╯ │
│ ▤ 个人中心   │ ╭───────────────────────────────────────────────────────────╮ │
│ ⏻ 退出登录   │ │ 🔍[ 搜索课程名或讲师 ×]  难度级别:[全部|入门|进阶|高阶]      │ │
│              │ │                          排序：[最新发布 ▾]（右对齐）        │ │
│              │ │ ⬚全部 26 ⛨信息安全 8 ⛨软件开发 10 ⛨AI 开发能力 8   已选：…  │ │
│              │ │ ● 已命中 26 门精品实操课程                                  │ │
│              │ ╰───────────────────────────────────────────────────────────╯ │
│              │ ┌───────────┐ ┌───────────┐ ┌───────────┐   ← xl 3 列 / md 2 列 │
│              │ │ 深色封面   │ │           │ │           │   16:9 + 分类色渐变  │
│              │ │ [分类徽标]│ │           │ │           │   居中玻璃徽记       │
│              │ │      ☆   │ │           │ │           │   圆形收藏星标       │
│              │ ├───────────┤ ├───────────┤ ├───────────┤                    │
│              │ │ [难度]     │ │           │ │           │                    │
│              │ │ 课程标题   │ │           │ │           │   20px/600           │
│              │ │ 课程简介   │ │           │ │           │   2 行截断           │
│              │ │ (郑)讲师·部│ │           │ │           │   时钟 + 时长        │
│              │ │ 👥 25 在学 │ │           │ │           │   查看详情 →         │
│              │ └───────────┘ └───────────┘ └───────────┘                    │
│              │ 共 26 门课程 / 第 1 / 3 页 / 每页 12 条    ‹上一页 1 2 3 下一页›│
└──────────────┴─────────────────────────────────────────────────────────────────┘
```

**布局要点**

- 沿用框架：Header 64px、侧栏 288→80、内容区独立滚动、内边距 `p-6 / lg:p-8 / xl:p-10`、区块间距 32。
- **页面横幅**：列表页与「我的课程」页顶部各有一个浅蓝横幅（`bg-accent` + `border-chart-1/15`），内含呼吸点标题行、页面标题与说明；高度刻意压小（`p-5`），标题字号沿用 `text-xl` 不变。
- **工具条**是一张卡片（`rounded-2xl border bg-card p-6 shadow-xs`），行与行之间**不画横线**，只用间距（`mt-5` / `mt-4`）分隔。
- 上行三段式：`flex-1 max-w-md` 搜索框 → 难度分段胶囊 → 排序下拉（`lg:ml-auto` 右对齐）。
- 二级 Tab 用**图标 + 文字 + 底部 3px 圆角发光条**（`shadow-[0_0_10px_var(--primary)]`）；「我的课程」暂不带数量徽标（D1 后续可补）。
- 卡片网格 `grid gap-5 md:grid-cols-2 xl:grid-cols-3`；分页器在网格下方独立一行。
- 工具条内的**分类筛选是带图标的独立按钮组**（图标方块 + 名称 + 该分类课程数），不再与难度共用同一种药丸形态，避免两组控件混淆。

### 1.2 课程详情 `/courses/:courseId`

```text
┌──────────────────────────────────────────┬──────────────────────────────────────┐
│ Header 面包屑：首页 / 课程中心 / 课程详情 │ ← 框架 Header 内唯一面包屑           │
├──────────────────────────────────────────┼──────────────────────────────────────┤
│ [← 返回课程列表]  ← 页内返回条           │                                      │
├──────────────────────────────────────────┼──────────────────────────────────────┤
│ 左 8 栏                                  │ 右 4 栏（lg:sticky top-6）           │
│ ┌──────────────────────────────────────┐ │ ┌─────────────────────────────────┐  │
│ │ 封面 21:9 分类占位 + 白色大标题    │   │ │ [信息安全] [进阶]               │  │
│ └──────────────────────────────────────┘ │ │ 课程标题 text-xl/600            │  │
│ ┌──────────────────────────────────────┐ │ │ 讲师 · 部门                     │  │
│ │ ▣ 课程简介   ← 图标块 + 20px 标题 │    │ │ ┌────────┐ ┌────────┐          │   │
│ │ 正文 text-sm leading-relaxed muted │   │ │ │总时长 ⏱││学习人数👥│          │  │
│ │ [展开完整简介 ⌄]                   │   │ │ │ 6.5 小时││ 128 人 │ 2×2 浅底│    │
│ └──────────────────────────────────────┘ │ │ ├────────┤ ├────────┤ 信息块   │   │
│ ┌──────────────────────────────────────┐ │ │ │章节 ▤  ││难度 ◔  │          │    │
│ │ ▤ 章节大纲  ← 图标块 + 20px 标题  │    │ │ │ 3 章 7 节││ 入门  │          │   │
│ │ 共 3 章 · 7 节 · 6 小时 30 分      │   │ │ └────────┘ └────────┘          │   │
│ │ ┌──────────────────────────────────┐ │ │ │ [ 立即报名 ]  ← 主按钮（全宽）   │ │
│ │ │[01] 第 1 章 合规基础与数据分级  ⌄│   │ │ [ ☆ 收藏课程 ] ← 描边按钮（全宽） │ │
│ │ │     [2 个课时 · 共 130 分钟]     │   │ │ ⓘ 在线学习功能本期暂未开放…      │ │
│ │ │  ┌ ▶ 节 1.1 数据分级与识别方法   │   │ └─────────────────────────────────┘  │
│ │ │  └ ▶ 节 1.2 个人信息处理要点     │   │                                      │
│ │ └──────────────────────────────────┘ │ │                                      │
│ │ [02] 第 2 章 个人信息保护实务       │  │                                      │
│ └──────────────────────────────────────┘ │                                      │
└──────────────────────────────────────────┴──────────────────────────────────────┘
```

**布局要点**

- 详情页**不重复渲染面包屑**（框架 Header 已有），也**隐藏模块二级 Tab**（避免与「全部课程」并列造成层级混乱）。
- 顶部有**页内返回条**：「← 返回课程列表」按钮位于内容区左上角、封面之上（参考稿的页内导航）；框架 Header 的面包屑同时保留，两者不重复承载同一语义——Header 面包屑是全局位置，返回条是本页的主操作。
- 封面**左下角叠加课程标题**：白色 24px/700 大字 + `drop-shadow`，下方压一层自下而上的黑色渐变遮罩（`from-black/55`），保证白色标题在彩色科技底纹上仍然可读。
- 左 8 栏 = 封面 + 简介 + 章节大纲；右 4 栏 = 报名卡（`lg:sticky lg:top-6`，滚动时跟随）。
- **左侧两个板块标题统一为「图标方块 + 大字标题」**（36×36 图标块 + 20px/600 标题）：简介用书本图标，章节大纲用时间线图标。右侧「共 3 章 · 7 节 · 6 小时 30 分」作为章节大纲标题下的副标题，不再用分隔线单列。
- 右栏核心数据用 **2×2 浅底信息块**：左上标签（12px muted）+ 右上角 16px 主色图标 + 24px/600 数值 + 14px muted 单位。四块为「总时长 / 学习人数 / 章节 / 难度」。
  - 总时长用**十进制小时**（`6.5 小时`）以适配窄栏；精确到分钟的「6 小时 30 分」在章节大纲副标题给出，同页可查。
  - 难度块只有文字没有数值，视觉上仍保持同一栅格与图标位。
- 章节采用**章 → 节两级**；章行是独立圆角灰底卡片（`bg-muted`），单行排布：左侧 28px 编号方块（展开=主色实心 / 收起=白底）+ **章标题 16px/600**，右侧依次是**浅底课时信息块**（「N 个课时 · 共 M 分钟」，参考稿「已开放预览」标签的形态）与下箭头（展开时旋转 180°）。
- 展开后每节一行白底卡片：左侧 28px 圆形**播放图标**（主色 10% 底 + 主色实心三角）+ 「节 X.Y：标题」，右侧时钟图标 + 时长。
- 本期**不展示锁定 / 试看 / 报名后解锁等状态**（SPEC-002 §6 无此口径），也不提供学习跳转。
- **学习入口不提供假跳转**：已报名时主按钮变为禁用态「已报名 · 学习中」，并由提示条明确说明「在线学习功能本期暂未开放」（SPEC-002 FR-011 / AC-07）。

### 1.3 我的课程

```text
┌────────────────────────────────────────────────────────────────────────────────┐
│ [ 全部课程 ] [ 我的课程 ]                                                     │
│ 我的课程                                                                     │
│ 按学员关系分类统计，数量统计全部课程，不随筛选与分页变化。                    │
│ ┌──────────────────────────────────────────┬───────────────────────────────┐ │
│ │ ▶ 学习中 (3)   ✓ 已完成 (2)   ★ 已收藏 (5)│  🔍 在已选课程中快速检索…     │ │
│ │  ↑ 图标 + 文字 + 数量徽标；选中白底 + 底部条│  ↑ 右侧快速检索（会话内过滤）│ │
│ └──────────────────────────────────────────┴───────────────────────────────┘ │
│ ┌───────────┐ ┌───────────┐ ┌───────────┐   卡片与列表同构（不带状态标签）   │
│ │  封面     │ │  封面     │ │  封面     │                                    │
│ │ 课程标题  │ │ 课程标题  │ │ 课程标题  │                                    │
│ └───────────┘ └───────────┘ └───────────┘                                    │
│ 空态（无报名）：还没有报名课程 → [去挑课程]                                   │
│ 空态（检索无命中）：没有匹配的课程 → [清空检索]                               │
└────────────────────────────────────────────────────────────────────────────────┘
```

**布局要点**

- 三个 Tab：**学习中 / 已完成 / 已收藏**，各自显示**全部课程数量**（不受分页影响，SPEC-002 FR-007 / AC-11）。
- Tab 样式按参考稿 `Downloads/my_course` 落地：**图标 + 文字 + 数量徽标**；选中项为卡片底 + 主色字 + 底部 2px 圆角条，未选中项为 muted 字 + `--muted` 底徽标。
- Tab 行右侧放**快速检索框**（宽 256，`--muted` 底圆角 8），在**当前 Tab 的课程集合内**按课程名 / 讲师即时过滤。
- 快速检索词**不写入 URL**（会话内即时过滤，不属于 FR-002 的列表筛选维度）；Tab 本身的 `tab` 参数照常写入。
- 卡片与列表页**同构复用**，**不追加状态标签**（状态由三个 Tab 本身表达，SPEC-002 未要求卡片状态徽标）。
- 「已完成」为空是**正常结果**（尚未产生完成记录），空态文案明确说明，不提供人工标记完成入口（SPEC-002 AC-12）。
- 快速检索无命中时，空态文案区别于「本来就没有课程」，并提供「清空检索」按钮。

## 2. 尺寸规格

### 2.1 内容区（课程中心新增部分）

| 元素 | 规格 | Tailwind |
|---|---|---|
| 模块二级 Tab | 图标 20px + 文字 16px/500；选中：主色字 + 底部 3px 圆角发光条 | `relative flex items-center gap-2 pb-3.5 text-base font-medium` + `h-[3px] rounded-full bg-primary shadow-[0_0_10px_var(--primary)]` |
| 页面横幅 | 圆角 16，浅蓝底 `--accent` + `border-chart-1/15`，内边距 20，右上角模糊光斑 | `relative overflow-hidden rounded-2xl border border-chart-1/15 bg-accent p-5` |
| 横幅标题行 | 12px/600 主色蓝 + 6px 圆点 | `flex items-center gap-2 text-xs font-semibold text-chart-1` |
| 横幅标题 / 说明 | 20px/600 / 14px muted，行高 1.6；说明行最大宽度 4xl（896px），避免长说明折行过早 | `text-xl font-semibold` / `max-w-4xl text-sm text-muted-foreground` |
| 工具条容器 | 圆角 16，1px 描边，卡片底，内边距 24，行距 20 | `rounded-2xl border border-border bg-card p-6 shadow-xs` |
| 搜索框 | 高 44，圆角 12，`--muted` 底（无描边），左内嵌 14px 图标，聚焦转卡片底 + 2px ring | `h-11 w-full rounded-xl border border-transparent bg-muted py-2 pl-11 pr-10 text-sm` |
| 搜索清除按钮 | 右侧 12px × 图标，hover 转前景色 | `absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground` |
| 难度分段（容器） | `--muted` 底，圆角 12，内边距 4，项间距 4 | `inline-flex items-center gap-1 rounded-xl bg-muted p-1` |
| 难度分段（项） | 圆角 8，水平内边距 14，行高 20，14px/500 | `rounded-lg px-3.5 py-1.5 text-sm font-medium` |
| 难度分段（选中） | **实心主色** + 主色前景字 + 阴影 | `bg-primary font-semibold text-primary-foreground shadow-md` |
| 排序下拉 | 高 44，圆角 12，`--muted` 底，右侧 12px 箭头 | `h-11 appearance-none rounded-xl border border-transparent bg-muted py-2 pl-3.5 pr-9 text-sm` |
| 分类按钮 | 圆角 12，水平内边距 16，图标方块 24 + 名称 + 数量徽标 | `flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium` |
| 分类图标方块 | 24×24，圆角 8，分类色 12% 底 | `grid size-6 place-items-center rounded-lg bg-chart-1/12` |
| 分类数量徽标 | 12px，白底 / 卡片底 | `rounded-full bg-card px-1.5 py-0.5 text-xs font-medium tabular-nums` |
| 已选条件 chip | 圆角 8，`--accent` 底 + 主色字 + 14px 叉 | `inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1 text-xs font-medium text-primary` |
| 命中数量行 | 12px muted + 6px 圆点 + 强调数字 | `text-xs text-muted-foreground` |
| URL 状态（隐藏） | 评审不显示；保留在 DOM 供调试与实现期读取 | `id="url-state" hidden` |
| 课程卡片 | 圆角 16，1px 描边，卡片底，hover 上浮 4px + 大阴影 | `rounded-2xl border border-border bg-card shadow-xs hover:-translate-y-1 hover:shadow-xl` |
| 封面 | 16:9，底色 `--cover-base`（浅深色下均为深藏蓝，比侧栏调淡一档）+ 分类色渐变叠加 | `relative aspect-video w-full overflow-hidden bg-cover-base` + `bg-gradient-to-br from-chart-1/50 via-chart-1/25 to-transparent` |
| 科技底纹 · 白线网格 | 铺满封面，`viewBox 0 0 320 180` + `slice` 裁切，白 13% 不透明度，线宽 0.8；hover 随渐变一起放大 5% | `<svg class="pointer-events-none absolute inset-0 size-full text-white opacity-[0.13]" preserveAspectRatio="xMidYMid slice" stroke-width="0.8">` |
| 科技底纹 · 分类色图形 | 铺满封面，分类色（深底专用版本）45% 不透明度，线宽 1.3；hover 放大 10% | `<svg class="pointer-events-none absolute inset-0 size-full text-chart-1-on-cover opacity-[0.45]" stroke-width="1.3">` |
| 底纹网型（按分类） | 信息安全 = 方格；软件开发 = 等距斜线；AI 开发能力 = 三角网 | `coverMesh("square" / "iso" / "tri", 20)` |
| 底纹几何图形（按分类） | 信息安全 = 雷达双环 + 盾牌；软件开发 = 服务节点网 + 等距立方；AI = 神经网络节点 + 双层六边核 | `COVER_ART.info / .software / .ai`（固定种子伪随机，同分类各卡片底纹完全一致） |
| 封面居中徽记 | 56×56，圆角 16，白 15% 底 + 白 20% 描边 + 背景模糊 | `grid size-14 place-items-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur-md` |
| 封面分类徽标 | 左上 14px，黑 45% 玻璃底 + 分类色图标 + 白字 | `absolute left-3.5 top-3.5 z-20 flex items-center gap-1.5 rounded-xl bg-black/45 px-3 py-1 text-xs text-white backdrop-blur-md` |
| 收藏星标 | 32×32 圆形，黑 45% 玻璃底；未收藏白 80%，已收藏琥珀实心 | `absolute right-3.5 top-3.5 z-20 grid size-8 place-items-center rounded-full bg-black/45 text-white/80 backdrop-blur-md hover:text-chart-4` |
| 卡片正文区 | 内边距 20，块间距 16 | `flex flex-1 flex-col justify-between gap-4 p-5` |
| 难度徽标 | 圆角 6，1px 描边，`--muted` 底，12px/500 | `rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground` |
| 卡片标题 | 20px / 600，最多 2 行，hover 转主色 | `line-clamp-2 text-xl font-semibold leading-snug group-hover:text-primary` |
| 卡片简介 | 14px muted，2 行截断 | `line-clamp-2 text-sm leading-relaxed text-muted-foreground` |
| 讲师头像 | 24px 圆形，主色 10% 底 + 姓氏 | `grid size-6 place-items-center rounded-full bg-chart-1/10 text-xs font-semibold text-chart-1` |
| 「查看详情」 | 14px / 600 主色 + 16px 箭头，hover 右移 | `inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:translate-x-1` |
| 分页器 | 左侧统计文字；右侧「上一页 / 页码 / 下一页」，页码 36×36，当前页实心主色 + 阴影 | `grid size-9 place-items-center rounded-lg bg-primary font-semibold text-primary-foreground shadow-md` |
| 详情封面 | 21:9，底 `--cover-base` + 分类色渐变 + 同款科技底纹 + 居中玻璃徽记（64×64） | `relative aspect-[21/9] w-full overflow-hidden bg-cover-base` |
| 返回课程列表按钮 | 浅蓝底 `--accent`，圆角 8，水平内边距 14 / 垂直 6，14px/500；箭头 18px 主色，hover 左移 2px | `group inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-1.5 text-sm font-medium shadow-xs` + `size-[18px] text-primary group-hover:-translate-x-0.5` |
| 封面标题（白字） | 左下角，内边距 24，白色 24px/700，`drop-shadow`；最大宽度 2xl（672px） | `absolute inset-x-0 bottom-0 z-20 p-6` + `max-w-2xl text-2xl font-bold tracking-tight text-white drop-shadow-md` |
| 封面底部压暗 | 封面下 2/3 高，自下而上黑 55% 渐隐 | `absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/55 to-transparent` |
| 板块标题（简介 / 大纲） | 图标方块 36×36，圆角 8，`--muted` 底 + 主色图标；标题 20px/600；间距 12 | `grid size-9 place-items-center rounded-lg bg-muted text-primary` + `text-xl font-semibold` |
| 右侧信息块 | 2×2 栅格，间距 12；块内边距 14，圆角 12，`--muted` 底 | `grid grid-cols-2 gap-3` + `rounded-xl bg-muted p-3.5` |
| 信息块标签 / 图标 | 标签 12px muted；图标 16px 主色，位于右上角 | `flex items-center justify-between text-xs text-muted-foreground` + `size-4 text-primary` |
| 信息块数值 / 单位 | 数值 24px/600 `tabular-nums`；单位 14px normal muted，不换行 | `text-2xl font-semibold tabular-nums` + `whitespace-nowrap text-sm font-normal text-muted-foreground` |
| 章卡片 | 圆角 12，1px 描边，`--muted` 底；触发行内边距 20/16 | `overflow-hidden rounded-xl border border-border bg-muted` + `px-5 py-4` |
| 章编号方块 | 28×28，圆角 6；展开 = 主色实心 + 主色前景字，收起 = 白底 + 前景字 | `grid size-7 place-items-center rounded-md text-xs font-bold tabular-nums` |
| 章标题 / 副标题 | 标题 16px/600（与编号方块同行，超长省略）；课时信息移到右侧做浅底块 | `truncate text-base font-semibold` |
| 章课时信息块 | 右侧浅底块（`--card` 底 + muted 字），圆角 6，内边距 8/2，12px/500 `tabular-nums` | `rounded-md bg-card px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground` |
| 章折叠箭头 | 16px muted，展开时旋转 180° | `size-4 text-muted-foreground transition-transform duration-300 rotate-180` |
| 节卡片 | 白底圆角 8，内边距 14，间距 8；左图标 + 标题，右时钟 + 时长 | `flex items-center justify-between gap-4 rounded-lg bg-card p-3.5` |
| 节图标 | 28px 圆形，主色 10% 底 + 主色实心播放三角 | `grid size-7 place-items-center rounded-full bg-primary/10 text-primary` + `playIcon`（实心填充，非线性图标基座） |
| 节标题 | 14px/500，「节 X.Y：标题」编号前缀 | `truncate text-sm font-medium` |
| 节时长 | 12px muted `tabular-nums`，带 14px 时钟图标 | `flex shrink-0 items-center gap-1 text-xs tabular-nums text-muted-foreground` |
| 我的课程 Tab 行 | 左 Tab 组 + 右检索框，两端对齐，间距 16，底部留白 12，**不画横线** | `flex flex-wrap items-center justify-between gap-4 pb-3` |
| 我的课程 Tab（组） | 间距 8（小屏）/ 16（大屏） | `flex items-center gap-2 sm:gap-4` |
| 我的课程 Tab（项） | 图标 18px + 文字 16px/500 + 数量徽标，水平内边距 16，垂直内边距 10，圆角 8 | `group relative flex items-center gap-2.5 rounded-lg px-4 py-2.5 transition-all` |
| 我的课程 Tab（选中） | 卡片底 + 主色字 + 阴影，底部 2px 主色圆角条（左右各内缩 8） | `bg-card text-primary shadow-xs` + `absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-primary` |
| 我的课程 Tab（未选中） | muted 字，hover 转卡片底 + 前景色 | `text-muted-foreground hover:bg-accent hover:text-foreground` |
| 我的课程数量徽标（选中） | 主色实心 + 主色前景字 + 10px 发光 | `rounded-full bg-primary font-semibold text-primary-foreground shadow-[0_0_10px_var(--primary)]` |
| 我的课程数量徽标（未选中） | `--muted` 底 + 前景字 | `rounded-full bg-muted text-foreground` |
| 快速检索框 | 宽 256（小屏满宽），高 40，圆角 8，`--muted` 底，左内嵌 16px 图标 | `relative flex w-full items-center sm:w-64` + `h-10 w-full rounded-lg border border-transparent bg-muted py-1.5 pl-9 pr-9 text-sm` |
| 快速检索清除按钮 | 右侧 12px × 图标，hover 转前景色 | `absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground` |

> 字号阶梯、字重、字体全部沿用 DESIGN-004（12 / 14 / 16 / 20 / 24；只用 400 / 500 / 600；微软雅黑 UI；禁 italic）。

### 2.2 响应式

| 断点 | 行为 |
|---|---|
| < 768px | 框架侧栏变覆盖式抽屉（沿用 DESIGN-003 §4）；内容区 `p-6`，卡片 1 列 |
| ≥ 768px | 卡片 2 列；工具条第 1 行（搜索 + 难度 + 排序）可换行 |
| ≥ 1280px | 卡片 3 列；详情页左 8 栏 / 右 4 栏分栏 |
| 任意宽度 | 内容区不得横向溢出；分页控件在窄屏换行（`flex-wrap`） |

## 3. 状态与交互

### 3.1 筛选与排序

| 交互 | 规则 |
|---|---|
| 关键词 | 匹配**课程名或讲师名**（AND 组合，不拆互斥分支）；去首尾空格；输入防抖 300ms 后提交 |
| 分类 | 单选分段（全部 / 信息安全 / 软件开发 / AI 开发能力）；再次点击当前项 = 取消筛选 |
| 难度 | 单选分段（全部 / 入门 / 进阶 / 高阶）；再次点击当前项 = 取消筛选 |
| 组合 | 关键词 ∧ 分类 ∧ 难度 **同时生效**；排序只影响排序不改变筛选集合（SPEC-002 §5.1） |
| 排序 | 最新发布 = `CreatedAt` 倒序；最热 = 去重报名学员数倒序，人数相同按课程 ID 升序稳定排序 |
| 筛选变化 | 一律回到第 1 页（SPEC-002 §5.5） |
| 越界 | 请求页码 > 有效页 → 回到最后有效页；`total=0` → 停留第 1 页并显示空结果 |
| 已选条件 | 以 chip 展示（关键词 / 分类 / 难度），单个 × 移除；「清除全部」一键复位 |

### 3.2 URL 同步（FR-002 / AC-04）

| 参数 | 取值 | 说明 |
|---|---|---|
| `keyword` | 字符串，空则不写 | 课程名 / 讲师关键词 |
| `category` | `info` / `software` / `ai` | 默认不写 |
| `difficulty` | `basic` / `mid` / `advanced` | 默认不写 |
| `sort` | `newest` / `popular` | 默认不写（= `newest`） |
| `page` | 正整数 | 默认不写（= 1） |
| `tab` | `studying` / `completed` / `favorite` | 仅「我的课程」视图写入 |
| `courseId` | 课程 ID | 仅详情页写入 |

- 刷新或分享链接后，筛选 / 排序 / 页码 / Tab / 详情课程全部恢复；**个人报名与收藏状态仍以服务端为准**，不由 URL 承载。
- 非法参数（未知分类 / 难度 / 排序，非数字页码）按默认值回落，不报错。
- **「我的课程」快速检索词不写入 URL**：它是对当前 Tab 结果集的会话内即时过滤，不是 FR-002 定义的列表筛选维度；写入 URL 会让链接语义与「全部课程」的 `keyword` 混淆。

### 3.3 课程状态与写操作

| 操作 | 规则 | 反馈 |
|---|---|---|
| 报名 | 未报名 → 主按钮「立即报名」；提交中禁用并显示「报名中……」；成功后状态变为「已报名 · 学习中」 | Toast「报名成功，已加入『学习中』」；**重复报名幂等**，不重复创建记录（AC-06） |
| 取消报名 | **本期不提供**（OQ-012 裁决） | — |
| 收藏 | 卡片右上星标与详情页按钮均可切换；未收藏描边，已收藏实心琥珀 | Toast「已收藏《课程名》」/「已取消收藏《课程名》」；失败时保留可重试操作 |
| 学习入口 | 已报名课程**不提供真实跳转**，提示条明确「本期暂未开放」 | 不跳转占位路由（FR-011 / AC-07） |
| 章节展开 | 章行点击展开 / 收起，`aria-expanded` 同步 | chevron 旋转 90° |
| Tab 切换 | 学习中 / 已完成 / 已收藏，切换不丢失其它状态 | 数量徽标即时更新 |
| 写操作进行中 | 对应按钮禁用，防重复提交 | — |

### 3.4 三态（§6.4 / FR-009）

| 状态 | 表现 |
|---|---|
| 加载中 | 骨架屏：工具条占位 + 6 张卡片占位（`animate-pulse`），形状贴近真实布局，避免跳动 |
| 空结果（筛选无命中） | 内容区内的空状态：圆形图标底 + 主文案 + 说明 + **「清除筛选条件」**按钮；**不显示过期卡片** |
| 空状态（我的课程某 Tab 为空） | 每个 Tab 的空态文案不同：学习中「还没有报名课程 → 去挑课程」；已完成「暂无已完成的课程」；已收藏「还没有收藏课程」 |
| 空状态（我的课程检索无命中） | 与「本来就没有课程」区分：标题「没有匹配的课程」+「换个关键词，或清空检索条件再试」+ **「清空检索」**按钮 |
| 空状态（全库） | 框架级空状态：图标 + 「课程中心暂无内容」+ 说明 + 「重新加载」 |
| 错误 | 危险色图标 + 「课程加载失败」+ 说明 + **「重新加载」**按钮；网络 / 服务错误**不得误报为无数据** |

### 3.5 可访问性

- 筛选控件、分页、章节折叠、Tab、收藏与报名按钮均可**键盘操作**，具备可见焦点环（`--ring`，仅 `focus-visible`）。
- 分段控件 `role="group"` + `aria-label`；选项 `aria-pressed`；分页当前页 `aria-current="page"`；折叠 `aria-expanded`；收藏 `aria-pressed` + `aria-label`（收藏课程 / 取消收藏）。
- 「我的课程」三 Tab 用标准 Tab 语义：容器 `role="tablist"` + `aria-label`，选项 `role="tab"` + `id` + `aria-selected`，结果区 `role="tabpanel"` + `aria-labelledby` 指向当前 Tab。
- 写入失败后焦点停留在可重试操作附近；Toast 使用 `aria-live` 区域（实现时补）。
- 200% 缩放下布局不破、不出现横向滚动。

## 4. 组件映射（shadcn/ui · Base UI）

| 设计元素 | shadcn / 实现 |
|---|---|
| 模块二级 Tab | `Tabs`（Base UI 版） |
| 我的课程 Tab（组内切换） | `Tabs`（Base UI 版，`TabsList` + `TabsTrigger`），选中项自定义白底 + 底部 2px 主色条 |
| 我的课程数量徽标 | `Badge`（选中态主色实心 + 发光，未选中 `--muted` 底） |
| 快速检索框 | `Input` + `Search` 图标（与搜索框同构，高 40），受控值只作用于当前 Tab 结果集 |
| 搜索框 | `Input` + `Search` 图标 |
| 分段控件（分类 / 难度） | `ToggleGroup`（单选，`variant="outline"`） |
| 排序下拉 | `Select`（Base UI 版），**不用原生 `<select>`** |
| 已选条件 chip | `Badge` + 关闭按钮（自绘 `X` 图标） |
| 课程卡片 | `Card`（`CardHeader` / `CardContent` / `CardFooter`） |
| 收藏星标 | `Button`（`variant="ghost"`，`size="icon"`）+ `Star` / `StarOff` |
| 分页器 | `Pagination`（shadcn 组件或自绘，语义用 `nav[aria-label="分页"]`） |
| 详情信息栅格 | `dl` + `div` 网格 |
| 章节折叠 | `Accordion`（Base UI `Collapsible` / `Accordion`），单章可独立展开 |
| 提示条 | `Alert`（`variant="info"`，用 `--muted` 底，不用高饱和色块） |
| Toast | `Sonner` 或 `Toast`（App 级单例，报名 / 收藏共用） |
| 骨架屏 | `Skeleton` |
| 空状态 / 错误态 | 自绘（与框架一致：圆形图标底 + 文案 + 操作按钮） |
| 图标 | `lucide-react`（`search` / `star` / `clock` / `user` / `users` / `chevron-right` / `chevron-down` / `info` / `x` / `circle-alert`） |

> 组件底座为 shadcn/ui **Base UI** 版；不混用 Radix 版示例。

## 5. React 落地要点

```text
apps/web/src/
├── app/
│   ├── courses.tsx                  # /courses 列表 + 我的课程（tab 参数切换视图）
│   └── course-detail.tsx            # /courses/:courseId
├── components/
│   ├── course/
│   │   ├── course-card.tsx          # 列表 / 我的课程共用
│   │   ├── course-filters.tsx       # 两行工具条 + chips
│   │   ├── course-my-tabs.tsx       # 学习中 / 已完成 / 已收藏 + 快速检索框
│   │   ├── course-pagination.tsx
│   │   ├── course-chapters.tsx      # 章 → 节折叠
│   │   └── course-enroll-card.tsx   # 详情右栏报名卡
│   └── lib/
│       ├── use-course-filters.ts    # 筛选状态 ⇄ URL query（React Router useSearchParams）
│       └── use-my-courses.ts        # Tab 状态与 tabCounts
└── types/api.ts                     # CourseSummary / CourseDetail / MyCoursesResponse
```

- 路由：React Router 7 `createBrowserRouter`，`basename="/app"`；`/courses`、`/courses/:courseId` 挂在 `app-layout` 下，沿用现有路由守卫（未登录 → `/login?redirect=…`）。
- 筛选 / 排序 / 页码 / Tab 全部走 `useSearchParams`，**不在组件内另存一份筛选状态**（避免与 URL 不一致）。
- 「我的课程」的**快速检索词是组件内局部状态**，刻意不进 URL：它只过滤当前 Tab 的结果集，不是 FR-002 的列表筛选维度。实现时用 `useState` + 防抖（300ms），不写入 `useSearchParams`。
- 个人状态（报名 / 收藏 / 已完成）只以服务端返回为准；**不写 localStorage 作为唯一来源**（SPEC-002 FR-006、SC-07）。原型里的演示态刷新即丢，正是这一约束的直观体现。
- 写操作统一走现有 `apiRequest`，带 `X-XSRF-TOKEN`；防伪失败（400）、未认证（401 → 跳登录并保留回跳）、无权限（403）分别给出可识别文案。
- 课程状态数据**只在一处获取**：列表 / 详情 / 我的课程共用同一份课程摘要类型，避免各页面各写一份（§6.4 数据一致性）。
- 不新增依赖；不引入新视觉体系（令牌、字体、圆角、字号全部复用现有主题）。

## 6. 验收对照

| 需求 / 规格条目 | 本设计如何满足 | 验证方式 |
|---|---|---|
| 场景二 · 列表：关键词 + 分类 + 难度 + 排序 + 分页 | §1.1 两行工具条 + §3.1 组合规则 + §3.2 分页 | 原型：组合筛选后结果同时满足全部条件 |
| 关键词与分类组合生效（非互斥） | §3.1 AND 组合；搜索匹配课程名或讲师 | 原型：关键词 + 分类同时选中时结果收窄 |
| 场景二 · 详情：封面 / 简介 / 讲师 / 章节目录 / 总时长 / 学习人数 / 报名 | §1.2 左 8 栏 + 右 4 栏报名卡 | 原型：详情页字段齐全 |
| 场景二 · 我的课程：三 Tab + 数量 | §1.3 下划线 Tab + 数量徽标 | 原型：3 / 2 / 5 三个数量 |
| 筛选条件同步 URL，刷新与分享后保持 | §3.2 参数表 | 原型：刷新后筛选、排序、页码、Tab、详情均恢复 |
| 分页与 `total` 一致，越界兜底 | §3.1 越界规则 | 原型：26 条 / 每页 12 条 / 3 页；越界回到末页 |
| 收藏状态刷新后保持 | §3.3 收藏；§5 服务端为准 | 实现：服务端持久化（原型仅演示交互） |
| 不提供虚假「继续学习」跳转 | §1.2 右栏提示条 + 禁用按钮 | 原型：已报名课程按钮为「已报名 · 学习中」 |
| 三态齐全（加载 / 空 / 错误 / 成功） | §3.4 四态 + 筛选空结果 | 原型：Header「原型演示」状态胶囊切换 |
| 交互反馈（toast / 提交中禁用） | §3.3 Toast 表 | 原型：收藏 / 报名后 Toast |
| 章节可展开 | §1.2 章 → 节折叠 | 原型：点击章行展开子节 |
| 可访问性（键盘 / 焦点 / 标签） | §3.5 | 人工 + 自动化 |

## 7. 落地坑位（已在本原型验证）

| 坑位 | 现象 | 处理 |
|---|---|---|
| JS 拼接 HTML 时闭合引号丢失 | `aria-pressed="true` 后直接接 ` class="…`，**整串 class 被吞进 aria-pressed**，按钮的 class 变成空 → 分段控件退化成无样式的纯文字（「全部入门进阶高阶」挤成一团），但仍可点击、点击逻辑正常 | 拼接后自检：查 `[class=""]` 选择器应无命中；属性与 class 之间必须显式闭合（`+ '"'`），不要跨行拼字符串 |
| `.hidden` 与 `.flex` 同用 | 编译产物中 `.hidden` 排在 `.flex` 之后 → 元素永远隐藏，四态切不出来 | 显隐用**属性选择器**（`data-show`）驱动，特异性高于单类名，行为确定 |
| JS 里拼接类名 | `'bg-' + chart + '/10'` 之类不会被 Tailwind 扫描器收录 → 元素在、样式没了 | 分类色调写成**源码里的字面量映射表**（`CAT_TONE`），不用字符串拼接 |
| 渲染时读 URL 生成提示 | 提示行显示的是上一次渲染的 URL | 提示行按**当前状态直接拼**，与刚写入的 URL 一致 |
| 时长口径不一致 | 章时长 ≠ 节时长合计 ≠ 课程总时长 | 节时长按课程总时长**均分**，保证 章 = 节合计、课程 = 章合计 |
| 原型本地状态与真实持久化混淆 | 刷新即丢被误当成 bug | 原型页明确标注「演示态」，实现阶段以服务端数据为准 |
| 选中条元素缺失，JS 切不动 | Tab 按钮内没有 `[data-tab-bar]` 节点 → JS 的 `querySelector("[data-tab-bar]")` 取到 `null`，选中条永远不出现（表现为「全部课程有、我的课程没有」） | 选中条**必须作为按钮的子节点写在 HTML 里**，JS 只负责切 `hidden`；不要靠 JS 动态插入 |
| 整块重渲染把输入焦点与光标冲掉 | 输入框在渲染区内部，重渲染后是新节点 → 焦点丢失、连续输入被打断 | 防抖回调里 `render()` 之后**重新取节点并 `focus()` + `setSelectionRange()`**（`#kw` 与 `#my-kw` 同此处理） |

## 8. 未决项

| ID | 问题 | 状态 |
|---|---|---|
| OQ-D18 | 课程封面将来由图片提供时，是否需要规定尺寸、裁切比例与懒加载规范（本期为分类色占位） | Open |
| OQ-D19 | 排序维度是否需要扩展（评分 / 学时 / 难度）；本期只做最新与最热 | Open |
| OQ-D20 | 「我的课程」顶部是否需要汇总信息（累计学时、即将截止的必修课） | Open |
| OQ-D21 | 难度标签「入门 / 进阶 / 高阶」需在 `plan.md` 与数据模型（枚举 + 显示标签）中一并固化 | Open（标签已由 PO 裁决，待 plan 落地） |
| OQ-D22 | Header 全局搜索与通知铃铛仍是 001 阶段的占位，是否在课程中心阶段接入真实课程搜索 | Open |

## 9. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v0.1 | 2026-12-01 | 初稿：课程列表 / 课程详情 / 我的课程三视图的版式、尺寸、状态、组件映射与验收对照；四项关键设计决策（页面组织、列表版式、难度标签、筛选布局）按 PO 裁决落地 |
| v0.2 | 2026-12-01 | 原型层联动：侧栏「工作台」指向 `app-shell.html`，与应用框架原型双向跳转；修复分段控件（难度 / 分类）因 HTML 拼接丢失闭合引号导致 class 被吞的缺陷 |
| v0.3 | 2026-12-01 | **视觉改版（按 PO 提供的参考稿 `Downloads/all_course`）**：顶部二级 Tab 加图标、页面浅蓝横幅、工具条重排（搜索底色 / 难度胶囊实心选中 / 排序右对齐 / 分类带图标与数量）、移除工具条横线、课程卡片改深色玻璃封面 + 简介 + 讲师行、分页器改参考稿形态；URL 状态改为隐藏（保留在 DOM 供实现期读取）；全部圆角统一到 16px；卡片去掉「学习中 / 已完成 / 推荐必修」等未在需求中约定的标签 |
| v0.4 | 2026-12-01 | **微调（PO 三点反馈）**：① 修复「我的课程」二级 Tab 选中时底部 3px 发光条缺失（原按钮内缺 `[data-tab-bar]` 元素，JS 无从切换）；② 页面横幅去掉 kicker 行（「内部培训 · 课程目录」），高度相应收紧，全部课程 / 我的课程两处同步；③ 「我的课程」三 Tab 按参考稿 `Downloads/my_course` 改造为「图标 + 文字 + 数量徽标 + 选中白底与底部 2px 条」，Tab 行右侧新增**快速检索框**（会话内过滤当前 Tab 结果集，不写入 URL），并新增「检索无命中」空态与「清空检索」按钮；④ 横幅说明行宽度 `max-w-3xl` → `max-w-4xl`；新增决策 D6 |
| v0.5 | 2026-12-01 | **分类色与封面底纹改版（PO 观感反馈）**：① 新增封面底色令牌 `--cover-base`（比侧栏 `--sidebar` 调淡一档：浅色 `oklch(0.34 0.07 262)` / 深色 `oklch(0.175 0.048 261)`），封面不再直接借用侧栏色；② 新增深底专用分类色 `--chart-N-on-cover`（`color-mix` 与白混合派生），解决分类色抬到深底上发闷的问题；③ `--chart-3`（AI 开发能力）由**深青改偏紫**（浅色 `oklch(0.546 0.21 296)` / 深色 `oklch(0.72 0.15 296)`），与 `--chart-2`（青绿）拉开色相，图标 / 徽标 / 分类按钮自动跟随；④ 封面在底色 + 渐变之上**叠加纯 SVG 绘制的科技底纹**：白线网格（方格 / 等距斜线 / 三角网按分类区分）+ 分类色几何图形（雷达盾牌 / 服务网格立方 / 神经网络六边核），固定种子伪随机保证同分类底纹一致；⑤ 卡片「人在学」图标由 `text-chart-3` 改中性 `text-muted-foreground`（分类色不做非分类用途）；新增决策 D7 |
| v0.6 | 2026-12-01 | **课程详情页版式改版（参考稿 `Downloads/course_detail`）**：① 右栏核心数据由 `<dl>` 列表改为 **2×2 浅底信息块**（每块 = 12px 标签 + 右上角 16px 主色图标 + 24px/600 数值 + 14px muted 单位），四块为总时长 / 学习人数 / 章节 / 难度；总时长用十进制小时（`6.5 小时`）适配窄栏，精确分钟在章节大纲副标题给出；② 左侧「课程简介」「章节大纲」标题统一为**36×36 图标方块 + 20px/600 大标题**（新增 lucide `book-open` / `list-tree` / `gauge` 图标，播放三角另做实心版 `playIcon`）；③ 章节改为**圆角灰底章卡片**（28px 编号方块，展开=主色实心 / 收起=白底 + 章标题 + 「N 个课时 · 共 M 分钟」+ 折叠箭头），展开后每节为**白底行 + 圆形播放图标 + 「节 X.Y：标题」+ 时钟时长**；④ 参考稿中需求未约定的内容一律不移植（学分与认证徽章、相关推荐、简介 4 列信息条、核心收获卡、讲师名片、锁定 / 试看 / 报名后解锁、展开全部、修订日期）；新增决策 D8 |
| v0.7 | 2026-12-01 | **详情页补两个元素（PO 反馈）**：① 内容区左上角新增**页内返回条**「← 返回课程列表」（`--accent` 浅蓝底 + 18px 主色箭头，hover 左移 2px），点击回到「全部课程」列表并清除 `courseId`；框架 Header 的面包屑保留，参考稿的行内面包屑不移植；② 详情封面**左下角叠加课程标题**（白色 24px/700 + `drop-shadow`），并加一层自下而上的黑色渐变压暗（`from-black/55`）保证白字在彩色科技底纹上可读；参考稿封面的 eyebrow（系列课程 · 第 N 期）与一句话简介需要我们没有的字段，未移植 |
| v0.8 | 2026-12-02 | **章行版式微调（PO 反馈）**：① 章标题由 14px 放大到 **16px/600**（仍在我们字号阶梯内，与参考稿 `headline-sm` 同档）；② 「N 个课时 · 共 M 分钟」由标题下方副标题**移到行内右侧**，并改做**浅底信息块**（`--card` 底 + muted 字，圆角 6），形态对齐参考稿的「已开放预览」标签；章行由两行变单行，右侧依次为课时信息块与折叠箭头 |
