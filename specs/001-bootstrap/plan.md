---
ID: "PLAN-001"
Feature: "001-bootstrap"
Status: "Approved"
Author: "really10（发起人；Copilot 代拟）"
Source Record: "specs/001-bootstrap/spec.md (SPEC-001)"
Upstream Commit: "20a7434121a89b031caa41d2c6f8c71eba9d1632"
Policy Version: "1.0"
Generation Prompt SHA: "N/A — 未使用仓库 Prompt/Skill"
---

# Plan: 前后端基础框架、本地登录与学员工作台

本计划基于已批准的 [SPEC-001](spec.md)，覆盖其全部 FR 与 AC。状态为 Approved；未经工程师及 Tech Lead 的 G3 批准，不生成新任务清单或实施代码。

**已有工具链工作**：提交 `0da89c0cc381a8e82b46a57c69940e081725eef2` 保存了仅针对 Node/pnpm 版本对齐的旧 PLAN-001、TASK-001 及其完成记录。本计划继承其已提交的版本基线和本地验证结论，不把该次批准或完成状态扩展为本计划的批准或整个 001 的完成。旧计划的上游 SHA 指向 Intent，旧任务未引用已提交的获批计划；两者是历史记录，不作为本次 G3 或新 Task 的审批链。当前 `tasks.md` 在新计划获批前仍是该工具链工作的历史清单，并非完整 001 的任务清单。

## 1. Files that change

以下为预期的手工维护路径；每项具体文件在任务拆分时细化。工具生成的 Migration 只通过 EF 工具生成，不手工编辑；`wwwroot/app/**` 只由构建生成，不手工修改。

| 文件或目录 | 变更理由与覆盖 |
|---|---|
| `apps/api/TrainingSystem.sln`、`apps/api/Directory.Build.props`、`apps/api/src/TrainingSystem.{Domain,Application,Infrastructure,Api}/` 各项目文件 | 建立四层项目、项目引用和统一编译设置；FR-001、AC-01。 |
| `.config/dotnet-tools.json` | 固定仓库本地 `dotnet-ef` 工具版本；FR-012、AC-13。 |
| `apps/api/src/TrainingSystem.Domain/` | 用户、角色、部门及其关系，仓储端口和业务不变量；FR-002、FR-007、FR-011–012，AC-02、07、12–13。 |
| `apps/api/src/TrainingSystem.Application/` | 登录与当前用户用例、仓储/事务/认证/日志端口和结果 DTO；仅引用 Domain，业务规则不依赖 HTTP 或第三方包；FR-002、FR-007、FR-011、FR-013–015。 |
| `apps/api/src/TrainingSystem.Infrastructure/` | EF SQL Server 配置、仓储与工作单元、密码哈希、初始化、审计和日志实现；FR-002、FR-011–013、AC-02、12–14。 |
| `apps/api/src/TrainingSystem.Infrastructure/Persistence/Migrations/` | 使用 EF 工具生成并提交 Migration 和快照；FR-012、AC-13。不得手写或手工修改生成内容。 |
| `refs/database/SeedData.sql`、`scripts/seed-local-data.ps1` | 以幂等 SQL 写入本地学员、Student 角色及部门；运行器从本机安全提示获取密码并用 `PasswordHasher` 生成哈希，凭据不进入文件或命令参数。 |
| `apps/api/src/TrainingSystem.Api/` | 组合根、Controller、FluentValidation 请求验证、Cookie / Antiforgery、策略、ProblemDetails、静态文件和本地化；FR-001–007、FR-010、FR-014–015。 |
| `apps/api/tests/TrainingSystem.Domain.Tests/`、`TrainingSystem.Application.Tests/`、`TrainingSystem.Infrastructure.Tests/`、`TrainingSystem.Api.Tests/` | 领域、Application、SQL Server 和 API 集成测试；AC-02–08、11–14、16。 |
| `apps/web/package.json`、`apps/web/pnpm-lock.yaml`、`apps/web/index.html`、`apps/web/vite.config.ts`、`apps/web/tsconfig*.json` 及 lint 配置 | 建立前端工程、锁定依赖、开发代理、同域构建路径和测试脚本；FR-001、AC-01。 |
| `apps/web/src/app/`、`apps/web/src/components/`、`apps/web/src/index.css` | 登录、路由守卫、静态工作台、框架、主题和错误兜底；FR-003、FR-006–009、FR-014，AC-03–04、08–10、15–16。 |
| `apps/web/src/lib/`、`apps/web/src/hooks/`、`apps/web/src/types/api.ts` | API 客户端、Cookie/XSRF 调用、当前用户和角色状态；FR-004–007、FR-010，AC-04–08、11。 |
| `apps/web/src/**/*.test.ts`、`apps/web/src/**/*.test.tsx`、`apps/web/tests/` | 表单、路由及框架自动化测试，浏览器高风险链路；AC-03–10、15–16。 |
| `.github/instructions/backend.instructions.md`、`docs/TECH_STACK.md` | 将 FluentValidation 定位于 API 层、移除 MediatR 选型；保留 Application 只依赖 Domain，见 OQ-010。 |
| `.github/instructions/frontend.instructions.md`、`docs/ARCHITECTURE.md` | 将回跳示例统一为已批准 Spec 的 `redirect`，保留安全目标校验；见 OQ-011。 |
| `docs/PROJECT_STRUCTURE.md`、`AGENTS.md` | 若实际项目及验证命令与现有说明不一致，同步本地开发与测试命令；不增加部署配置。 |
| `specs/001-bootstrap/tasks.md`、`specs/001-bootstrap/plan.md` | G3 后按本计划生成完整任务，保留历史引用；实施偏离时更新 Deviation log。 |

## 2. Technical context

### 基线与历史

- 运行时及库版本以 [技术栈](../../docs/TECH_STACK.md) 为真源；分层、认证和 SQL Server 边界以[架构](../../docs/ARCHITECTURE.md)为准。
- 工具链对齐工作按提交 `0da89c0cc381a8e82b46a57c69940e081725eef2` 继承：本机 Node/pnpm 与版本基线一致，工作流及未来 CodeUp 说明已同步；本期不启用云效 Flow。旧任务的 `[x]` 仅证明旧清单中的工具链工作，不证明前后端应用已构建或 AC-01 已通过。
- 本次计划编写时已检查本机 .NET 10 SDK、Node、pnpm 和运行中的本地 SQL Server 服务；`dotnet ef` 不在 PATH。SQL Server 具体连接、兼容级别和建库权限尚未验证，不能据此声称数据库已就绪。
- 环境只针对本地开发；连接串和种子密码由用户在本机私密配置，不进入仓库、终端参数、日志或对话。数据库变更须在 G3 批准后由用户确认目标实例及数据库，测试仅使用隔离库。

### 新增直接依赖（须随本计划经 Tech Lead 批准）

只列本计划允许的直接依赖；传递依赖由包管理器锁定。具体版本选择技术栈规定的版本及兼容的稳定版本，写入固定版本清单和锁文件，不使用浮动版本。任何额外直接依赖或选型变化须先更新计划并经批准。

| 范围 | 直接依赖 | 用途 |
|---|---|---|
| 后端 Infrastructure | `Microsoft.EntityFrameworkCore.SqlServer`、`Microsoft.EntityFrameworkCore.Design`、`Serilog`；框架引用 `Microsoft.AspNetCore.App`；.NET 本地工具 `dotnet-ef` | SQL Server、生成 Migration、日志适配和密码哈希；EF 版本遵循技术栈。 |
| 后端 Api | `FluentValidation`、`Microsoft.AspNetCore.OpenApi`、`Serilog.AspNetCore`、`Serilog.Sinks.Console`、`Serilog.Sinks.File` | API 请求验证、OpenAPI、结构化控制台和滚动文件日志。 |
| 后端测试 | `Microsoft.NET.Test.Sdk`、`xunit`、`xunit.runner.visualstudio`、`Microsoft.AspNetCore.Mvc.Testing` | xUnit 测试及 API 集成宿主。 |
| 前端运行 | `react`、`react-dom`、`react-router`、`@base-ui/react`、`lucide-react`、`class-variance-authority`、`clsx`、`tailwind-merge` | 已选 React、路由、Base UI 原语、图标和 shadcn 样式组合。 |
| 前端构建与规范 | `vite`、`@vitejs/plugin-react`、`typescript`、`@types/node`、`@types/react`、`@types/react-dom`、`tailwindcss`、`@tailwindcss/vite`、`tw-animate-css`、`eslint`、`@eslint/js`、`typescript-eslint`、`eslint-plugin-react-hooks`、`eslint-plugin-react-refresh`、`globals`、`prettier` | Vite、类型、Tailwind 及 lint/格式检查。 |
| 前端测试 | `vitest`、`jsdom`、`@testing-library/react`、`@testing-library/dom`、`@testing-library/user-event`、`@testing-library/jest-dom`、`@playwright/test` | 组件/交互测试和本地浏览器端到端测试。 |

不引入 MediatR、EF InMemory、SQLite、SSO provider 或其他未列依赖。Application 只引用 Domain；FluentValidation 在 API 层验证请求，Application / Domain 用普通代码守护跨入口业务不变量，不将 HTTP 或验证框架类型传入内层。

### 设计要点

1. **数据**：使用用户、角色、部门、用户角色及用户部门关联；部门可有父级。用户名唯一，长度最多 64；显示名、部门名及角色码显式配置长度和索引。以稳定内部 ID 关联；只有学员角色有实际种子。根据批准的具体字段、关系和约束由 EF 工具生成 Migration；先在隔离 SQL Server 测试库验证，再由使用者确认本地目标。
2. **初始化**：单独的本地初始化入口从本机私密提示或私密配置读取合规密码，通过 `PasswordHasher` 创建 `student1`；账号已存在时不修改密码。避免命令行明文、持久配置、日志及测试数据中的凭据。初始化和 Migration 不在应用启动时无条件执行。
3. **认证及防伪**：实现 SPEC-001 §5–6 的 Cookie、票据、401/403 及 `X-XSRF-TOKEN` 契约；匿名登录前获取令牌，登录改变认证上下文后刷新令牌。对登录失败返回统一错误，退出仅在服务端确认成功后清理身份缓存。回跳使用 `redirect`，只允许经规范化的安全应用内路径。
4. **授权与 SSO**：服务端提供 `student` 策略，前端基于同一 `/api/auth/me` 角色口径过滤；使用合成测试身份验证无权限分支。只保留外部身份认证端口，不提供具体 provider 或伪装成可用的登录流程。
5. **仓储与事务**：领域仓储端口和 Application 工作单元端口通过 Infrastructure 实现；按实际用户及部门查询提供增删改查、过滤、分页和排序，不暴露 EF 类型给内层。事务在真实 SQL Server 隔离库中验证完整提交及失败回滚，不增加业务列表或表单示例。
6. **错误、日志与本地化**：统一成功响应与 ProblemDetails；防止堆栈、凭据和个人信息泄露。操作和审计事件仅写 SPEC-001 白名单，覆盖成功及失败；排查自动请求日志、异常序列化和其他 sink 的泄露。按日滚动并按日期保留 15 天，测试跨日及缺档情形；清理只针对应用专用日志目录中的已识别滚动文件。简体中文资源集中管理，保留扩展接口。
7. **前端**：按已批准设计实现登录和应用框架；本期业务数据均为清晰标注的静态示例，未实现入口提示暂不可用。实现主题、侧栏、404、ErrorBoundary、当前用户失败重试和安全回跳。浏览器测试覆盖登录、过期、退出、防伪和关键页面状态。
8. **依赖与验证**：不在计划草稿阶段安装包或创建项目。G3 后由包管理器创建清单和锁文件；前端测试、SQL Server 集成与浏览器测试均需显式执行，不能仅依赖会打印 `[SKIP]` 的统一脚本。

## 3. Order of work

1. 完成本计划 G3 审核并提交；随后根据该提交生成完整 Task 草稿，将旧工具链 T001–T005 作为历史记录引用，而非重复声明整个 001 已完成。
2. 同步 OQ-010、OQ-011 涉及的技术栈、路径规范和架构示例；建立四层项目、前端工程、固定依赖及测试工程。Domain / Application 不引用外层。
3. 先为认证、角色与数据规则编写测试并确认预期失败；再实现实体、用例、仓储和工作单元。由 EF 工具生成 Migration，在隔离库验证后才由用户确认本地库操作。
4. 先编写 API 安全及契约测试，再实现请求验证、登录、当前用户、退出、Cookie、防伪、角色策略、统一响应和审计；验证安全测试矩阵。
5. 先编写前端表单、守卫和路由测试，再实现登录、框架与静态工作台；接通真实当前用户 API，不接入业务数据。人工对照设计及无障碍要求。
6. 运行所有测试、SQL Server 集成、浏览器测试、lint/build 和统一验证；记录原始输出、测试库隔离证明及 `[SKIP]`。提交草稿 PR，等待人工审核。

## 4. Risks

- **高风险认证/授权**：Cookie 生命周期、防伪校验时机、外部回跳、未认证和无权限分支均须按 SPEC-001 矩阵验证；不得以 UI 隐藏替代授权。
- **高风险 Migration/数据库**：禁止未经确认操作实际库；隔离库测试不证明目标库已迁移。迁移与种子分别执行，失败停止；回滚方案先检查影响，由用户确认，不自动删除现有库或数据。
- **敏感信息**：请求/异常/日志 sink、测试数据和进程参数均可能泄露凭据或个人信息；只使用随机合成输入并禁止输出。不可因审计需求记录账号或 IP。
- **生命周期和日志留存**：固定 30 天 Cookie 不得受默认滑动续期影响；文件个数限制不等于按日期保留，必须验证跨日与缺档。
- **版本兼容**：工具链元数据和历史记录不等于应用构建通过；首次安装时验证固定版本、锁文件与构建。未经批准不得替换基线或追加依赖。
- **测试环境**：本机尚未验证数据库权限且缺少 `dotnet ef`；安装工具及连接目标库均须在 G3 后按计划执行。浏览器驱动与 SQL Server 集成不可用时如实阻塞相关 AC。

## 5. Proof

| AC | 验证方式 | 测试名 / 命令 |
|---|---|---|
| AC-01 | 四层引用、同域构建及本地启动 | `dotnet build apps/api/TrainingSystem.sln`；`pnpm --dir apps/web build`；人工访问本地 HTTPS。 |
| AC-02、AC-03、AC-04 | Application / API / 前端自动化及本地私密初始化 | `dotnet test apps/api/TrainingSystem.sln`；`pnpm --dir apps/web test`；检查哈希、重复初始化、校验和统一错误。 |
| AC-05、AC-06、AC-07 | API 集成及浏览器安全测试 | `dotnet test apps/api/TrainingSystem.sln`；`pnpm --dir apps/web test:e2e`；覆盖票据时钟、防伪及 401/403。 |
| AC-08、AC-09、AC-10 | 前端与浏览器 | `pnpm --dir apps/web test`；`pnpm --dir apps/web test:e2e`；人工核对回跳、退出、静态示例、404 和错误兜底。 |
| AC-11 | API 集成 | `dotnet test apps/api/TrainingSystem.sln`；检查响应结构及敏感信息泄漏。 |
| AC-12、AC-13 | 隔离 SQL Server 集成 | `dotnet test apps/api/TrainingSystem.sln` 中的 SQL Server 集成测试；真实提交/回滚与空库 Migration，不对现有库做清理。 |
| AC-14 | 日志单元/集成 | `dotnet test apps/api/TrainingSystem.sln`；合成事件、白名单、跨日及 15 天留存。 |
| AC-15、AC-16 | 前端自动化、人工及架构检查 | `pnpm --dir apps/web test`；键盘及对比度检查，验证资源扩展及无具体外部身份源。 |
| 全部 | 完成定义 | `pnpm --dir apps/web lint`；`pwsh ./scripts/verify.ps1`，保存完整输出并检查 `[SKIP]`；单独运行上列前端和浏览器测试。 |

上表测试脚本和项目在 G3 后创建；若测试环境不可用或命令跳过，记录为未通过/未验证，不用 `VERIFY OK` 替代该证据。

## 6. Policy check

| 条款 | PASS / N/A / CONFLICT | 理由 |
|---|---|---|
| C1 | PASS（草稿阶段） | 引用已提交 Approved Spec；本计划仍待 G3，不生成新 Task 或代码。 |
| C2 | PASS（计划） | 测试先行、同 PR，列出 AC 对应验证与原始输出；尚未实施或宣称验证通过。 |
| C3 | PASS（计划） | 四层方向、纯 Domain、Application 只引用 Domain、Cookie + Antiforgery、SQL Server 基线与工具生成 Migration。 |
| C4 | PASS（计划） | 本地私密提供凭据，安全事件按白名单，测试使用合成且不输出敏感内容。 |
| C5 | PASS（草稿阶段） | G2 记录见上游提交；G3、G5 及高风险复核仍待人工履行。 |
| C6 | PASS（计划） | 直接依赖列于 §2，待 Tech Lead 批准；偏离记录在 §9；不创建服务器部署配置。 |

## 7. Open questions

- OQ-001：服务器部署待定；不进入本次本地开发计划或验收。
- OQ-002：完整 Demo 范围和后续切片仍待 PO 确认；001 范围按已批准 SPEC-001，不将静态工作台视为完整业务交付。
- OQ-010、OQ-011：提出者已选择技术口径；相应规范同步和依赖选择须在 G3 由 Tech Lead 审核。
- 本地 SQL Server 目标、权限和兼容级别须在执行 Migration 前由使用者确认；不可因本计划而自动修改现有数据库。

## 8. Complexity tracking

| 偏离原则 | 为何必要 | 为何拒绝更简单方案 |
|---|---|---|
| SQL Server 隔离集成测试 | 事务与 Migration 属高风险，需验证真实 provider 和数据库行为。 | InMemory / SQLite 不能证明 SQL Server 事务、类型及 Migration 行为。 |
| API 边界验证与内层不变量分离 | 遵循 Application 只依赖 Domain，同时保护非 HTTP 调用路径。 | 只验证 API 会允许其他入口绕过业务不变量。 |
| 浏览器端到端测试 | Cookie、防伪、回跳及退出涉及真实浏览器行为。 | 仅用组件 mock 或 API 测试无法覆盖整条链路。 |

## 9. Deviation log

| 日期 | 偏离点 | 原因 | 批准人 |
|---|---|---|---|
| N/A | 暂无本计划实施偏离 | 审批通过 | Jason |
| 2026-11-27 | 窄屏（视口 < 768px）侧栏采用覆盖式 288px 抽屉，主内容保持全宽 | 390×844 人工检查发现常驻 288px 侧栏令主内容仅剩 87px；用户明确选择 overlay-drawer，并确认将行为纳入 AC-09；设计和验收同步更新于 DESIGN-003 v0.14 / SPEC-001 AC-09 | 用户决策记录于当前会话；PR 待审 |
| 2026-11-27 | 增加本地幂等 SeedData SQL 与交互式执行脚本 | 用户要求在 `TrainingDB` 建立 student1、Student 角色及数字创新研究中心；密码仅在本地提示中输入并由 `PasswordHasher` 生成，SQL 文件不包含明文或固定哈希 | 用户请求记录于当前会话；PR 待审 |

旧工具链计划中「暂不启用云效 Flow」的历史裁决保留于提交 `0da89c0cc381a8e82b46a57c69940e081725eef2`；不作为本计划实施偏离或本计划的批准记录。

## Approval

- 批准人：工程师: Kimi Yang & Tech Lead: Jason Cen · 日期：2026-11-27
