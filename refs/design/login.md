---
ID: "DESIGN-002"
Feature: "登录页（需求 B1）"
Status: "Approved"
Author: "UI 设计（Agent 起草，PO: Kimi Yang 已确认）"
Source Record: "docs/TrainingSystemDemo要求.md §1.3 B1、§6.4；DESIGN-001 配色方案 A；参考稿 C:/Users/YangXi/Downloads/login/code.html"
Policy Version: "1.0"
---

# DESIGN-002 · 登录页

> 原型：`refs/design/login.html`（可交互：字段校验 → 提交中 → 失败提示、密码显隐、登录方式切换、主题切换）
> 配色：DESIGN-001 方案 A · 石墨蓝。**本文不重复令牌值**，只引用 `refs/design/src/theme.css`。
> 2026-11-26 裁决：原型保留为已提交的视觉参考，记住我默认值、锁定提示及 SSO 文案尚未同步；001 实现以本文和 OQ-008 为准。

## 0. 范围

| 项 | 内容 |
|---|---|
| 覆盖需求 | `docs/TrainingSystemDemo要求.md` §1.3 **B1 登录页**（账号密码登录、表单校验、错误提示）、§6.4（表单校验、交互反馈） |
| 关联 | B2 路由守卫（本页负责读 `?redirect=` 并在成功后回跳，守卫逻辑见路由层） |
| 参考稿 | `C:/Users/YangXi/Downloads/login/code.html`（左右分栏 + Tailwind CDN 硬编码色）——**只借布局与信息结构**，配色与字号改用本项目令牌体系 |
| 不含 | SSO 身份源接入（仅预留扩展点）、注册、找回密码完整流程、密码强度规则、验证码 |
| 版式决策 | **左品牌区 + 右表单区双栏**（2026-11-26 用户确认，替换原「居中单卡」） |

## 1. 版式

```text
┌──────────────────────────────┬────────────────────────────────────────┐
│ 背景：深蓝→深靛渐变 + 28px   │  底色 --card（浅色=白 / 暗色=深灰卡）   │
│ 网格点阵 + 3 处 80px 模糊光晕 │                                        │
│                              │   [锁图标 44×44 主色 10% 底]            │
│ [Logo 44] 企业培训中心 ENTER │   欢迎登录企业培训中心       30px/700   │
│        面向研发团队的内部学习 │   使用本地账号密码登录                  │
│                              │                                        │
│ 夯实工程能力，                │   ┌ 账号密码登录 ┬ 企业微信 ┐           │
│ 驱动 AI 时代的人才跃迁  ←渐变 │   └──────────────┴─────────┘           │
│                              │   登录账号        支持内部邮箱前缀        │
│ 面向研发与产品团队……           │   [🞉 请输入账号            ]          │
│                              │   登录密码                   忘记密码？   │
│ [30+ 精品技术课程]            │   [🔒 请输入您的账号密码       👁]      │
│ [AI 辅助编码实战考核]         │   ☐ 在此工作站记住我（30 天免密）       │
│ [研发全链路技能矩阵]           │   [      立即登录  →      ]            │
│                              │   🛡 内部账号由人力资源及技术学院……      │
│ 课程内容由……共同建设           │   ─────────────────────────            │
│                              │   © 2026 企业培训中心 · 内部研发体系保障  │
└──────────────────────────────┴────────────────────────────────────────┘
   56%（xl 58%）                        44%
```

**断点**：≥1024px（`lg`）显示左右分栏；<1024px 只显示右侧表单区，并在表单顶部显示移动端品牌标识（Logo + 名称）。

**布局要点**：左侧品牌面板**固定深色**（与深色侧栏同一思路），两种主题下都不反色；右侧表单区跟随主题。

## 2. 左侧品牌区

| 元素 | 规格 | 说明 |
|---|---|---|
| 面板宽度 | 56%（`xl` 58%） | `lg:w-[56%] xl:w-[58%]` |
| 面板内边距 | 40px（`xl` 56px） | `p-10 xl:p-14` |
| 背景渐变 | 135°，`oklch(0.15 0.035 262)` → `oklch(0.2 0.055 266)` → `oklch(0.26 0.085 272)` | 令牌 `--brand-panel-gradient` |
| 网格点阵 | 白 12% 点阵，间距 28px，整体 opacity 20% | 令牌 `--brand-grid-pattern` / `--brand-grid-size` |
| 光晕 | 三处：蓝（左上 384px）、靛（右侧中部 480px）、青（左下 320px），`blur(80px)` | 令牌 `--brand-glow-blue/indigo/cyan` + 工具类 `.blur-brand` |
| Logo 方块 | 44×44，圆角 12，品牌渐变底 + 白 20% 描边 + 蓝色投影 | 令牌 `--brand-logo-gradient` |
| 品牌名 | 20px / 700 | `text-xl font-bold tracking-tight` |
| Enterprise 徽章 | 12px 大写，蓝 20% 底 + 蓝 40% 边 + 蓝 300 字 | `rounded-full border border-blue-400/30 bg-blue-500/20 px-2 py-0.5` |
| 品牌副标题 | 14px，`--slate-400` | `text-sm text-slate-400` |
| 主标题 | 36px（`xl` 48px）/ 800，第二行用品牌渐变文字 | `text-4xl xl:text-5xl font-extrabold` + `.bg-brand-title-gradient` |
| 描述 | 16px，行高 1.7，`--slate-300` | `text-base leading-relaxed text-slate-300` |
| 特性标签 | 白 5% 底 + 白 10% 边 + 圆角 8，14px/600，图标 16 | `rounded-lg border border-white/10 bg-white/5 px-4 py-2.5` |
| 底部说明 | 12px，`--slate-400` | — |

**文案口径**（软件公司内部培训）：

| 位置 | 文案 |
|---|---|
| 品牌名 | 企业培训中心（+ `Enterprise` 徽章） |
| 副标题 | 面向研发团队的内部学习与认证平台 |
| 主标题 | 夯实工程能力，**驱动 AI 时代的人才跃迁**（第二行渐变） |
| 描述 | 面向研发与产品团队，覆盖信息安全、软件工程与 AI 开发三条主线，通过课程学习、实战沙箱与在线考核，加速核心岗位能力成长。 |
| 特性标签 | 30+ 精品技术课程 / AI 辅助编码实战考核 / 研发全链路技能矩阵 |
| 底部 | 课程内容由信息安全、平台研发与 AI 工程团队共同建设，随季度迭代更新。 |

> 品牌区配色是**全局固定的**，不随配色方案变化；`color-schemes.html` 的登录预览只展示右侧表单区。

## 3. 右侧表单区

| 元素 | 规格 | Tailwind |
|---|---|---|
| 区域底色 | `--card`；内边距 40px（`sm` 48 / `lg` 64） | `bg-card px-6 py-10 sm:px-12 lg:px-16` |
| 内容宽度 | 460px，垂直水平居中，块间距 24px | `mx-auto w-full max-w-[460px] space-y-6` |
| 移动端标识 | lg 以下显示：Logo 36×36 + 名称 16px/700 | `lg:hidden` |
| 锁图标方块 | 44×44，圆角 12，主色 10% 底 + 主色 20% 边 | `size-11 rounded-xl border border-primary/20 bg-primary/10 text-primary` |
| 主标题 | 30px / 700 | `text-3xl font-bold tracking-tight` |
| 副标题 | 16px muted | `text-base text-muted-foreground` |
| 登录方式 Tab | 槽 `--muted`，圆角 8，内边距 4；按钮高 36，文字 14px/500，选中态 `--card` + 阴影 | `flex rounded-lg bg-muted p-1 text-sm font-medium` |
| 表单块间距 | 16px | `space-y-4` |
| 字段标签行 | 标签 14px/600 + 右侧辅助说明 12px muted | `flex items-center justify-between` |
| 输入框 | 高 44，圆角 6，描边 `--input`，左内边距 36（图标 16 + 间距 8 + 12），文字 16 | `h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 text-base` |
| 密码显隐 | 右侧图标 16，命中区贯穿输入框高度 | `absolute inset-y-0 right-0 flex items-center pr-3` |
| 记住我 | 复选框 16×16（`accent-primary`）+ 文字 14px/500 muted | `size-4 rounded border-input accent-primary` |
| 主按钮 | 高 44，圆角 8，16px/600，主色 + 主色投影 + 右侧箭头；hover 降透明度 | `h-11 rounded-lg bg-primary text-base font-semibold shadow-md shadow-primary/20` |
| 安全提示 | 主色 5% 底 + 主色 15% 边，圆角 8，内边距 12，12px | `rounded-lg border border-primary/15 bg-primary/5 p-3` |
| 版权 | 上边框，12px muted 居中 | `border-t border-border pt-4 text-center text-xs` |

## 4. 表单字段与校验

| 字段 | 控件 | 规则 | 错误文案（定位到字段下方） |
|---|---|---|---|
| 登录账号 | `Input`（text） | 必填；≤64 字符；`autocomplete="username"`；支持内部邮箱前缀 | `请输入账号` |
| 登录密码 | `Input`（password） | 必填；≥6 位；`autocomplete="current-password"` | `请输入密码` / `密码至少 6 位` |
| 记住我 | `Checkbox` | 默认不勾选；勾选使用 30 天固定有效期的持久 Cookie，不自动续期；未勾选使用浏览器会话 Cookie | — |

规则：
1. **失焦不报错**，只在提交时校验；输入过程中实时清除该字段的错误与顶部提示。
2. 提交时若有错误 → 聚焦**第一个**错误字段，错误文案紧贴该字段下方（B1「错误提示定位到字段」）。
3. 密码可见性切换不改变校验状态。

## 5. 状态清单

| 状态 | 表现 | 触发 |
|---|---|---|
| 默认 | 品牌区 + 表单区完整渲染 | 进入页面 |
| 字段错误 | 对应输入框描边变 `--destructive`，下方 14px 红字 | 提交时校验不通过 |
| 提交中 | 按钮内 16px spinner（`animate-spin`）+ 文案「登录中…」，箭头图标隐藏，按钮禁用 | 校验通过后发起请求 |
| 登录失败 | 表单区顶部红色提示条：**标题**「账号或密码不正确」+ **说明**「请确认账号是否正确，或联系人力资源部重置密码」 | 接口返回 401/失败 |
| SSO 占位 | 切到「企业微信」Tab：隐藏表单，显示占位卡（图标 + 「企业微信登录暂未接入」+ 说明） | 点击「企业微信」Tab |
| 加载中 | 页面级不需要（首屏无数据请求） | — |

**失败文案口径（2026-11-26 用户确认）**：不区分「账号不存在」与「密码错误」，统一「账号或密码不正确」，避免账号枚举。

> 本期不实现连续登录失败锁定，不展示相关锁定承诺；「忘记密码」仅提供未实现提示。企业微信入口保留占位提示，不暗示 SSO / LDAP 已接入。

## 6. 组件映射（shadcn/ui · Base UI）

| 设计元素 | shadcn 组件 | 备注 |
|---|---|---|
| 表单字段 | `Field` + `Input` + `Label` | shadcn `Field` 同时支持 React Hook Form 与 Zod |
| 复选框 | `Checkbox`（Base UI） | 原型用原生 input + `accent-primary`，实现时换组件统一视觉 |
| 按钮 | `Button`（`variant="default"` / `size="lg"`） | 提交中状态用 `Loader2` 图标旋转 |
| 登录方式切换 | `Tabs`（Base UI 版） | 企微 Tab 内容为占位卡 |
| 密码显隐 | `Button variant="ghost" size="icon"` | — |
| 失败提示 | `Alert variant="destructive"` 或自绘 `div` | 自绘以控制底色透明度 |
| 左侧品牌区 | 自绘 `section` + CSS 令牌 | 渐变/网格/光晕不属于语义色，用 `.bg-brand-*` 工具类承载 |
| 图标 | `lucide-react` | 16px / `stroke-width=2` |

## 7. React 落地要点

```text
app/
└── routes/
    └── login.tsx            // /login?redirect=/xxx
components/
├── auth/login-form.tsx     // RHF + zodResolver，字段级错误
├── auth/auth-tabs.tsx      // 账号密码 / 企业微信（SSO 占位）
└── auth/brand-panel.tsx    // 左侧品牌区（渐变 + 网格 + 光晕）
lib/
└── api-client.ts           // credentials:'include'，登录成功后由后端下发 Cookie
```

- 令牌落地：把 `src/theme.css` 的 `@theme inline` 段 + `@theme { --font-sans }` + `@layer utilities` 品牌工具类 + 对应 `.scheme-a` 令牌块搬进 `apps/web/src/index.css`。
- 成功后跳转：`const to = searchParams.get('redirect') ?? '/dashboard'`（B2 回跳）。
- 登出后清 localStorage / React Query 缓存由全局登出逻辑处理，本页不负责。

## 8. 验收对照

| 需求条目 | 本设计如何满足 | 验证方式 |
|---|---|---|
| B1 账号密码登录 | §3 表单区 + §4 字段 | 手动：输入账号密码可提交 |
| B1 表单校验（必填、长度） | §4 规则表 | 单测：`账号空` / `密码 <6 位` 两个用例 |
| B1 错误提示定位到字段 | §4 规则 2 + §5 字段错误态 | 手动：空提交后看红字位置 |
| B1 账号错误给明确文案（非「系统异常」） | §5 登录失败态，文案已定稿 | 手动/接口测试：401 → 顶部提示条 |
| §6.4 表单校验与错误提示位置 | §4 | 同上 |
| §6.4 提交有 loading 与成功/失败提示 | §5 提交中 + 失败提示条 | 手动：提交后按钮出现 spinner |
| B2 登录后回跳 | §7 `redirect` 参数 | 手动：未登录访问内页 → 登录后回原页 |

## 9. 未决项

| ID | 问题 | 状态 |
|---|---|---|
| OQ-D6 | 连续失败次数锁定策略是否落地（后端能力 + 口径） | Resolved —— 本期不实现锁定，不展示锁定提示（2026-11-26） |
| OQ-D7 | 「忘记密码」本期是否做页面（Demo 无后端） | Resolved —— 本期仅提供未实现提示，不做找回流程（2026-11-26） |
| OQ-D8 | 是否有企业 Logo / 统一品牌色（Logo 当前为多层图形占位） | 本期沿用设计稿占位；正式品牌资产后续确认（2026-11-26） |
| OQ-D15 | 品牌区大标题与描述文案是否需要品牌/市场侧确认 | 本期沿用设计稿占位；正式文案后续确认（2026-11-26） |

## 10. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v0.1 | 2026-11-26 | 初稿：居中单卡版式、尺寸规格、校验规则、四种状态、组件映射 |
| v0.2 | 2026-11-26 | 按反馈调整：字号上调一档（标题 20、正文 16、辅助 14、错误提示 14），控件高度不变 |
| v0.3 | 2026-11-26 | **按参考稿重做布局**：改为左品牌区 + 右表单区双栏；新增品牌区令牌（`--brand-*`）与 `.bg-brand-*` 工具类；字号按参考再放大一号（主标题 30、输入 16、标签 14）；新增「企业微信」登录方式 Tab（SSO 占位）；文案改软件公司内部培训口径 |
| v0.4 | 2026-11-26 | 裁决记住我默认值与固定有效期、取消本期锁定、明确找回密码与 SSO 占位；已提交 HTML 原型尚未同步 |
