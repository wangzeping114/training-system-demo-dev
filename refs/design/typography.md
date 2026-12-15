---
ID: "DESIGN-004"
Feature: "中文排版规范（字体栈 / 字重 / 行高 / 字距）"
Status: "Approved"
Author: "UI 设计（Agent 起草，PO: Kimi Yang 确认）"
Source Record: "docs/TECH_STACK.md §3（Tailwind 4 / shadcn 令牌结构）；DESIGN-001 配色、DESIGN-003 框架"
Policy Version: "1.0"
---

# DESIGN-004 · 中文排版规范

> 实现真源：`refs/design/src/theme.css` 的 `@theme { --font-sans }` 与 `@layer base`。
> 字号阶梯见 `app-shell.md` §2（两者保持一致，改一处要同步另一处）。

## 0. 结论

默认字体为 **微软雅黑 UI（Microsoft YaHei UI）**，放在字体栈首位：

```css
@theme {
  --font-sans:
    "Microsoft YaHei UI", "Microsoft YaHei",                                   /* 默认：Windows 微软雅黑 UI */
    -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial,   /* 西文（非 Windows） */
    "PingFang SC", "Hiragino Sans GB",                                        /* macOS / iOS 中文 */
    "Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", "WenQuanYi Micro Hei", /* Linux */
    sans-serif,
    "Apple Color Emoji", "Segoe UI Emoji";
}
```

**为什么默认用微软雅黑 UI**：公司内部办公环境以 Windows 为主，微软雅黑 UI 是 Windows 专为界面优化的中文字体——字形舒展、中西文混排稳定、标点位置正确、无需下载任何字体包。非 Windows 机器自动回落（macOS/iOS → PingFang SC，Linux → Noto Sans CJK / 思源黑体），不会出现无衬线兜底字体。

**副作用与备选**：微软雅黑放在首位意味着**西文与数字也走微软雅黑**（其西文部分基于 Segoe 设计，可用但不如 Segoe UI 精细）。若希望西文仍走 Segoe UI，把 `"Segoe UI"` 一行移到 `"Microsoft YaHei UI"` 之前即可，其余不变。

**为什么不用 Web Font**：

| 问题 | 说明 |
|---|---|
| 包体 | 中文字体全字集 7~10MB（子集化也要 1~2MB），首屏加载不可接受 |
| 依赖 | 公司内网未必有字体 CDN；Demo 要能离线双击打开 |
| 收益低 | 微软雅黑 UI 已是 Windows 界面级中文字体，商用授权无忧 |

**可选增强**（本机已安装才生效，把字体名提到栈最前面即可，西文也会一起换）：

| 字体 | 授权 | 特点 |
|---|---|---|
| MiSans | 免费商用（小米） | 字重齐全、无衬线观感现代 |
| HarmonyOS Sans SC | 免费商用（华为） | 跨端统一，字形舒展 |
| Alibaba PuHuiTi 3.0 | 免费商用（阿里） | 偏电商/运营风格 |
| Source Han Sans SC / Noto Sans CJK SC | OFL 开源 | 思源黑体，Linux 与 Android 常见 |

> 若公司有统一品牌字体（如集团 VI 指定的思源黑体），把 `@font-face` + `--font-sans` 覆盖到品牌字体即可，其余排版规则不变。

### 字重映射提醒（微软雅黑特有）

微软雅黑 UI 实际只有 **Regular / Bold** 两个真实字重（Light 是独立家族名 `Microsoft YaHei UI Light`）。因此：

| CSS 字重 | 实际渲染 | 说明 |
|---|---|---|
| 400 `font-normal` | Regular | — |
| 500 `font-medium` | Regular | 与 400 视觉接近，层次靠颜色/底色补 |
| 600 `font-semibold` | Bold | 标题用它，靠真实 Bold 而非合成加粗（基础层 `font-synthesis: none`） |

若后续想恢复 500/600 的中间层次，只能换可变字重字体（MiSans / 思源黑体可变版）或 Web Font —— 这也是「不内嵌 Web Font」这条规则的代价，需要时登记 Open question 再议。

## 1. 字号阶梯（全站统一）

| 用途 | 字号 | Tailwind | 行高 |
|---|---|---|---|
| 页面标题 | 20px / 600 | `text-xl` | 1.4 |
| 卡片标题、菜单项、正文、输入框、按钮 | 16px | `text-base` | 1.6 |
| 面包屑、统计标签、列表次要信息、辅助说明 | 14px | `text-sm` | 1.6 |
| 分组标题、徽标、角标 | 12px | `text-xs` | 1.5 |
| 统计数值 | 24px / 600 | `text-2xl` | 1.3 |

正文行高已在基础层设 `body { line-height: 1.6 }`；使用 `text-*` 类的地方行高由 Tailwind 类自带，不受基础层影响。

## 2. 字重规则

中文字体的字重实现与西文不同——多数中文字体只有 **Regular / Bold** 两个真实字重，Light、Medium 多为可变字体或合成结果。因此：

| 场景 | 允许 | 禁止 |
|---|---|---|
| 正文 | `font-normal`（400） | — |
| 强调、菜单选中、卡片标题 | `font-medium`（500） | `font-light`（300）、`font-extralight`（200） |
| 页面标题 | `font-semibold`（600） | `font-bold`（700，中文过重且字面发糊） |

> 结论：**只用 400 / 500 / 600 三档**，全站不出现 200 / 300 / 700。

## 3. 斜体

中文没有真斜体，`font-style: italic` 会触发**伪斜体变形**（把字形倾斜拉伸），中文正文里非常难看。

- 规范：中文正文与标题**一律不用 `italic`**；需要强调时用 `font-medium` + 颜色或底色区分。
- 已在基础层加 `:lang(zh) { font-synthesis: none }`，避免合成字重/斜体；若浏览器不支持 `:lang(zh)` 选择器，规则依然安全（只是少一道保险）。

## 4. 字距与对齐

| 规则 | 说明 |
|---|---|
| 标题字距 | 中文标题可用 `tracking-tight`（-0.01em），最多一档；**禁止 `tracking-wide` / `tracking-wider`**（中文字面间距一大就散架） |
| 正文字距 | 不设，用默认 0 |
| 中西文间距 | **不要手动加空格**，浏览器会按 font fallback 自动插入中西文间距；手动加会出现双份空隙 |
| 对齐 | 中文正文默认左对齐；数字与英文表格列用 `tabular-nums` 对齐（如统计值、倒计时、进度百分比） |

## 5. 标点与换行

| 规则 | 说明 |
|---|---|
| 全角标点 | 中文语境用全角标点（，。！？：；），英文语境用半角；文案里不要混用 |
| 避头尾 | 浏览器默认已处理（行首禁则），**不要**自己用标点包裹或加空格规避 |
| 省略号 | 用 `……`（两个全角），不要用 `...` 三个半角 |
| 断行 | 中文按字符断行天然正常；长英文/URL 用 `break-words` 兜底，避免溢出 |
| 中英混排 | 数字与单位间不加空格（如「3.5 小时」写成「3.5 小时」保持中文习惯，**不加**额外空格）；英文缩写与中文之间同理不手动加空格 |

## 6. 可访问性

| 项 | 指标 |
|---|---|
| 正文对比度 | ≥ 4.5:1（`--muted-foreground` 在 `--background` 上需实测复核） |
| 大字（≥18px 或 ≥14px 粗体） | ≥ 3:1 |
| 深色侧栏上的白字 | 近白 + 深蓝底，对比度约 12:1，满足 AAA |
| 焦点环 | 键盘 `focus-visible` 必须可见，用 `--ring`，鼠标点击不显示 |
| 缩放 | 200% 浏览器缩放下布局不破、不出现横向滚动 |

## 7. 待确认

| ID | 问题 | 状态 |
|---|---|---|
| OQ-D13 | 公司是否有统一品牌字体 / VI 规范字体（若有则覆盖 `--font-sans`） | Open |
| OQ-D14 | Demo 是否允许引入 Web Font（若内网有字体 CDN 且接受首屏体积） | Open（当前按「不允许」设计） |

## 8. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v0.1 | 2026-11-26 | 初稿：中文优先字体栈、字号阶梯、字重/斜体/字距/标点规则、可访问性指标 |
| v0.2 | 2026-11-26 | 默认字体改为**微软雅黑 UI**（置于字体栈首位，西文与数字一并走微软雅黑；非 Windows 自动回落 PingFang SC / Noto Sans CJK）；新增微软雅黑字重映射提醒 |
