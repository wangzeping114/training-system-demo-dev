---
ID: "TASK-002"
Feature: "002-course-center"
Status: "Draft"
Author: "really10（发起人；Copilot 代拟）"
Source Record: "specs/002-course-center/plan.md (PLAN-002)"
Upstream Commit: "d7eb51a4584763932662b1ee0932122daa6208ae"
Policy Version: "1.1"
Evidence Basis: "权威需求 | 当前实现 | 已知差异 | 人工审批"
Generation Prompt SHA: "N/A — not stably identifiable"
---

# Tasks: 课程中心

**Input**: [SPEC-002](spec.md) / [PLAN-002](plan.md)。

**Prerequisites**: SPEC-002 已获 G2，PLAN-002 已获 Tech Lead G3；计划提交 `d7eb51a4584763932662b1ee0932122daa6208ae` 的头部和审批栏为 Approved，正文“待 G3”描述是审批前历史说明，见项目 OQ-019。本清单为 Draft，完成状态须以实际测试和证据填写。

**约束**: 文件限定在 PLAN-002 §1；不增加依赖，不手改 Migration、快照或前端构建产物。实现前先编写对应测试并确认预期红灯，测试与实现同一 MR/PR。测试及种子只用合成数据，不在代码、日志、对话或参数中放凭据、连接串或真实个人信息。用户须单独确认隔离测试库，以及任何开发库迁移和演示账号目标；禁止自动清库或写入未知库。

**格式**: `[ID] [Story] 描述（Files / Covers / Acceptance / Verify / Depends）`。路径是计划内预期位置；依赖须先完成，同文件任务串行。本清单不标 `[P]`，不暗示共享文件或未满足依赖的任务可并行。

## Phase 1: Setup

- [x] T001 核对审批与本地测试边界（Files: `specs/002-course-center/spec.md`, `specs/002-course-center/plan.md`, `specs/002-course-center/tasks.md`；Covers: FR-013；Acceptance: 已批准 Spec / Plan、上游 SHA 与本清单一致；记录隔离 SQL Server、浏览器环境是否可用，未确认目标时不连接或写入数据库；Verify: 检查工件头部、提交及环境，缺失环境明确标为未验证；Depends: —）
  - 执行记录（2026-12-02）：SPEC-002 状态为 Approved，G2 提交 `110647552705173449ceb82bfc6f890ec6c01dac` 存在；PLAN-002 状态为 Approved，G3 提交 `d7eb51a4584763932662b1ee0932122daa6208ae` 存在且与本清单 `Upstream Commit` 一致。当前 Spec / Plan 与该计划审批提交一致；工作区初始干净。
  - 环境记录：.NET SDK `10.0.404`、Node.js `v24.20.0`、pnpm `12.23.0`；Playwright `1.65.1` 及 Chromium `chromium-1255` 已安装，浏览器运行环境可用（尚未运行 E2E）。未配置 `TRAININGSYSTEM_TEST_CONNECTION_STRING`，隔离 SQL Server 环境不可用、相关验证未执行。未连接或写入任何数据库。

**Checkpoint**: G2/G3 证据已核对；目标数据库尚未自动变更。

## Phase 2: Foundational

- [x] T002 编写课程领域规则测试（Files: `apps/api/tests/TrainingSystem.Domain.Tests/CoursesTests.cs`；Covers: AC-05、06、10、12、16、18；Acceptance: 覆盖两级章节、同课程父子约束、非负时长、重复报名不覆盖完成状态及收藏独立；确认现有实现缺失导致红灯；Verify: `dotnet test apps/api/tests/TrainingSystem.Domain.Tests`；Depends: T001）
  - 执行记录：新增 5 个课程领域规则用例；实现前 `dotnet test apps/api/tests/TrainingSystem.Domain.Tests --no-restore` 因缺少 `TrainingSystem.Domain.Courses` / `Course` 类型而失败，确认缺失实现红灯；T003 后同一测试集全部通过（8 passed，0 skipped）。
- [x] T003 实现课程领域模型（Files: `apps/api/src/TrainingSystem.Domain/Courses/Course.cs`, `apps/api/src/TrainingSystem.Domain/Courses/CourseChapter.cs`, `apps/api/src/TrainingSystem.Domain/Courses/CourseEnrollment.cs`, `apps/api/src/TrainingSystem.Domain/Courses/CourseFavorite.cs`, `apps/api/src/TrainingSystem.Domain/Courses/CourseCategory.cs`, `apps/api/src/TrainingSystem.Domain/Courses/CourseDifficulty.cs`, `apps/api/src/TrainingSystem.Domain/Courses/EnrollmentStatus.cs`；Covers: AC-05、06、10、12、16、18；Acceptance: 字段、枚举与不变量符合 PLAN-002 §2，T002 转绿，Domain 不依赖框架；Verify: `dotnet test apps/api/tests/TrainingSystem.Domain.Tests`；Depends: T002）
  - 执行记录：`dotnet test apps/api/tests/TrainingSystem.Domain.Tests --no-restore`：Passed 8, Failed 0, Skipped 0；包含 `CoursesTests` 的 5 个新用例和既有 3 个用例。
- [x] T004 编写 Application 规则测试（Files: `apps/api/tests/TrainingSystem.Application.Tests/CoursesTests.cs`；Covers: AC-01～03、06、09～12、16、17、21、22；Acceptance: 使用合成数据和端口替身验证组合搜索、边界分页、两种稳定排序、报名/收藏、两个账号隔离、Tab/分类全量计数与跨页检索；确认实现前红灯；Verify: `dotnet test apps/api/tests/TrainingSystem.Application.Tests`；Depends: T003）
  - 执行记录：新增组合筛选、关键词清理、分页边界、排序参数、当前用户隔离、全量计数、跨页检索委托及报名/收藏命令用例；实现前 `dotnet test apps/api/tests/TrainingSystem.Application.Tests --no-restore` 因缺少 Application.Courses 合约/端口类型而失败。具体 SQL 筛选、排序和计数仍须由后续真实 SQL Server 测试验证。
- [x] T005 实现 Application 用例与端口（Files: `apps/api/src/TrainingSystem.Application/Courses/CourseQueries.cs`, `apps/api/src/TrainingSystem.Application/Courses/CourseCommands.cs`, `apps/api/src/TrainingSystem.Application/Courses/CourseContracts.cs`, `apps/api/src/TrainingSystem.Application/Courses/ICourseStore.cs`；Covers: AC-01～03、06、09～12、16、17、21、22；Acceptance: 查询/写入用例及 DTO 遵守 PLAN-002 §2，T004 转绿；Application 只依赖 Domain，不接收客户端用户 ID；Verify: `dotnet test apps/api/tests/TrainingSystem.Application.Tests`；Depends: T004）
  - 执行记录：`dotnet test apps/api/tests/TrainingSystem.Application.Tests --no-restore`：Passed 11, Failed 0, Skipped 0；`dotnet test apps/api/tests/TrainingSystem.Domain.Tests --no-restore`：Passed 8, Failed 0, Skipped 0。Application store 仅接收用例传入的当前认证用户 ID，公开查询 DTO 不含客户端可指定的用户 ID。
- [x] T006 编写 SQL Server 模型与 Migration 测试（Files: `apps/api/tests/TrainingSystem.Infrastructure.Tests/CoursePersistenceTests.cs`；Covers: AC-06、16、18；Acceptance: 在已确认隔离库覆盖空库及 001 基线迁移、字段/外键、唯一索引和事务回滚；实现前红灯。查询和并发测试分别在 T008、T009 先写后实现；Verify: `dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests --filter FullyQualifiedName~CoursePersistenceTests`，确认实际执行且非跳过；Depends: T005）
  - 执行记录：用户明确授权本机 SQL Server 默认实例仅使用新建隔离库 `TrainingDB-Test`；未连接或改动原 `TrainingDB`。实现前在空库应用 001 基线后，课程表断言红灯：`The course migration must create dbo.Courses.`；T007 后相同筛选实际执行并通过（1 passed，0 skipped），验证字段长度/类型、6 个外键、报名与收藏唯一索引、约束拒绝重复关系/非法外键及事务回滚。连接变量仅在测试进程内设置。
- [x] T007 配置数据模型并生成 Migration（Files: `apps/api/src/TrainingSystem.Infrastructure/Persistence/TrainingDbContext.cs`, `apps/api/src/TrainingSystem.Infrastructure/Persistence/Courses/CourseMappings.cs`, `apps/api/src/TrainingSystem.Infrastructure/Persistence/Migrations/`；Covers: AC-05、06、16、18；Acceptance: 表、字段长度、类型、外键和唯一索引与 PLAN-002 §2 一致；由现有 EF 工具生成 Migration 及快照，空库和 001 基线迁移测试转绿；Verify: T006 中迁移及约束测试在隔离 SQL Server 实际运行；Depends: T006）
  - 执行记录：EF CLI `10.0.15` 生成 `20261202044035_AddCourses` 迁移、Designer 与快照；`CoursePersistenceTests.Migration_from_empty_database_and_001_baseline_creates_course_tables` 在 `TrainingDB-Test` 转绿，迁移由工具生成、未手工编辑。
- [x] T008 测试并实现 SQL Server 课程查询（Files: `apps/api/tests/TrainingSystem.Infrastructure.Tests/CoursePersistenceTests.cs`, `apps/api/src/TrainingSystem.Infrastructure/Persistence/Courses/CourseQueryStore.cs`；Covers: AC-01～03、05、08、10～12、17、21、22；Acceptance: 先加入中文、字面通配符、跨页及全量计数测试并确认红灯；再实现服务端过滤、投影、稳定排序、分页，详情人数与最热一致，无逐卡 N+1；Verify: 查询测试在隔离 SQL Server 转绿且非跳过；Depends: T007）
  - 执行记录：先写查询集成测试，缺少 `CourseQueryStore` 时确认红灯；随后在 SQL Server 2019 隔离库验证组合筛选、中文及 `%`/`_`/`[`/转义符字面搜索、目录全量分类计数、稳定排序、越界分页、详情章节/人数/个人状态、跨页检索及 Tab 全量计数。最终 `dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests --no-restore --filter FullyQualifiedName~CoursePersistenceTests`：Passed 5, Failed 0, Skipped 0。
- [x] T009 测试并实现报名与收藏持久化（Files: `apps/api/tests/TrainingSystem.Infrastructure.Tests/CoursePersistenceTests.cs`, `apps/api/src/TrainingSystem.Infrastructure/Persistence/Courses/CourseCommandStore.cs`；Covers: AC-06、09、10、12、16；Acceptance: 先加入同值并发、已完成重复报名与用户隔离测试并确认红灯；再用事务与唯一约束保证幂等，仅定向处理唯一冲突，其余错误显式失败；不更改已完成状态或另一关系；Verify: 并发、状态和回滚测试在隔离 SQL Server 转绿且非跳过；Depends: T008）
  - 执行记录：实现前因缺少 `CourseCommandStore` 类型确认红灯；最终隔离 SQL Server 测试验证并发重复报名/收藏、完成状态保留、用户隔离、取消收藏不影响报名及不存在课程不写关系。目标筛选最终 Passed 7, Failed 0, Skipped 0；唯一冲突仅捕获 SQL Server 2601/2627，其它失败继续显式抛出。

**Checkpoint**: 领域、Application 与真实 SQL Server 核心测试通过；隔离库不可用或测试跳过时相关任务不勾选。

## Phase 3: US1 - 查找课程

**Goal**: 学员可发现、筛选、排序和分页课程，分类数量为全目录口径。

**Independent test**: 使用合成目录测试组合查询、稳定排序、分类数、URL 和分页；业务依赖上面的共同基础。

- [x] T010 [US1] 编写课程 API 契约及安全测试（Files: `apps/api/tests/TrainingSystem.Api.Tests/CoursesApiTests.cs`；Covers: AC-01～03、05、06、08～12、14～19、21、22；Acceptance: 覆盖全部计划端点、输入字段错误、分页规范化、账号隔离、缺失/无效令牌优先 400、有效令牌 401/403、404 与响应形状；实现前红灯；Verify: `dotnet test apps/api/tests/TrainingSystem.Api.Tests --filter FullyQualifiedName~CoursesApiTests`；Depends: T009）
  - 执行记录：实现前同一筛选确认预期红灯（9 failed，0 passed，0 skipped，课程路由缺失返回 404）；实现后同一筛选 Passed 9，Failed 0，Skipped 0。覆盖五个课程端点、字段错误数组、分页规范化、两个学员身份隔离、401/403、防伪缺失/无效 400 优先、404 与统一响应。
- [x] T011 [US1] 实现课程请求/响应和校验（Files: `apps/api/src/TrainingSystem.Api/Contracts/Courses/CourseRequests.cs`, `apps/api/src/TrainingSystem.Api/Contracts/Courses/CourseResponses.cs`, `apps/api/src/TrainingSystem.Api/Validation/Courses/CourseRequestValidators.cs`；Covers: AC-01～03、05、14、19、21、22；Acceptance: 固定参数、标签、`categoryCounts`、`tabCounts` 和字段错误形状，关键词最多 100 字符，分页上限 100；Verify: 构建 API 项目并检查 T010，端点相关测试待 T012 转绿；Depends: T010）
  - 执行记录：`dotnet build apps/api/src/TrainingSystem.Api/TrainingSystem.Api.csproj --no-restore` 成功，0 warnings / 0 errors；API 输出映射中文分类/难度/状态标签、全量 `categoryCounts` / `tabCounts`、UTC 时间及字段级字符串数组错误。为摘要补充原查询遗漏的 `CreatedAt` 投影。
- [x] T012 [US1] 实现课程及个人课程端点（Files: `apps/api/src/TrainingSystem.Api/Controllers/CoursesController.cs`, `apps/api/src/TrainingSystem.Api/Controllers/MeCoursesController.cs`, `apps/api/src/TrainingSystem.Api/Program.cs`, `apps/api/src/TrainingSystem.Infrastructure/Persistence/Courses/CourseStoreAdapter.cs`；Covers: AC-01～03、05、06、08～12、14～19、21、22；Acceptance: 绑定当前用户并统一 `student` 策略，沿用防伪顺序和 ProblemDetails，注册端口及用例；T010 转绿，登录/health/防伪接口不回归；Verify: `dotnet test apps/api/tests/TrainingSystem.Api.Tests`；Depends: T011）
  - 执行记录：`dotnet test apps/api/TrainingSystem.sln --no-restore`：Domain 8、Application 11、API 18 测试通过；Infrastructure 非 SQL 测试 2 通过，11 项因未设置进程连接变量跳过。随后 `TRAININGSYSTEM_COURSE_TEST_CONNECTION_STRING` 仅在进程范围指向已授权的 `TrainingDB-Test`，`dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests/TrainingSystem.Infrastructure.Tests.csproj --filter FullyQualifiedName~CoursePersistenceTests --no-restore` Passed 7，Failed 0，Skipped 0。新增适配器组合原有查询和命令持久化端口；登录、health 与防伪回归包含在 API 全量测试中。
- [x] T013 [US1] 编写前端课程 API 测试（Files: `apps/web/src/lib/courses.test.ts`；Covers: AC-01～04、06、09、14、21、22；Acceptance: 验证目录、详情、个人课程及写入请求映射、中文标签、防伪由既有客户端处理和错误传播；实现前红灯；Verify: `pnpm --dir apps/web test`；Depends: T012）
- [x] T014 [US1] 实现类型与课程 API 客户端（Files: `apps/web/src/lib/courses.ts`, `apps/web/src/types/api.ts`；Covers: AC-01～04、06、09、14、21、22；Acceptance: 显式映射 URL 枚举与服务端中文标签、响应形状及安全写入；T013 转绿，不硬编码主机；Verify: `pnpm --dir apps/web test`、`pnpm --dir apps/web lint`；Depends: T013）
- [x] T015 [US1] 编写目录页面测试（Files: `apps/web/src/app/courses/course-list.test.tsx`；Covers: AC-01～04、13、17、20、22；Acceptance: 覆盖组合筛选、URL 恢复、切筛选回第 1 页、越界与空集、分类全量数、四态和键盘；实现前红灯；Verify: `pnpm --dir apps/web test`；Depends: T014、T029）
- [x] T016 [US1] 实现目录及共用卡片（Files: `apps/web/src/app/courses/course-list.tsx`, `apps/web/src/app/courses/course-card.tsx`, `apps/web/src/app/courses/course-filters.tsx`, `apps/web/src/app/courses/course-pagination.tsx`；Covers: AC-01～04、09、13、17、20、22；Acceptance: 按设计展示分类、难度、排序、分页、封面占位及服务端收藏，非法 URL 参数回落默认，T015 转绿；Verify: `pnpm --dir apps/web test`；Depends: T015）

**Checkpoint**: 目录查询和组件可用合成认证数据独立验证；真实路由集成见 T023。

## Phase 4: US2 - 查看详情并报名

**Goal**: 查看课程及章→节大纲，幂等报名，不提供虚假学习跳转。

**Independent test**: 使用未报名、已完成和不存在课程验证详情与报名；复用 T012 的 API 和 T016 的卡片。

- [x] T017 [US2] 编写详情交互测试（Files: `apps/web/src/app/courses/course-detail.test.tsx`；Covers: AC-05～08、13、20；Acceptance: 覆盖详情与章→节、未报名/已报名/已完成、重复点击、防止虚假学习入口、404/返回和四态；实现前红灯；Verify: `pnpm --dir apps/web test`；Depends: T016）
- [x] T018 [US2] 实现详情与报名交互（Files: `apps/web/src/app/courses/course-detail.tsx`；Covers: AC-05～08、13、20；Acceptance: 显示真实课程与去重学习人数，章可键盘展开；提交中禁用，成功后刷新服务端状态，失败可重试，T017 转绿；Verify: `pnpm --dir apps/web test`；Depends: T017）

**Checkpoint**: 详情和报名在组件及 API 层可独立验证；并发持久化证据来自 T009。

## Phase 5: US3 - 收藏与我的课程

**Goal**: 收藏与报名独立持久化；三个 Tab 和跨页快速检索遵循全量统计口径。

**Independent test**: 使用多个合成账号、分页及完成记录验证重叠、刷新、数量和跨页命中。

- [x] T019 [US3] 编写我的课程及收藏交互测试（Files: `apps/web/src/app/courses/my-courses.test.tsx`；Covers: AC-09～13、20、21；Acceptance: 覆盖未报名收藏、三 Tab 重叠与全量数、跨页关键词、不进 URL、过期请求、空检索与清除、失败重试；实现前红灯；Verify: `pnpm --dir apps/web test`；Depends: T018）
- [x] T020 [US3] 实现我的课程与收藏刷新（Files: `apps/web/src/app/courses/my-courses.tsx`, `apps/web/src/app/courses/course-card.tsx`；Covers: AC-09～13、20、21；Acceptance: 三 Tab 及 300ms 防抖快速检索符合计划，清空检索恢复列表，收藏成功后刷新服务端数据、不误报失败，T019 转绿；Verify: `pnpm --dir apps/web test`；Depends: T019）

**Checkpoint**: 学习中、已完成与收藏可独立验证，不提供人工完成入口。

## Phase 6: US4 - 状态、安全与端到端验收

**Goal**: 用户可通过受保护路由完成课程浏览和写入，并可从错误恢复。

**Independent test**: 前端用合成身份验证路由及四态；API 用匿名、非学员和不同学员验证授权，真实浏览器链路使用隔离环境。

- [x] T029 [US4] 先编写浏览器场景（Files: `apps/web/tests/courses.spec.ts`；Covers: AC-02、04～05、07～13、15、20～22；Acceptance: 在页面实现前用合成身份/数据编写 URL、详情、报名/收藏、Tab、快速检索、四态及键盘场景并确认预期红灯；真实链路在 T023 验证；Verify: `pnpm --dir apps/web test:e2e`，记录因目标行为缺失导致的红灯；Depends: T014）
- [x] T021 [US4] 编写课程导航与路由测试（Files: `apps/web/src/components/appShell.test.tsx`, `apps/web/src/app/courses/course-routes.test.tsx`；Covers: AC-04、08、13、15、20；Acceptance: 覆盖课程入口、详情深链接、登录安全回跳、错误/重试及键盘；保留现有断言，新增场景实现前红灯；Verify: `pnpm --dir apps/web test`；Depends: T020）
- [x] T022 [US4] 接入路由、导航和主题样式（Files: `apps/web/src/App.tsx`, `apps/web/src/components/appShell.tsx`, `apps/web/src/index.css`；Covers: AC-04、08、13、15、20；Acceptance: `/courses` 和 `/courses/:courseId` 受既有 AuthGuard 保护，课程侧栏入口可用；窄屏、主题和现有工作台不回归，T021 转绿；Verify: `pnpm --dir apps/web test`、`pnpm --dir apps/web lint`；Depends: T021）
- [x] T023 [US4] 运行浏览器验收（Files: `apps/web/tests/courses.spec.ts`；Covers: AC-02、04～05、07～13、15、20～22；Acceptance: T029 场景转绿并覆盖跨页与窄屏；使用 T025 隔离库合成数据，明确区分 mock 验证与真实 Cookie/API/数据库链路，真实链路不可用不得标通过；Verify: `pnpm --dir apps/web test:e2e`，人工对照 DESIGN-005 明暗主题；Depends: T022、T025）

前端任务执行记录（2026-12-02）：`pnpm --dir apps/web test`：11 个文件、55 项通过；`pnpm --dir apps/web test:e2e`：7 项通过；`pnpm --dir apps/web lint` 与 `build` 通过（build 有 >500KB chunk 提示）。E2E 使用 mock API，T023 所要求的真实 Cookie/API/数据库链路仍未验证。
- 补充执行（2026-12-02）：在已授权的 `TrainingDB-Test` 临时创建合成身份与课程，运行 Playwright 全量 8 项通过，其中 7 项使用 mock API，1 项实际使用 Cookie、API 和 SQL Server，覆盖课程分页、窄屏、详情、章节、报名、收藏及跨页检索。临时记录已定向清理；用户确认明暗主题截图对照通过。
- [x] T023 [US4] 运行浏览器验收（Files: `apps/web/tests/courses.spec.ts`；Covers: AC-02、04～05、07～13、15、20～22；Acceptance: T029 场景转绿并覆盖跨页与窄屏；使用 T025 隔离库合成数据，明确区分 mock 验证与真实 Cookie/API/数据库链路，真实链路不可用不得标通过；Verify: `pnpm --dir apps/web test:e2e`，人工对照 DESIGN-005 明暗主题；Depends: T022、T025、T029）

**Checkpoint**: 页面和安全链路均有证据；未运行的真实浏览器或数据库链路单独标记未验证。

## Phase 7: 合成数据与交付

- [x] T024 编写合成种子回归测试（Files: `apps/api/tests/TrainingSystem.Infrastructure.Tests/CoursePersistenceTests.cs`；Covers: AC-02、12、17、18、21、22；Acceptance: 在隔离库验证至少 24 门、分类/难度、两级章节与时长一致、热度平局、专用合成账号关系、两次运行幂等及拒绝未确认目标；实现前红灯；Verify: `dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests --filter FullyQualifiedName~CoursePersistenceTests`，确认非跳过；Depends: T022）
- [x] T025 实现独立合成数据入口（Files: `refs/database/CourseSeedData.sql`, `scripts/seed-course-data.ps1`；Covers: AC-02、12、17、18、21、22；Acceptance: 覆盖 T024，独立显式执行、失败停止、仅绑定使用者确认的专用合成账号，不覆盖既有账号/密码，不自动迁移；Verify: T024 在已确认隔离库转绿并人工审查无敏感数据；Depends: T024）
- [x] T026 确认并执行本地演示库操作（Files: `scripts/seed-course-data.ps1`, `refs/database/CourseSeedData.sql`；Covers: AC-12、18、21；Acceptance: 用户先确认具体开发库、备份、权限和专用合成账号；按获批 Migration 与种子顺序执行并记录结果，失败停止；未获确认不得写入；Verify: 核验目标及执行输出，验证关系和演示标识，不输出连接串或凭据；Depends: T023、T025）
- [ ] T027 完成高风险及全量验证（Files: `specs/002-course-center/tasks.md`；Covers: AC-01～22；Acceptance: 按 PLAN-002 §5 运行 Domain/Application/API、隔离 SQL Server（Migration、并发、回滚、隔离均非跳过）、前端测试、浏览器、lint/build 与统一验证；对每项记录命令、测试名及结果，任何跳过标记未验证；Verify: `dotnet test apps/api/TrainingSystem.sln`；`pnpm --dir apps/web test`、`pnpm --dir apps/web test:e2e`、`pnpm --dir apps/web lint`、`pnpm --dir apps/web build`；`pwsh ./scripts/verify.ps1` 须退出 0 且输出 `VERIFY OK`；Depends: T026）
- [ ] T028 整理人工评审材料（Files: `specs/002-course-center/tasks.md`, `specs/002-course-center/plan.md`；Covers: AC-01～22；Acceptance: 按实际结果勾选任务，核对 FR/AC 与测试证据；计划偏离先获批准并记 Deviation log；向项目选定的草稿 MR/PR 附原始验证输出，不代填审批；Verify: 核对实际 diff、测试与 MR/PR；Depends: T027）

演示数据任务执行记录（2026-12-02）：
- T024：新增脚本契约与 SQL Server 集成回归。实现前定向测试因缺少 `CourseSeedData.sql` 失败（`FileNotFoundException`）；实现后 `dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests/TrainingSystem.Infrastructure.Tests.csproj --no-restore --filter "FullyQualifiedName~Course_seed_"` 为 1 passed、1 skipped。集成测试因未配置 `TRAININGSYSTEM_COURSE_TEST_CONNECTION_STRING` 跳过，AC 覆盖尚未在 SQL Server 实际验证，故不勾选。
- T025：新增 SQL 与 PowerShell 独立种子入口；静态契约测试通过。Runner 缺少备份/权限确认时会停止；确认参数齐备但连接变量为空时也会停止。未连接或写入任何数据库；T024 的 SQL Server 验证未通过前不勾选。
- 人工批准 `student1` 演示例外，见 PLAN-002 §2 和偏离记录；使用者确认 `TrainingDB`、备份、权限和允许覆盖重叠演示关系。目标库只读核对显示用户 ID 匹配、具备建表权限、仅应用 001 迁移；尚未写入目标库。
- 例外回归先行：新增两项测试后定向执行，2 failed、0 skipped，失败分别为 runner 不接受确认参数及 SQL 拒绝演示身份；实现后在已授权隔离库运行 `dotnet test apps/api/tests/TrainingSystem.Infrastructure.Tests/TrainingSystem.Infrastructure.Tests.csproj --no-restore --filter "FullyQualifiedName~Course_seed_"`，4 passed、0 failed、0 skipped。T023 真实浏览器链路仍未验证，T026 保持未完成。
- 隔离浏览器准备发现 runner 因 PowerShell 字典属性赋值未解析连接串而错误拒绝目标；新增定向回归先红灯，修复后上述 `Course_seed_` 筛选为 5 passed、0 failed、0 skipped。真实浏览器链路结果见 T023 补充执行；人工主题对照及 T026 尚未完成。
- 用户已确认明暗主题人工对照通过；本机 `TrainingDB` 最近一次完整备份已通过 `RESTORE VERIFYONLY`。T026 的迁移和演示库种子仍待执行。
- T026 执行（2026-12-02）：用户确认本机 `TrainingDB`、权限、备份和 `student1` 演示身份及重叠关系可覆盖；数据库核对用户 ID 和学员角色匹配，原有课程表不存在。备份媒体验证输出 `Full backup media verification succeeded.`。首次以 API 为启动项目的 EF 命令因缺少 Design 引用失败，复核未产生表或迁移记录；随后使用 Infrastructure 作为启动项目，输出 `Applying migration '20261202044035_AddCourses'.`、`Done.`。种子脚本输出 `Course center demo seed completed.`；数据库核验输出 `Migration and seed verification OK`：课程 24、章节 144（根章 48）、学习中 14、已完成 6、收藏 13，分类 3、难度 3、合成讲师 4；课程和章节时长均核对通过。未更改账号凭据。
- 回归补充：隔离 `CoursePersistenceTests` 实际执行 12 passed、0 skipped；Playwright 全量 8 passed（7 项 mock，1 项真实 Cookie/API/数据库）；前端 55 项单元测试和 lint 通过。常规后端全量测试有 14 项 SQL Server 测试跳过，不能视为完整 SQL 验收；统一验证入口会执行依赖安装，本次未运行，T027 保持未完成。

## Dependencies & Execution Order

- 公共基础：T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008 → T009；SQL Server 的迁移、约束、查询和写入验证必须在确认的隔离目标实际运行。
- 服务端和 US1：T009 → T010 → T011 → T012 → T013 → T014 → T029 → T015 → T016；T010 同时先覆盖 US2、US3、US4 的端点与安全契约，T029 先于页面实现编写浏览器红灯。
- US2：T016 → T017 → T018；US3：T018 → T019 → T020；US4：T020 → T021 → T022，T023 另依赖 T025 的隔离库种子。实际文件共享，按依赖串行；组件可在合成身份下分别测试，但最终浏览器链路依赖集成。
- 演示和交付：T022 → T024 → T025 → T023 → T026 → T027 → T028。T026 是明确的人工确认和执行门槛，确认缺失时不得写目标库，也不得将开发库验收记为通过。
- 各测试任务先确认针对缺失行为的红灯，再做依赖它的实现；不改已有断言以掩盖问题。每项完成记录测试名和输出；测试环境缺失或 `[SKIP]` 不是通过。

## Implementation Strategy

- **MVP**: 共同基础 → US1，验证多分类、组合筛选及分页；再完成 US2 报名、US3 收藏与个人课程。
- **安全和数据**: API 安全随 T010～T012 验证，不延后到页面；真实 SQL Server 约束、竞争和回滚与实现同时验证。
- **范围**: 不开发播放器、人工完成、取消报名、管理端或服务器部署；本地演示记录不代表真实学习完成。
- **审计**: 保留人工 G2/G3，执行前复核所有文件在计划范围内；测试原始输出附草稿 MR/PR，由人工评审。

## 评审证据

- **上游**: SPEC-002 G2 审批见 `110647552705173449ceb82bfc6f890ec6c01dac`，规格状态文字清理见 `6e2af36d2de3a0b465cddeaaf85e57a805976425`；PLAN-002 G3 审批及追溯修订见 `d7eb51a4584763932662b1ee0932122daa6208ae`。
- **用户转述（2026-12-02）**: “当前 Tech Lead 已经查看完了Tasks，基本没有问题。”此反馈不是正式签字；下方结论由 Tech Lead 填写。
- **清单结构检查（2026-12-02）**: 只读临时脚本检查任务编号、必填字段、依赖存在性和无环性，以及 AC 编号引用，原始输出：`TASK CHECK OK: 29 unique tasks; required fields present; dependencies valid and acyclic; AC-01..AC-22 referenced`。该检查不证明验收语义正确或功能已实现。
- **工件门禁自测（2026-12-02）**: `pwsh -NoProfile -File .github/scripts/tests/check-artifacts.tests.ps1`，退出 0，原始输出：`ARTIFACT GATE TESTS OK`。该自测不代表 Tasks 已获批准或功能测试通过。
- **未执行**: 完整 `pwsh ./scripts/verify.ps1` 会自动安装依赖，本次文档评审未运行；应用测试、浏览器、SQL Server 和开发库验收均未执行，不以结构检查替代。所有任务保持未完成，T001 的环境核验仍待执行。

## Tech Lead 签字

- 评审结论：Approved
- 签字：Tech Lead: Jason Cen · 日期：2026-12-02
