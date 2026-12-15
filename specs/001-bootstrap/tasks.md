---
ID: "TASK-001"
Feature: "001-bootstrap"
Status: "In Progress"
Author: "really10（发起人；Copilot 代拟）"
Source Record: "specs/001-bootstrap/plan.md (PLAN-001)"
Upstream Commit: "e3d48d21b472d0a53f065749bfb3ed0ec93aaad2"
Policy Version: "1.0"
Evidence Basis: "权威需求 | 当前实现 | 观察 | 已知差异 | 待确认"
Generation Prompt SHA: "N/A — 未使用仓库 Prompt/Skill"
---

# Tasks: 前后端基础框架、本地登录与学员工作台

**Input**: [SPEC-001](spec.md) / [PLAN-001](plan.md)

**Prerequisites**: PLAN-001 已批准并提交；本清单已进入 In Progress，下列未勾选任务尚未完成。

**历史记录**：旧 T001–T005 仅记录工具链对齐，内容和完成状态保留在提交 `0da89c0cc381a8e82b46a57c69940e081725eef2`。不把旧清单的完成状态用于本清单或整个 AC-01；新任务从 T006 编号。

**约束**：只使用计划中列出的直接依赖。测试使用合成数据与运行时生成的凭据，不将凭据、连接串或个人信息写入文件、命令参数、日志和测试输出。Migration 及其快照由工具生成，不手工编辑；前端构建产物不手工编辑。用户已授权通过 Windows Integrated Authentication 在本机默认 SQL Server 2019 实例创建 `TrainingDB`，现已创建且状态为 ONLINE、兼容级别 150，仅供本期开发和测试。未经额外确认，不删除、重建或改动已有数据库，不对其他目标库执行 Migration 或种子初始化。

**Format**: `[ID] [Story] 描述（Files / Covers / Acceptance / Verify / Depends）`。路径是计划内的预期位置；依赖中的任务须先完成，同文件或存在依赖的任务不并行。

## Phase 1: Setup

- [x] T006 同步已裁决的技术和路由规范（Files: `docs/TECH_STACK.md`, `docs/ARCHITECTURE.md`, `.github/instructions/backend.instructions.md`, `.github/instructions/frontend.instructions.md`；Covers: FR-001, FR-006；Acceptance: API 层使用 FluentValidation、Application 只依赖 Domain、不引入 MediatR；回跳示例统一为 `redirect` 且保留站内校验；Verify: 检查四处文档无遗留 MediatR / `returnUrl`，并确认 `/app` 前缀剥离；Depends: —）
- [x] T007 建立后端四层和测试项目（Files: `apps/api/TrainingSystem.sln`, `apps/api/Directory.Build.props`, `apps/api/src/TrainingSystem.Domain/TrainingSystem.Domain.csproj`, `apps/api/src/TrainingSystem.Application/TrainingSystem.Application.csproj`, `apps/api/src/TrainingSystem.Infrastructure/TrainingSystem.Infrastructure.csproj`, `apps/api/src/TrainingSystem.Api/TrainingSystem.Api.csproj`, `apps/api/tests/TrainingSystem.Domain.Tests/TrainingSystem.Domain.Tests.csproj`, `apps/api/tests/TrainingSystem.Application.Tests/TrainingSystem.Application.Tests.csproj`, `apps/api/tests/TrainingSystem.Infrastructure.Tests/TrainingSystem.Infrastructure.Tests.csproj`, `apps/api/tests/TrainingSystem.Api.Tests/TrainingSystem.Api.Tests.csproj`, `.config/dotnet-tools.json`；Covers: AC-01；Acceptance: 项目引用方向正确、Domain 无框架包、Application 只引用 Domain，依赖和工具版本符合计划并固定；Verify: 检查项目引用及 `dotnet build apps/api/TrainingSystem.sln`；Depends: T006）
- [x] T008 建立前端工程和测试入口（Files: `apps/web/package.json`, `apps/web/pnpm-lock.yaml`, `apps/web/index.html`, `apps/web/vite.config.ts`, `apps/web/tsconfig.json`, `apps/web/eslint.config.js`, `apps/web/src/main.tsx`；Covers: AC-01；Acceptance: 仅使用计划依赖、固定版本及锁文件，配置 `/app/`、`@` 别名、API 代理、批准的输出目录和 `test` / `test:e2e` 脚本；Verify: `pnpm --dir apps/web lint`、`pnpm --dir apps/web build`；Depends: T006）

**Checkpoint**: 后端与前端骨架可构建；构建产物只由工具生成，不手工提交或修改。

## Phase 2: Foundational (Blocking)

> 所有故事依赖此阶段。隔离 SQL Server 的实例及库须先经使用者确认；不可清理、重建或写入未知数据库。

- [x] T009 编写用户、角色、部门及层级规则测试（Files: `apps/api/tests/TrainingSystem.Domain.Tests/OrganizationTests.cs`；Covers: AC-13；Acceptance: 覆盖学员角色、用户关联及多层部门；实现前因缺失行为而红灯；Verify: `dotnet test apps/api/tests/TrainingSystem.Domain.Tests`；Depends: T007）
- [x] T010 实现领域模型与仓储端口（Files: `apps/api/src/TrainingSystem.Domain/`；Covers: AC-13；Acceptance: 用户、学员角色、部门层级与关联满足 T009，不依赖 EF 或 ASP.NET Core；Verify: `dotnet test apps/api/tests/TrainingSystem.Domain.Tests`；Depends: T009）
- [x] T011 编写隔离 SQL Server 的 Migration、仓储和事务测试（Files: `apps/api/tests/TrainingSystem.Infrastructure.Tests/SqlServerPersistenceTests.cs`；Covers: AC-12, AC-13；Acceptance: 测试空库 Migration、关联读取、增删改查、组合过滤、排序、分页和提交/失败回滚；实现前因缺失实现而红灯；Verify: `dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests`，使用经确认的隔离测试库；Depends: T010）
- [x] T012 实现持久化、工作单元并生成 Migration（Files: `apps/api/src/TrainingSystem.Application/Abstractions/`, `apps/api/src/TrainingSystem.Infrastructure/Persistence/`, `apps/api/src/TrainingSystem.Infrastructure/Repositories/`；Covers: AC-12, AC-13；Acceptance: T011 转绿，字段长度、键及约束符合计划；Migration 与快照由 EF 工具生成，已在授权 TrainingDB 验证；Verify: `dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests`；Depends: T011）
- [ ] T035 创建并验证本地幂等种子脚本（Files: `refs/database/SeedData.sql`, `scripts/seed-local-data.ps1`；Covers: AC-02, AC-13；Acceptance: 在 `TrainingDB` 创建 student1、Student 角色、数字创新研究中心及关联；重复执行不重复插入且不覆盖既有密码；密码由本地安全提示输入，经 `PasswordHasher` 处理，不进入文件/命令参数/日志；Verify: 已在外层事务中连续执行两次，验证 Unicode 值后回滚且无残留；持久执行及最终关系检查待本地运行；Depends: T012, T017）

**Checkpoint**: 领域规则和隔离库持久化测试通过；若隔离库不可用，相关检查记录为未验证而非成功。

## Phase 3: US1 - 学员登录并返回工作台 (P1)

**Goal**: 本地学员可安全登录、获取当前用户、回跳并退出。

**Independent test**: 使用合成学员身份和隔离库验证登录、票据、防伪、回跳与退出；不依赖真实课程或考试功能。

### Tests for US1

- [x] T013 [US1] 编写登录用例与种子初始化测试（Files: `apps/api/tests/TrainingSystem.Application.Tests/LoginTests.cs`, `apps/api/tests/TrainingSystem.Infrastructure.Tests/StudentSeedTests.cs`；Covers: AC-02, AC-04；Acceptance: 覆盖有效/无效凭据、哈希验证、初始化不覆盖及凭据不泄露；使用随机合成凭据且实现前红灯；Verify: 分别运行 `dotnet test apps/api/tests/TrainingSystem.Application.Tests` 和 `dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests`；Depends: T012）
- [x] T014 [US1] 编写 API 认证与契约测试（Files: `apps/api/tests/TrainingSystem.Api.Tests/AuthenticationTests.cs`；Covers: AC-04, AC-05, AC-06, AC-07, AC-11；Acceptance: 覆盖两种 Cookie 生命周期、固定期限不续期、登录/退出和其他 unsafe 请求的有效/缺失/无效/不匹配防伪、401/403、ProblemDetails 与无敏感信息；实现前因缺失端点而红灯；Verify: `dotnet test apps/api/tests/TrainingSystem.Api.Tests`；Depends: T012）
- [x] T015 [US1] 编写登录、守卫和回跳前端测试（Files: `apps/web/src/app/login.test.tsx`, `apps/web/src/lib/auth.test.ts`；Covers: AC-03, AC-04, AC-08, AC-16；Acceptance: 覆盖字段边界、首错焦点、提交中、统一凭据错误、网络错误、安全/站外/异常编码/循环回跳、未接入提示；实现前红灯；Verify: `pnpm --dir apps/web test`；Depends: T008）
- [ ] T016 [US1] 编写真实浏览器认证链路测试（Files: `apps/web/tests/auth.spec.ts`；Covers: AC-02, AC-05, AC-06, AC-08；Acceptance: 用隔离环境验证登录前后令牌、两种 Cookie、到期、回跳、退出与再次拦截；待实现时红灯；Verify: `pnpm --dir apps/web test:e2e`；Depends: T008, T012）

### Implementation for US1

- [x] T017 [US1] 实现登录用例和安全初始化（Files: `apps/api/src/TrainingSystem.Application/`, `apps/api/src/TrainingSystem.Infrastructure/Identity/`；Covers: AC-02, AC-04；Acceptance: 通过 `PasswordHasher` 保存加盐哈希；账号已存在时不覆盖，密码只由使用者在本机私密提供；T013 转绿；Verify: `dotnet test apps/api/TrainingSystem.sln`；Depends: T013）
- [x] T018 [US1] 实现认证 API、安全策略和统一错误（Files: `apps/api/src/TrainingSystem.Api/Controllers/`, `apps/api/src/TrainingSystem.Api/Middleware/`, `apps/api/src/TrainingSystem.Api/Program.cs`；Covers: AC-04, AC-05, AC-06, AC-07, AC-11；Acceptance: 实现 SPEC-001 §6 四个端点、两种票据、防伪、角色策略及 ProblemDetails；T014 转绿；Verify: `dotnet test apps/api/tests/TrainingSystem.Api.Tests`；Depends: T014, T017）
- [x] T019 [US1] 实现登录页面、API 客户端及安全回跳（Files: `apps/web/src/app/login.tsx`, `apps/web/src/lib/apiClient.ts`, `apps/web/src/lib/auth.ts`, `apps/web/src/types/api.ts`；Covers: AC-03, AC-04, AC-08, AC-16；Acceptance: 按设计实现表单与占位，认证上下文变化后刷新防伪令牌，安全处理 `redirect`；T015 转绿；Verify: `pnpm --dir apps/web test`；Depends: T015, T018）
- [ ] T020 [US1] 接通本地完整认证链路（Files: `apps/api/src/TrainingSystem.Api/Program.cs`, `apps/web/src/app/`, `apps/web/tests/auth.spec.ts`；Covers: AC-01, AC-02, AC-05, AC-06, AC-08；Acceptance: T016 在隔离库及本地 HTTPS 下转绿，前端由批准路径托管；目标库写入只在使用者确认后单独执行；Verify: `pnpm --dir apps/web test:e2e`、本地 HTTPS 人工检查；Depends: T016, T018, T019）

**Checkpoint**: 登录、获取当前用户和退出可独立验证，不把课程或考试占位当作真实功能。

## Phase 4: US2 - 浏览静态工作台并退出 (P1)

**Goal**: 学员可查看符合设计的静态示例，使用框架交互并获得可见兜底。

**Independent test**: 使用合成认证状态验证框架、示例、不可用入口、主题及错误兜底；端到端接入依赖 US1。

### Tests for US2

- [x] T021 [US2] 编写工作台与框架测试（Files: `apps/web/src/app/dashboard.test.tsx`, `apps/web/src/components/appShell.test.tsx`；Covers: AC-09, AC-15；Acceptance: 验证示例标识、三个统计位、不可用入口、主题与侧栏偏好、键盘交互；实现前红灯；Verify: `pnpm --dir apps/web test`；Depends: T008）
- [x] T022 [US2] 编写退出、404 与异常兜底测试（Files: `apps/web/src/app/errors.test.tsx`, `apps/web/src/app/logout.test.tsx`；Covers: AC-08, AC-10；Acceptance: 覆盖退出成功清态及失败提示、未知路由返回首页、内容区与全局异常兜底、当前用户失败重试；实现前红灯；Verify: `pnpm --dir apps/web test`；Depends: T008）
- [ ] T025 [US2] 编写工作台浏览器验收测试（Files: `apps/web/tests/dashboard.spec.ts`；Covers: AC-08, AC-09, AC-10, AC-15；Acceptance: 覆盖示例标识、不可用入口、退出、主题持久化、键盘与错误状态；实现前红灯；Verify: `pnpm --dir apps/web test:e2e`；Depends: T020, T021, T022）

### Implementation for US2

- [ ] T023 [US2] 实现学员框架和静态工作台（Files: `apps/web/src/app/dashboard.tsx`, `apps/web/src/components/appShell.tsx`, `apps/web/src/index.css`；Covers: AC-09, AC-15；Acceptance: 按已批准设计渲染欢迎、三个统计位、课程、公告和考核提醒；明确标识示例及不可用入口；窄于 768px 时侧栏为覆盖式 288px 抽屉且主内容全宽；T021 转绿；Verify: `pnpm --dir apps/web test`，人工核对宽窄视口与主题；Depends: T021, T025）
- [x] T024 [US2] 实现退出和路由兜底（Files: `apps/web/src/app/`, `apps/web/src/components/`；Covers: AC-08, AC-10；Acceptance: 服务端确认退出成功后清除身份缓存，失败不假报成功；404 和异常不白屏，T022 转绿；Verify: `pnpm --dir apps/web test`；Depends: T022, T019, T025）
- [ ] T034 [US2] 验证已登录工作台与页面质量（Files: `apps/web/tests/dashboard.spec.ts`；Covers: AC-08, AC-09, AC-10, AC-15；Acceptance: T025 转绿；人工核对布局、宽窄视口及主题，正文对比度至少 4.5:1；Verify: `pnpm --dir apps/web test:e2e`、对照 DESIGN-001–004 实测；Depends: T023, T024, T025）

**Checkpoint**: 框架和示例可独立验证；真实业务入口仍不可用。

## Phase 5: US3 - 可复用基础能力 (P2)

**Goal**: 验证授权、响应、数据、日志、本地化和外部认证扩展的最小基础。

**Independent test**: 基于合成身份、隔离测试库和临时日志目录，分别验证授权、事务、事件留存及本地化；不依赖业务页面。

### Tests for US3

- [ ] T026 [US3] 编写操作/审计事件及留存测试（Files: `apps/api/tests/TrainingSystem.Infrastructure.Tests/AuditLoggingTests.cs`, `apps/api/tests/TrainingSystem.Api.Tests/AuthAuditTests.cs`；Covers: AC-14；Acceptance: 覆盖登录/退出成功和失败、两类日志、白名单、无敏感信息、跨日和 15 天含缺档留存；实现前红灯；Verify: `dotnet test apps/api/TrainingSystem.sln`；Depends: T012）
- [ ] T027 [US3] 编写本地化与外部身份边界测试（Files: `apps/api/tests/TrainingSystem.Application.Tests/ExternalAuthBoundaryTests.cs`, `apps/web/src/app/localization.test.tsx`；Covers: AC-15, AC-16；Acceptance: 验证可扩展资源和身份接口，无具体 provider；页面为简体中文、无语言切换；实现前红灯；Verify: `dotnet test apps/api/tests/TrainingSystem.Application.Tests`、`pnpm --dir apps/web test`；Depends: T007, T008）

### Implementation for US3

- [ ] T028 [US3] 实现白名单操作/审计及滚动日志（Files: `apps/api/src/TrainingSystem.Application/Abstractions/`, `apps/api/src/TrainingSystem.Infrastructure/Logging/`, `apps/api/src/TrainingSystem.Api/Program.cs`；Covers: AC-14；Acceptance: 两类事件覆盖登录/退出成功及失败，不记录原始请求、凭据、IP 或个人信息；按日期保留 15 天且仅处理应用日志目录，T026 转绿；Verify: `dotnet test apps/api/TrainingSystem.sln`；Depends: T026, T018）
- [ ] T029 [US3] 实现本地化基础和外部认证扩展端口（Files: `apps/api/src/TrainingSystem.Application/Abstractions/`, `apps/api/src/TrainingSystem.Api/`, `apps/web/src/app/`；Covers: AC-15, AC-16；Acceptance: 提示资源集中且可扩展，本期仅简体中文；保留外部身份边界但不接入 provider，T027 转绿；Verify: `dotnet test apps/api/tests/TrainingSystem.Application.Tests`、`pnpm --dir apps/web test`；Depends: T027）
- [ ] T030 [US3] 验证服务端授权及响应契约（Files: `apps/api/tests/TrainingSystem.Api.Tests/AuthenticationTests.cs`；Covers: AC-07, AC-11；Acceptance: 合成身份分别验证未认证、过期、学员和无权限角色；成功响应及 400/401/403/500 ProblemDetails 符合 Spec；Verify: `dotnet test apps/api/tests/TrainingSystem.Api.Tests`；Depends: T018）

**Checkpoint**: AC-07、AC-11–16 均有独立验证证据；基础设施不暗示管理端或真实业务功能已实现。

## Phase 6: Polish & Cross-Cutting

- [ ] T031 同步实际本地运行与验证说明（Files: `docs/PROJECT_STRUCTURE.md`, `AGENTS.md`；Covers: AC-01；Acceptance: 仅在实际命令或目录变化时更新，说明本地运行与测试，不创建服务器部署配置；Verify: 对照已批准 Plan 和实际项目检查；Depends: T020, T034, T029）
- [ ] T032 执行完整验证并记录原始证据（Files: `specs/001-bootstrap/evidence/`, `specs/001-bootstrap/tasks.md`；Covers: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09, AC-10, AC-11, AC-12, AC-13, AC-14, AC-15, AC-16；Acceptance: 后端构建/测试、隔离 SQL Server、前端 lint/build/test、浏览器测试及 `pwsh ./scripts/verify.ps1` 均留存原始输出；缺失环境或 `[SKIP]` 明确为未验证，不写入敏感信息；Verify: 执行 PLAN-001 §5 全部命令并检查输出；Depends: T012, T020, T034, T028, T029, T030, T031）
- [ ] T033 准备人工审核的草稿 PR（Files: `specs/001-bootstrap/tasks.md`, `specs/001-bootstrap/plan.md`, `specs/001-bootstrap/evidence/`；Covers: AC-01–AC-16；Acceptance: 任务完成与测试证据可追溯，偏离写入 Deviation log，PR 包含验证原始输出，不代填审批；Verify: 核对工件链、改动、测试与 PR 内容；Depends: T032）

## Dependencies & Execution Order

- Setup：T006 → T007 / T008；Foundational：T007 → T009 → T010 → T011 → T012。T008 可在 T006 后与不涉及相同文件的后端工作并行；Foundational 完成前不实施故事。
- US1：T012 → T013 / T014；T008 → T015；T008 + T012 → T016；T013 → T017；T014 + T017 → T018；T015 + T018 → T019；T016 + T018 + T019 → T020。
- US2：T020 + T021 + T022 → T025；T021 + T025 → T023；T022 + T019 + T025 → T024；T023 + T024 + T025 → T034。组件测试可用合成身份独立运行；真实浏览器链路依赖 US1。
- US3：T012 → T026，T026 + T018 → T028；T007 + T008 → T027 → T029；T018 → T030。日志与认证接入共享文件，须串行协调，不能因故事不同而并行修改同一文件。
- T032 依赖所有列出的实现与验证；T033 依赖 T032。各测试任务先编写并确认预期红灯，相应实现完成后再确认绿灯；不得改动已有断言以掩盖失败。

## Implementation Strategy

- **MVP first**: Setup → Foundational → US1 → 验证真实本地登录链路。
- **增量交付**: US2 的组件测试可独立于真实认证运行；US3 的数据库与日志验证使用隔离环境，整体验收仍需结合全部故事。
- **环境边界**: 测试和本地演示所需的数据库目标由使用者确认；未确认不得写入目标库。服务器部署不在本任务范围。
- **证据**: 为每项任务记录测试名和验证结果；测试、实现与原始验证输出同 PR。旧工具链任务记录见历史提交，不复制为本清单的已完成任务。

## Notes

- T006–T015、T017–T019、T021–T022、T024 已完成；T023 的窄屏抽屉实现及浏览器回归已完成，但仍待完整 T025/T034 验收。前端单元测试、lint、build、mock API 浏览器测试及统一验证已运行。T016/T020 的真实 Cookie/后端浏览器链路、T025/T034 的完整浏览器验收与人工宽窄视口/主题/对比度检查，以及 US3 基础能力仍未完成；SQL Server 集成测试本次因环境配置显示为 `[SKIP]`，不能记为通过。需要变更已批准 Plan 或新增直接依赖时，先更新 Plan 并按流程重新批准。
- OQ-001 和完整 Demo 的 OQ-002 不属于本期实施范围；001 以批准的 Spec 和 Plan 为准。
- 用户确认数据库目标是执行操作的安全前置条件，不代表本清单已授权任何具体实例或数据库。
