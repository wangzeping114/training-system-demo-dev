---
ID: "DESIGN-001"
Feature: "UI 主题与配色方案（登录页 + 应用框架）"
Status: "Approved · 配色选型已定稿（方案 A + 深色侧栏，2026-11-26 确认）"
Author: "UI 设计（Agent 起草，PO: Kimi Yang 确认）"
Source Record: "docs/TrainingSystemDemo要求.md §B1 / §B3 / §6.4；docs/TECH_STACK.md §3"
Policy Version: "1.0"
Evidence Basis: "权威需求 | 当前实现（无前端工程，令牌为新建） | 待确认（配色选型）"
---

# DESIGN-001 · 配色方案与主题令牌

> 本文只定义**颜色**。页面结构、组件规格、交互细节见同目录其他设计文档；`spec.md` 只引用本文路径 + 版本，不复制内容。

## 0. 依据与范围

| 项 | 内容 |
|---|---|
| 需求依据 | `docs/TrainingSystemDemo要求.md` §1.3 B1 登录页 / B3 主页框架 / §6.4 通用质量要求 |
| 技术依据 | `docs/TECH_STACK.md` §3（Tailwind CSS 4 + `@tailwindcss/vite`）、§1（shadcn/ui，底层 **Base UI**，图标 `lucide-react`） |
| 实现真源 | `refs/design/src/theme.css`（令牌）、`refs/design/css/app.css`（Tailwind 4 编译产物）、`refs/design/color-schemes.html`（可视化对比） |
| 适用对象 | 学员端全部页面：登录页、工作台、课程中心、在线学习、在线考试、个人中心 |
| 不在本文范围 | 具体页面布局、组件清单与交互、文案、图表库选型 |

**令牌表由 `refs/design/src/theme.css` 自动导出，与代码同源；改颜色一律改 theme.css，不手工维护本文表格。**

---

## 1. 结论摘要

提供 4 套完整配色方案，每套含 **浅色 + 深色** 两套令牌，全部使用 OKLCH 表达（Tailwind v4 原生色值格式，便于按亮度/色度微调）。四套方案的**结构完全一致**，差异只在：

1. 主色相（蓝 / 靛 / 青绿 / 近黑）
2. 侧栏形态（浅色 / 深色）
3. 中性色偏色（冷灰 / 紫调 / 青调 / 无彩色）

推荐 **方案 A（石墨蓝）**：与国内主流企业学习平台观感一致，中性色最耐看，深色模式有独立一套而非机械反色，品牌色克制到只出现在按钮、选中项、进度条和图表主序列四处。

> **选型结论（2026-11-26，PO 确认）**：采用 **方案 A · 石墨蓝**。
> 侧栏：**深蓝底 + 白字**（不是浅色侧栏）——浅色模式 `oklch(0.29 0.062 261)`（深藏蓝），Dark 模式 `oklch(0.135 0.042 261)`（更深一档且更蓝），始终比内容区深，靠 8~10% 白描边分隔。
> 侧栏形态：**288px 常驻，可折叠到 80px**（仅图标 + 悬浮提示；2026-11-26 按参考稿由 240/64 调整为 288/80）。
> 登录页版式：**左品牌区 + 右表单区双栏**（品牌区固定深色，见 `login.md` DESIGN-002）。
> 字号：整套界面按 **12 / 14 / 16 / 20 / 24** 五档执行（Tailwind 原生档位 `text-xs` / `text-sm` / `text-base` / `text-xl` / `text-2xl`）。
> 字体：**默认微软雅黑 UI**（置于字体栈首位，非 Windows 自动回落 PingFang SC / Noto Sans CJK），**不内嵌 Web Font**，详见 `refs/design/typography.md`（DESIGN-004）。
> 配套设计见 `refs/design/login.md`（DESIGN-002）、`refs/design/app-shell.md`（DESIGN-003）。
> 本文其余三套方案保留为备选，改选时只需替换 `src/theme.css` 中对应令牌块。

---

## 2. 方案总览

| | A · 石墨蓝 | B · 深海靛 | C · 松石青 | D · 墨与琥珀 |
|---|---|---|---|---|
| 主色 | `oklch(0.546 0.245 262.881)`（blue-600） | `oklch(0.511 0.262 276.966)`（indigo-600） | `oklch(0.6 0.118 198.37)`（teal-600） | `oklch(0.205 0 0)`（近黑） |
| 侧栏 | **深蓝**（藏青，白字） | **深色**（靛黑） | 浅色（浅青） | 浅色（近白） |
| 中性色偏色 | 冷灰（slate 260°） | 紫调（275°） | 青调（210°） | 无彩色 |
| 强调色 | 蓝 50/700 | 靛 50/700 | 青 50/800 | 琥珀 50/55° |
| 气质 | 稳、主流、企业级 | 品牌感强、控制台感 | 清新亲和、学习感 | 克制高级、工具感 |
| 品牌识别度 | 低 | **高** | 中 | 最低 |
| 主要风险 | 略显普通 | 深色侧栏在暗光环境发沉；对比强，细节错位更显眼 | 青绿低亮度屏对比偏弱，正文需复核 | 无品牌色，登录页与内页都偏冷 |

**可混搭**：四套的令牌彼此独立，允许「A 的主色 + B 的深色侧栏」这类组合，代价是要手工合并两张令牌表，建议只在选型阶段使用，选定后冻结单一方案。

---

## 3. 令牌总表

> 每套方案的令牌结构与 shadcn/ui v4 一致：基础层 + 侧栏专用层 + 图表序列层。
> `bg-*` / `text-*` / `border-*` 工具类由 `@theme inline` 映射而来，HTML 与 React 中写法相同。


### 方案 A · 石墨蓝 Graphite Blue

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--accent` | `oklch(0.97 0.014 254.604)` | `oklch(0.29 0.05 258)` |
| `--accent-foreground` | `oklch(0.488 0.243 264.376)` | `oklch(0.93 0.03 252)` |
| `--background` | `oklch(0.985 0.004 247.9)` | `oklch(0.16 0.018 262)` |
| `--border` | `oklch(0.929 0.013 255.508)` | `oklch(1 0 0 / 12%)` |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0.022 262)` |
| `--card-foreground` | `oklch(0.21 0.03 262)` | `oklch(0.97 0.005 247)` |
| `--chart-1` | `oklch(0.546 0.245 262.881)` | `oklch(0.623 0.214 259.815)` |
| `--chart-2` | `oklch(0.6 0.118 184.704)` | `oklch(0.7 0.12 185)` |
| `--chart-3` | `oklch(0.511 0.096 197.14)` | `oklch(0.7 0.11 196)` |
| `--chart-4` | `oklch(0.769 0.188 70.08)` | `oklch(0.82 0.16 80)` |
| `--chart-5` | `oklch(0.646 0.222 41.116)` | `oklch(0.7 0.19 45)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--foreground` | `oklch(0.21 0.03 262)` | `oklch(0.97 0.005 247)` |
| `--input` | `oklch(0.929 0.013 255.508)` | `oklch(1 0 0 / 15%)` |
| `--muted` | `oklch(0.968 0.007 247.896)` | `oklch(0.26 0.022 262)` |
| `--muted-foreground` | `oklch(0.554 0.046 257.417)` | `oklch(0.71 0.025 257)` |
| `--popover` | `oklch(1 0 0)` | `oklch(0.205 0.022 262)` |
| `--popover-foreground` | `oklch(0.21 0.03 262)` | `oklch(0.97 0.005 247)` |
| `--primary` | `oklch(0.546 0.245 262.881)` | `oklch(0.623 0.214 259.815)` |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.17 0.03 262)` |
| `--ring` | `oklch(0.623 0.214 259.815)` | `oklch(0.623 0.214 259.815)` |
| `--secondary` | `oklch(0.968 0.007 247.896)` | `oklch(0.26 0.022 262)` |
| `--secondary-foreground` | `oklch(0.28 0.04 265.755)` | `oklch(0.97 0.005 247)` |
| `--sidebar` | `oklch(0.29 0.062 261)` | `oklch(0.135 0.042 261)` |
| `--sidebar-accent` | `oklch(1 0 0 / 10%)` | `oklch(1 0 0 / 8%)` |
| `--sidebar-accent-foreground` | `oklch(0.99 0 0)` | `oklch(0.99 0 0)` |
| `--sidebar-border` | `oklch(1 0 0 / 10%)` | `oklch(1 0 0 / 8%)` |
| `--sidebar-foreground` | `oklch(0.97 0.005 247)` | `oklch(0.97 0.005 247)` |
| `--sidebar-primary` | `oklch(0.623 0.214 259.815)` | `oklch(0.623 0.214 259.815)` |
| `--sidebar-primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.16 0.02 262)` |
| `--sidebar-ring` | `oklch(0.623 0.214 259.815)` | `oklch(0.623 0.214 259.815)` |

### 方案 B · 深海靛 Deep Indigo

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--accent` | `oklch(0.958 0.018 276)` | `oklch(0.29 0.05 276)` |
| `--accent-foreground` | `oklch(0.457 0.24 277.023)` | `oklch(0.94 0.03 270)` |
| `--background` | `oklch(0.99 0.003 275)` | `oklch(0.16 0.02 277)` |
| `--border` | `oklch(0.92 0.012 275)` | `oklch(1 0 0 / 12%)` |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0.024 277)` |
| `--card-foreground` | `oklch(0.18 0.02 277)` | `oklch(0.97 0.008 270)` |
| `--chart-1` | `oklch(0.511 0.262 276.966)` | `oklch(0.585 0.233 277.117)` |
| `--chart-2` | `oklch(0.6 0.118 184.704)` | `oklch(0.7 0.12 185)` |
| `--chart-3` | `oklch(0.6 0.118 198.37)` | `oklch(0.7 0.11 198)` |
| `--chart-4` | `oklch(0.769 0.188 70.08)` | `oklch(0.82 0.16 80)` |
| `--chart-5` | `oklch(0.646 0.222 41.116)` | `oklch(0.7 0.19 45)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--foreground` | `oklch(0.18 0.02 277)` | `oklch(0.97 0.008 270)` |
| `--input` | `oklch(0.92 0.012 275)` | `oklch(1 0 0 / 15%)` |
| `--muted` | `oklch(0.962 0.006 275)` | `oklch(0.26 0.025 277)` |
| `--muted-foreground` | `oklch(0.53 0.025 277)` | `oklch(0.7 0.025 272)` |
| `--popover` | `oklch(1 0 0)` | `oklch(0.205 0.024 277)` |
| `--popover-foreground` | `oklch(0.18 0.02 277)` | `oklch(0.97 0.008 270)` |
| `--primary` | `oklch(0.511 0.262 276.966)` | `oklch(0.585 0.233 277.117)` |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.16 0.02 277)` |
| `--ring` | `oklch(0.585 0.233 277.117)` | `oklch(0.585 0.233 277.117)` |
| `--secondary` | `oklch(0.962 0.006 275)` | `oklch(0.26 0.025 277)` |
| `--secondary-foreground` | `oklch(0.3 0.05 277)` | `oklch(0.97 0.008 270)` |
| `--sidebar` | `oklch(0.225 0.03 277)` | `oklch(0.135 0.02 277)` |
| `--sidebar-accent` | `oklch(0.3 0.04 277)` | `oklch(0.25 0.035 276)` |
| `--sidebar-accent-foreground` | `oklch(0.97 0.008 270)` | `oklch(0.96 0.01 270)` |
| `--sidebar-border` | `oklch(1 0 0 / 10%)` | `oklch(1 0 0 / 10%)` |
| `--sidebar-foreground` | `oklch(0.93 0.008 270)` | `oklch(0.93 0.008 270)` |
| `--sidebar-primary` | `oklch(0.673 0.182 276.935)` | `oklch(0.673 0.182 276.935)` |
| `--sidebar-primary-foreground` | `oklch(0.2 0.03 277)` | `oklch(0.16 0.02 277)` |
| `--sidebar-ring` | `oklch(0.585 0.233 277.117)` | `oklch(0.585 0.233 277.117)` |

### 方案 C · 松石青 Teal Academy

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--accent` | `oklch(0.945 0.028 196)` | `oklch(0.28 0.04 200)` |
| `--accent-foreground` | `oklch(0.437 0.077 198.03)` | `oklch(0.93 0.03 195)` |
| `--background` | `oklch(0.986 0.005 195)` | `oklch(0.16 0.018 215)` |
| `--border` | `oklch(0.92 0.012 200)` | `oklch(1 0 0 / 12%)` |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0.02 215)` |
| `--card-foreground` | `oklch(0.2 0.03 215)` | `oklch(0.97 0.006 200)` |
| `--chart-1` | `oklch(0.6 0.118 198.37)` | `oklch(0.704 0.12 199.325)` |
| `--chart-2` | `oklch(0.546 0.245 262.881)` | `oklch(0.623 0.214 259.815)` |
| `--chart-3` | `oklch(0.769 0.188 70.08)` | `oklch(0.82 0.16 80)` |
| `--chart-4` | `oklch(0.511 0.262 276.966)` | `oklch(0.585 0.233 277.117)` |
| `--chart-5` | `oklch(0.646 0.222 41.116)` | `oklch(0.7 0.19 45)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--foreground` | `oklch(0.2 0.03 215)` | `oklch(0.97 0.006 200)` |
| `--input` | `oklch(0.92 0.012 200)` | `oklch(1 0 0 / 15%)` |
| `--muted` | `oklch(0.962 0.008 195)` | `oklch(0.26 0.02 210)` |
| `--muted-foreground` | `oklch(0.53 0.025 210)` | `oklch(0.7 0.02 205)` |
| `--popover` | `oklch(1 0 0)` | `oklch(0.205 0.02 215)` |
| `--popover-foreground` | `oklch(0.2 0.03 215)` | `oklch(0.97 0.006 200)` |
| `--primary` | `oklch(0.6 0.118 198.37)` | `oklch(0.704 0.12 199.325)` |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.16 0.03 205)` |
| `--ring` | `oklch(0.704 0.12 199.325)` | `oklch(0.704 0.12 199.325)` |
| `--secondary` | `oklch(0.962 0.008 195)` | `oklch(0.26 0.02 210)` |
| `--secondary-foreground` | `oklch(0.28 0.04 205)` | `oklch(0.97 0.006 200)` |
| `--sidebar` | `oklch(0.975 0.012 195)` | `oklch(0.185 0.018 212)` |
| `--sidebar-accent` | `oklch(0.935 0.035 196)` | `oklch(0.26 0.03 200)` |
| `--sidebar-accent-foreground` | `oklch(0.35 0.07 200)` | `oklch(0.95 0.02 195)` |
| `--sidebar-border` | `oklch(0.92 0.012 200)` | `oklch(1 0 0 / 10%)` |
| `--sidebar-foreground` | `oklch(0.2 0.03 215)` | `oklch(0.96 0.006 200)` |
| `--sidebar-primary` | `oklch(0.6 0.118 198.37)` | `oklch(0.704 0.12 199.325)` |
| `--sidebar-primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.16 0.03 205)` |
| `--sidebar-ring` | `oklch(0.704 0.12 199.325)` | `oklch(0.704 0.12 199.325)` |

### 方案 D · 墨与琥珀 Ink & Amber

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--accent` | `oklch(0.962 0.008 70)` | `oklch(0.28 0.03 60)` |
| `--accent-foreground` | `oklch(0.32 0.045 55)` | `oklch(0.93 0.05 80)` |
| `--background` | `oklch(0.995 0 0)` | `oklch(0.145 0 0)` |
| `--border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` |
| `--card-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--chart-1` | `oklch(0.646 0.222 41.116)` | `oklch(0.7 0.19 45)` |
| `--chart-2` | `oklch(0.6 0.118 184.704)` | `oklch(0.7 0.12 185)` |
| `--chart-3` | `oklch(0.398 0.07 227.392)` | `oklch(0.623 0.214 259.815)` |
| `--chart-4` | `oklch(0.769 0.188 70.08)` | `oklch(0.82 0.16 80)` |
| `--chart-5` | `oklch(0.646 0.222 41.116)` | `oklch(0.646 0.222 41.116)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--input` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 15%)` |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` |
| `--popover` | `oklch(1 0 0)` | `oklch(0.205 0 0)` |
| `--popover-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--primary` | `oklch(0.205 0 0)` | `oklch(0.922 0 0)` |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` |
| `--ring` | `oklch(0.708 0 0)` | `oklch(0.556 0 0)` |
| `--secondary` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--secondary-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` |
| `--sidebar` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` |
| `--sidebar-accent` | `oklch(0.955 0.008 70)` | `oklch(0.269 0 0)` |
| `--sidebar-accent-foreground` | `oklch(0.28 0.04 55)` | `oklch(0.985 0 0)` |
| `--sidebar-border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` |
| `--sidebar-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--sidebar-primary` | `oklch(0.205 0 0)` | `oklch(0.922 0 0)` |
| `--sidebar-primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` |
| `--sidebar-ring` | `oklch(0.708 0 0)` | `oklch(0.556 0 0)` |

## 4. 使用规则（颜色纪律）

这几条是硬约束，避免「选了蓝但界面五颜六色」：

1. **主色预算**：`--primary` 只允许出现在 4 类位置 —— 主按钮、当前选中菜单项、进度条填充、图表第 1 序列。其余一律用中性色。
2. **强调色**：`--accent` 仅用于悬停底、选中标签、提示条等**低饱和底色**，不作文字主色。
3. **侧栏独立成套**：侧栏只用 `--sidebar*` 系列令牌，不借用内容区令牌；**方案 A 的侧栏固定为深藏蓝纯色底 + 白字**（浅色 `oklch(0.29 0.062 261)`，Dark 模式 `oklch(0.135 0.042 261)`，始终比内容区深），与内容区「考核提醒」卡同色同源，**不加渐变、网格或光晕装饰**；选中项用 `bg-sidebar-accent`（白 8~10% 叠加）+ `text-sidebar-accent-foreground`（白）+ 左侧 2px `--sidebar-primary` 竖条，**不铺实心主色块**，避免大面积色块抢注意力。侧栏内的红色语义（如退出登录）用侧栏专属淡红 `--sidebar-destructive`，不直接用 `--destructive`；侧栏分隔线用比底色亮一档的蓝灰 `--sidebar-divider`（`color-mix` 随 `--sidebar` 自适应），不用白描边。
4. **图表色序**：`--chart-1..5` 顺序固定，单页序列数 ≤ 5；折线/柱状多序列按 1→5 依次取；不得临时硬编码其它颜色。
5. **深色模式是独立一套**，不是浅色反相；主色在深色下整体提亮一档（如 blue-600 → blue-500）以保证按钮文字对比度 ≥ 4.5:1。
6. **描边统一**：所有分隔线、输入框、卡片边框用 `--border`（浅色 ≈ slate-200，深色 = 白 10~12%），不使用纯黑/纯白描边。
7. **焦点环**：仅键盘 `focus-visible` 出现，用 `--ring`；鼠标点击不显示。
8. **状态色**：成功/警告沿用 `--chart-2` / `--chart-4` 的色相，仅用于徽标与提示，不用于大面积填充。

---

## 5. 与 shadcn/ui + Tailwind 4 的对应关系

| 设计概念 | Tailwind 4 / shadcn 写法 | 说明 |
|---|---|---|
| 令牌 → 工具类 | `@theme inline { --color-background: var(--background); ... }` | `inline` 保证 `.scheme-*` 作用域内覆盖直接生效 |
| 暗色变体 | `@custom-variant dark (&:is(.dark *))` | `.dark` 挂 `<html>`，localStorage 持久化，system 走 `matchMedia` |
| 圆角 | `--radius: 0.625rem` → `rounded-sm/md/lg/xl` = 6/8/10/14px | shadcn v4 默认值，不自定义 |
| 字体 | Tailwind 默认 `font-sans` 系统栈 | 不引入 Web Font，避免中文字体包体 |
| 间距 | Tailwind 4px 栅格（`p-3` = 12px） | 组件内边距只用栅格值 |
| 组件底座 | shadcn/ui **Base UI** 版（`@base-ui/react`） | 不混用 Radix 版示例 |
| 图标 | `lucide-react` | 菜单项图标统一 16px / `stroke-width=2` |
| 字体 | `@theme { --font-sans }` 默认微软雅黑 UI | 首位 `Microsoft YaHei UI`；非 Windows 回落 PingFang SC / Noto Sans CJK；不内嵌 Web Font（详见 `typography.md`） |
| 动画 | `tw-animate-css` | **属新增依赖**，落地时按 POLICY C6 在 `plan.md` 明列并批准 |

---

## 6. 落地步骤（选定后执行）

1. 在 `apps/web/src/index.css` 写入 `@import "tailwindcss";` → `@custom-variant dark` → 选定方案的 `:root` / `.dark` 令牌 → `@theme inline` 映射 → 基础层（`* { border-color: var(--border) }`、`body` 背景/文字）。
2. 深色模式：`ThemeProvider` 在 `<html>` 上切换 `.dark`，localStorage 存 `theme`（`light` / `dark` / `system`），`system` 用 `matchMedia("(prefers-color-scheme: dark)")` 解析。
3. 组件源码落在 `apps/web/src/components/ui/**`，可直接改。
4. `vite build` 输出仍只允许到 `apps/api/src/TrainingSystem.Api/wwwroot/app`（POLICY C3）。

> 本次为让原型离线可看，`refs/design/css/app.css` 由 Tailwind 4 CLI 在临时目录编译后拷回，**仓库内不新增 `package.json` / `node_modules`**（PROJECT_STRUCTURE 规定根目录无前端包清单）。

---

## 7. 未决项（需 PO / Tech Lead 裁决）

| ID | 问题 | 状态 |
|---|---|---|
| OQ-D1 | 配色方案选 A / B / C / D（或混搭） | **Resolved —— 方案 A（石墨蓝），2026-11-26 确认** |
| OQ-D2 | 侧栏形态：常驻宽度 / 可折叠宽度 | **Resolved —— 288px 常驻、可折叠到 80px（2026-11-26 首定 240/64，同日按参考稿调整为 288/80）** |
| OQ-D3 | 登录页形态：居中单卡 / 左品牌右表单双栏 | **Resolved —— 左品牌区 + 右表单区双栏，2026-11-26 确认** |
| OQ-D4 | 是否有公司 Logo 与品牌辅助色（有则主色可再微调） | Open |
| OQ-D5 | 图表实现：Recharts 或其他（涉及新增依赖） | Open |

---

## 8. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v0.1 | 2026-11-26 | 初稿：4 套配色方案、令牌总表、使用规则、落地步骤 |
| v0.2 | 2026-11-26 | 选型定稿：采用方案 A；侧栏 240px 可折叠 64px；登录页居中单卡；OQ-D1/D2/D3 关闭 |
| v0.3 | 2026-11-26 | 按反馈调整：方案 A 侧栏改为**深色底 + 白字**（Dark 模式下更深一档）；全站字号上调一档（12/14/16/20/24）；令牌表重新导出 |
| v0.4 | 2026-11-26 | 按反馈调整：侧栏由近黑改为**深藏蓝**（`oklch(0.29 0.062 261)` / Dark `oklch(0.135 0.042 261)`）；新增**中文优先字体栈**（DESIGN-004）；令牌表重新导出 |
| v0.5 | 2026-11-26 | 默认字体改为**微软雅黑 UI**（字体栈首位），西文与数字一并走微软雅黑 |
| v0.6 | 2026-11-26 | 登录页改为**左品牌区 + 右表单区双栏**；新增品牌区令牌 `--brand-*` 与 `.bg-brand-*` 工具类（固定深色，不随主题变化） |
| v0.7 | 2026-11-26 | 应用框架按参考稿改版，联动更新本文说明：侧栏 240/64 → **288/80**；登录页版式结论订正为双栏 |
| v0.8 | 2026-11-26 | 新增侧栏渐变与淡红令牌（`:root` 级 `--sidebar-gradient` / `--sidebar-gradient-dark` / `--sidebar-destructive` / `--sidebar-destructive-hover`，方案令牌总表不受影响）；使用规则第 3 条同步 |
| v0.9 | 2026-11-26 | 侧栏背景改用参考稿 `dashboard2` 的近黑蓝渐变 + 网格点阵 + 环境光晕（新增 `--sidebar-grid-pattern` / `--sidebar-grid-size` 与 `.bg-sidebar-grid`）；使用规则第 3 条同步 |
