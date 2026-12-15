# 内部培训系统 Demo — 仓库目录与工程约定

> 版本：v1.2（从原 `TECH_STACK.md v0.7` 拆分）｜日期：2026-12-04
> v1.1 变更：工具链口径切换为 **GitHub Copilot 主力**；移除 `.claude/`，根级约定文件定为 `AGENTS.md`，展开 `.github/` 配置目录。
> v1.2 变更：新增 `docs/CODE_COMMENTS.md`（代码中文注释规则真源）及 WorkBuddy 常驻 Skill 的项目级落点。
> 职责：**只回答「东西放哪、工件怎么提交」**。库与版本见 `TECH_STACK.md`；分层与依赖方向见 `ARCHITECTURE.md`；文档导航见 `README.md`。
> 业务功能清单与验收口径见 `docs/TrainingSystemDemo要求.md`。

---

## 1. 仓库根目录

```text
repo/
├── .github/                  # GitHub Copilot 定制资产与 GitHub 平台适配（展开见 §1.1）
│   ├── copilot-instructions.md   # 仓库级指令；按目标 Copilot 表面核验发现与生效行为
│   ├── instructions/             # 路径级指令 *.instructions.md（applyTo frontmatter）
│   ├── agents/                   # SDLC 自定义 Agent 角色 <name>.md
│   ├── prompts/                  # 支持的 Copilot 表面上的快捷入口 *.prompt.md
│   ├── skills/                   # Agent Skills <name>/SKILL.md
│   ├── hooks/                    # 仅在目标表面明确支持且有需求时配置
│   ├── scripts/                  # 供 agents / skills / prompts 调用的脚本（非自动发现目录）
│   │   └── tests/                # 门禁脚本自测
│   ├── workflows/                # GitHub Actions 适配；不代表 CodeUp 当前启用
│   ├── ISSUE_TEMPLATE/           # GitHub Issue Forms 适配
│   ├── PULL_REQUEST_TEMPLATE.md  # GitHub PR 模板适配
│   └── CODEOWNERS                # GitHub 镜像；当前 CodeUp 使用根目录 CODEOWNERS
├── .codebuddy/               # WorkBuddy 桌面端项目级生效点（次要；skills/code-comments 已创建）
├── .workbuddy/               # WorkBuddy 项目数据；保留，不删除
├── AGENTS.md                 # 跨工具 agent 约定入口（已创建）
├── REVIEW.md                 # 平台无关的评审策略
├── README.md
├── .gitignore / .editorconfig / .env.example
├── specs/                    # AI Native SDLC 工作工件（根级）
│   ├── README.md             # 索引、命名规则、状态
│   ├── 000-project/          # 项目级索引域：open-questions.md
│   ├── 001-<slug>/
│   │   ├── intent.md
│   │   ├── spec.md
│   │   ├── plan.md
│   │   └── tasks.md
│   └── lessons/              # 事故复盘
├── evals/                    # 跨功能 SDLC / Copilot 配置回归用例
│   ├── README.md             # 手动运行入口、用例格式与证据约定
│   └── cases/                # 合成配置回归用例
├── docs/                     # 稳态文档
│   ├── README.md             # 文档导航、真源声明、开放问题
│   ├── TECH_STACK.md         # 选型与版本
│   ├── ARCHITECTURE.md       # 架构与边界
│   ├── CODE_COMMENTS.md      # 代码中文注释规则唯一真源
│   ├── PROJECT_STRUCTURE.md  # 本文件
│   ├── TrainingSystemDemo要求.md  # 业务功能与验收口径
│   ├── templates/            # SDLC 工件模板唯一真源
│   ├── policy/POLICY.md      # 项目级不可协商规则（已创建）
│   ├── adr/                  # 从 specs/ 蒸馏出的稳定决策
│   └── ops/                  # 运维文档：CODEUP-SETUP.md（服务器部署待定，暂不展开）
├── refs/                     # 外部/只读参考资料
│   └── design/               # UI 设计文档唯一真源（目录已建，文档按需导入）
├── apps/
│   ├── web/                  # React 19 + Vite
│   └── api/                  # .NET 10 解决方案
├── packages/                 # 仅当出现共享代码时再加入（shared types/ui/utils）
├── scripts/                  # build / dev / deploy 脚本
└── deploy/                   # 服务器部署配置待定，暂不展开
```

项目初始化在业务开发前建立完整的通用 SDLC 基线。Copilot 定制资产与托管/CI 平台适配分开管理；平台专属文件只有在适用范围明确时才生效。**不使用 `.claude/`**，根级约定文件用 `AGENTS.md`，不设 `CLAUDE.md`。

### 1.1 GitHub Copilot 配置与 SDLC 工件的对应

| 配置项 | 路径 | 用途 / 在 AI Native SDLC 中的角色 |
|---|---|---|
| 仓库级指令 | `.github/copilot-instructions.md` | 全局基线：指向 `docs/README.md` 与技术栈真源，声明工件链规则与验证要求 |
| 路径级指令 | `.github/instructions/*.instructions.md` | 用 `applyTo` 限定路径，如后端 / 前端 / 测试规范；生效行为按目标表面核验 |
| 跨工具约定 | `AGENTS.md`（仓库根） | 项目事实、命令与跨 Agent 约定；读取/继承行为按目标工具核验 |
| WorkBuddy 桌面端常驻规则 | `.codebuddy/skills/<name>/SKILL.md` | 项目级唯一对 WorkBuddy 桌面端生效的扩展点；当前承载代码注释规则 |
| 自定义 agent | `.github/agents/<name>.md` | 全流程角色边界；工具权限按目标 Copilot 表面核验 |
| Agent Skills | `.github/skills/<name>/SKILL.md` | 可复用流程规则的唯一真源；是否自动发现/加载取决于目标表面 |
| 提示词文件 | `.github/prompts/*.prompt.md` | 支持的 Copilot 表面的快捷入口，不作为唯一工作流入口 |
| Hooks | `.github/hooks/` | 仅在目标表面、事件和执行环境核验后按需配置 |
| 辅助脚本 | `.github/scripts/` | 被 agent / skill / prompt 调用的脚本；**Copilot 不自动发现此目录**，需显式引用 |
| 工件门禁脚本 | `.github/scripts/check-artifacts.ps1` | 对可机器判定的产物链、plan↔diff 和敏感信息模式作辅助检查；统一验证入口运行其自测；未命中不证明没有泄露 |
| 统一验证脚本 | `scripts/verify.ps1` | Agent 完成定义与 CI 共用；包含门禁脚本自测；`pwsh ./scripts/verify.ps1` 输出 `VERIFY OK` |
| GitHub Actions | `.github/workflows/verify.yml`、`artifact-gates.yml` | GitHub 平台适配；当前 CodeUp 仓库不执行这些 workflow |
| 配置回归 | `evals/` | 跨功能 SDLC / Copilot 配置的合成用例与运行说明；不存业务验收规则 |
| 不可协商规则 | `docs/policy/POLICY.md` | 项目级 C1–C6 与风险分级；已创建 |
| 代码注释规则 | `docs/CODE_COMMENTS.md` | 中文注释的唯一真源；各 Agent 入口只放指针，不复制正文 |
| 产物模板 | `docs/templates/` | intent / spec / plan / tasks / lesson 唯一真源 |

> 层级选择原则：全局约定进 `copilot-instructions.md`，路径约束进 `instructions/`，角色分工进 `agents/`，可复用流程进 `skills/`，一次性任务进 `prompts/`。避免同一规则在多处重复。

**目录边界**

- **应用放在 `apps/`，不设统一根级 `src/`**：`src/` 只作为单个应用内部的源码目录。Vite 的 `index.html` 必须在 `apps/web/` 根；.NET 的 `src/` + `tests/` 在 `apps/api/` 内。
- **`specs/` 放功能工件与复盘记录**：功能 intent/spec/plan/tasks、功能证据与 `lessons/` 放这里。跨功能的 Copilot/SDLC 配置 evals 放仓库根 `evals/`；它们不替代功能 spec、测试或验收证据。
- **工件链必须完整**：`specs/` 内每个功能一个 `001-<slug>` 形式的三位编号目录（与 `000-project` 对齐），编号只增不改；业务变更按 `intent.md → spec.md → plan.md → tasks.md` 推进，实施偏离计划时在同一变更中更新 `plan.md`。
- **UI 设计统一放 `refs/design/`**：页面/组件设计 Markdown 与截图资产集中管理，不放进各 `specs/001-<slug>/`。`spec.md` §7 只写引用路径 + 版本或 commit SHA，不复制设计内容；设计变更若影响验收标准，须回改 spec 并重走 G2。设计文件随使用它的 feature 分支提交，保证审计链完整。
- **工具目录边界**：主力工具链是 GitHub Copilot，Copilot 定制资产放 `.github/`，跨工具约定放根级 `AGENTS.md`；**不设 `.claude/` 与 `CLAUDE.md`**。GitHub Actions、Issue/PR 模板和 `.github/CODEOWNERS` 是 GitHub 平台适配；CodeUp 当前使用根 `CODEOWNERS`，具体边界见 `docs/ops/CODEUP-SETUP.md`。`.codebuddy/` 仅作为 WorkBuddy 桌面端的次要项目级生效点（已创建 `skills/code-comments`，其余按需）。团队共享规则提交进 Git，个人覆盖文件加入 `.gitignore`。`.workbuddy/` 是项目数据，不是临时缓存，不要删除。
- 若启用 pnpm workspace，在根加 `pnpm-workspace.yaml`，声明 `apps/*` 与 `packages/*`；当前只有 `apps/web` 时可不加。

---

## 2. 后端应用结构（DDD 四层）

```text
apps/api/
├── TrainingSystem.sln
├── src/
│   ├── TrainingSystem.Domain/          # 不依赖任何框架包
│   │   ├── Common/                     # Entity、ValueObject、IDomainEvent、仓储接口基类
│   │   └── {BoundedContext}/           # 限界上下文按需求文档划分，Demo 先落地 1–2 个
│   │       ├── Aggregates/             # 聚合根、实体
│   │       ├── ValueObjects/
│   │       ├── DomainEvents/
│   │       └── Repositories/           # 仓储接口（端口）
│   ├── TrainingSystem.Application/     # 只依赖 Domain
│   │   ├── {BoundedContext}/
│   │   │   ├── Commands/
│   │   │   ├── Queries/
│   │   │   ├── Dtos/
│   │   │   └── Validators/
│   │   ├── Abstractions/               # IUnitOfWork、ICurrentUser 等端口
│   │   └── DependencyInjection.cs
│   ├── TrainingSystem.Infrastructure/  # 依赖 Domain + Application abstractions
│   │   ├── Persistence/                # TrainingDbContext、Entity 配置、Migrations
│   │   ├── Repositories/               # 仓储实现
│   │   ├── Logging/                    # Serilog 配置扩展
│   │   └── Identity/                   # 密码哈希、当前用户实现
│   └── TrainingSystem.Api/             # 组合根（ASP.NET Core MVC），依赖以上三层
│       ├── Controllers/                # AuthController + 各业务 ContextController
│       ├── Middleware/                 # 异常处理、关联 ID、antiforgery
│       ├── wwwroot/app/                # 前端 build 产物（提交或 CI 生成）
│       ├── appsettings.json
│       └── Program.cs
└── tests/
    ├── TrainingSystem.Domain.Tests/
    └── TrainingSystem.Application.Tests/
```

依赖方向 `Api → Infrastructure → Application → Domain` 与各层职责见 `ARCHITECTURE.md` §2。

---

## 3. 前端应用结构（规划，随实施细化）

```text
apps/web/
├── index.html                # Vite 入口在应用根
├── vite.config.ts            # 配置见 TECH_STACK.md §3
├── package.json / pnpm-lock.yaml
├── tsconfig.json
├── src/
│   ├── main.tsx              # 应用入口、Router、ThemeProvider
│   ├── index.css             # Tailwind v4 + 主题令牌
│   ├── app/                  # 路由页面与布局
│   ├── components/ui/        # shadcn/ui 组件源码（可自由改）
│   ├── lib/                  # apiClient 等基础设施
│   ├── hooks/
│   └── types/api.ts          # API 响应类型集中定义
└── public/
```

路径别名 `@/* → ./src/*`；`base` 为 `/app/`。两者配置见 `TECH_STACK.md`。

---

## 4. 常用命令与版本管理

- 后端恢复和构建：在仓库根运行 `dotnet restore apps/api/TrainingSystem.sln` / `dotnet build apps/api/TrainingSystem.sln`；启动 API 使用 `dotnet run --project apps/api/src/TrainingSystem.Api --launch-profile https`。
- 前端（在 `apps/web/` 下）：`pnpm install` / `pnpm dev` / `pnpm build` / `pnpm lint`。
- 版本管理：锁文件（`pnpm-lock.yaml`、`packages.lock.json` 或固定 NuGet 版本）一并提交；不要使用浮动版本。
- 配置分层：`appsettings.json`（默认）→ `appsettings.{Environment}.json` → 环境变量。
- 分支：Demo 阶段 `main` + 功能分支即可；每个功能分支至少包含后端分层代码、前端页面与一次构建验证。
