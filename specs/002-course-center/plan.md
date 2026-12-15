---
ID: "PLAN-002"
Feature: "002-course-center"
Status: "Approved"
Author: "really10（发起人；Copilot 代拟）"
Source Record: "specs/002-course-center/spec.md (SPEC-002)"
Upstream Commit: "6e2af36d2de3a0b465cddeaaf85e57a805976425"
Policy Version: "1.1"
Generation Prompt SHA: "N/A — not stably identifiable"
---

# Plan: 课程中心

依据 [SPEC-002](spec.md) 的 FR-001～FR-015、AC-01～AC-22 和 [DESIGN-005 v0.8](../../refs/design/course-center.md) 起草；设计资产提交为 `b6fa4facca75823b145e33a440ec695bc303f823`。本次为追溯信息修订草稿，待 Tech Lead 确认 G3；确认前不生成任务清单、不实施代码或数据库变更。

规格 G2 审批记录见提交 `110647552705173449ceb82bfc6f890ec6c01dac`；其后用户确认批准范围包括 AC-21、AC-22 和分类数量口径，过时状态文字及 OQ-017 清理已在上游提交 `6e2af36d2de3a0b465cddeaaf85e57a805976425` 保存，未改变业务口径。该提交亦记录原计划 G3 签名；本次仅修正规格上游引用和过时状态说明，待 Tech Lead 对修订确认，见 OQ-019。

## 1. Files that change

以下为实施期允许变更的具体路径或受限目录；新增文件名以表中路径为准，确需扩大范围先更新 Deviation log 并获批准。测试与实现同一 MR/PR。Migration 及快照仅由 EF 工具生成，`wwwroot/app/**` 不手工修改。

| 文件或目录 | 变更理由与覆盖 |
|---|---|
| `apps/api/src/TrainingSystem.Domain/Courses/` | 新增课程、章/节、报名、收藏实体、枚举与必要不变量；FR-004～008、012～013。 |
| `apps/api/src/TrainingSystem.Application/Courses/` | 新增课程查询、个人课程、报名和收藏用例、查询/写入端口及 DTO；FR-001、003～008、014～015。 |
| `apps/api/src/TrainingSystem.Infrastructure/Persistence/TrainingDbContext.cs`、`apps/api/src/TrainingSystem.Infrastructure/Persistence/Courses/` | 配置字段、索引、关系及查询/写入适配；FR-001、003～008、013～015。 |
| `apps/api/src/TrainingSystem.Infrastructure/Persistence/Migrations/` | 使用已有 EF 工具生成课程 Migration、设计器和快照；FR-012～013。禁止手工编辑生成物。 |
| `apps/api/src/TrainingSystem.Api/Controllers/CoursesController.cs`、`MeCoursesController.cs`、`Contracts/Courses/`、`Validation/Courses/`、`Program.cs` | 实现课程 API、入参校验、响应和依赖注册；复用 `student` 策略与现有认证、防伪顺序；FR-001、004～007、010、013～015。 |
| `apps/api/tests/TrainingSystem.Domain.Tests/CoursesTests.cs`、`TrainingSystem.Application.Tests/CoursesTests.cs` | 领域不变量及 Application 组合筛选、分页、状态、计数和幂等测试；AC-01～03、06、09～12、16～18、21～22。 |
| `apps/api/tests/TrainingSystem.Infrastructure.Tests/CoursePersistenceTests.cs`、`TrainingSystem.Api.Tests/CoursesApiTests.cs` | SQL Server 迁移、约束、并发、隔离与 API 安全/契约测试；AC-05～06、08～12、14～19、21～22。 |
| `refs/database/CourseSeedData.sql`、`scripts/seed-course-data.ps1` | 独立、显式执行的合成课程与个人状态演示数据入口；不得修改既有登录账号种子逻辑；AC-02、12、18、21。 |
| `apps/web/src/App.tsx`、`apps/web/src/components/appShell.tsx`、`apps/web/src/index.css` | 注册受保护路由、启用侧栏入口及设计所需主题样式；FR-002、009、011、AC-04、13、20。 |
| `apps/web/src/app/courses/` | 列表、详情、我的课程、共用卡片、筛选、分页和状态反馈组件；FR-001～009、011、014～015。 |
| `apps/web/src/lib/courses.ts`、`apps/web/src/types/api.ts` | 复用 `apiRequest` 的强类型课程 API 与契约类型；FR-001、004～007、010、014～015。 |
| `apps/web/src/app/courses/*.test.tsx`、`apps/web/src/lib/courses.test.ts`、`apps/web/src/components/appShell.test.tsx`、`apps/web/tests/courses.spec.ts` | URL、交互、键盘、状态、浏览器及原有导航回归；AC-02～05、07～13、15、20～22。 |
| `specs/002-course-center/tasks.md`、`specs/002-course-center/plan.md` | G3 后按本计划生成任务草稿；实施偏离和批准记入 §9。 |

不新增 NuGet、pnpm 或其他依赖；不更改项目清单、锁文件、部署配置、认证方式或未列出的设计资产。设计中的 Toast 可用现有原语或页面内可识别反馈，不引入 Sonner；Base UI 与现有图标库优先。

## 2. Technical context

### 基线与范围

- 运行时及版本以 [技术栈](../../docs/TECH_STACK.md) 为真源，分层与认证按 [架构](../../docs/ARCHITECTURE.md)。当前 `TrainingDbContext` 只有组织数据，课程入口尚不可用；复用 `student`、Cookie、Antiforgery、ProblemDetails、`apiRequest` 和 `/app` 路由。
- 仅本地开发；不实现播放器、进度上报、取消报名、课程管理或服务器部署。所有课程及关系请求均以服务端当前身份为准，客户端不传可指定的用户 ID。
- SQL Server 2019、兼容级别 150；Domain 不引用框架、Application 只引用 Domain。字符串均配置显式长度，状态为 `tinyint`，时间为 `datetime2`；不使用 `nvarchar(max)` 存业务结构。

### 数据模型与一致性

1. `Course` 使用 Guid 主键、标题 `nvarchar(200)`、简介 `nvarchar(1000)`、可空封面 URL `nvarchar(512)`、讲师显示名 `nvarchar(128)`、分类和难度 `tinyint`、创建时间 `datetime2`、时长分钟整数。分类存稳定枚举（信息安全、软件开发、AI 开发能力）；难度为入门、进阶、高阶。无独立讲师管理，讲师为合成显示名。
2. `CourseChapter` 使用 Guid、CourseId、可空 ParentId、标题 `nvarchar(200)`、排序和时长分钟整数；仅允许同一课程的根章与直接子节，不允许跨课程父节点或第三层。按排序值及 ID 稳定显示；时长非负，合成数据中课程时长等于章时长之和、章时长等于节时长之和。
3. `CourseEnrollment` 和 `CourseFavorite` 独立存储 Guid 用户/课程外键，分别对 `(UserId, CourseId)` 建唯一索引；报名时间、可空完成时间为 `datetime2`，报名状态为学习中或已完成。收藏不依赖报名；重复报名不修改已完成或收藏状态。约束与外键在真实 SQL Server 验证。
4. 查询在数据库侧过滤、排序、统计、分页及投影，避免逐卡 N+1。学习人数和热度均用唯一报名关系计数；最新按创建时间降序再按 ID 升序，最热按人数降序再按 ID 升序。个人三个 Tab 计数独立于检索和分页；分类数量独立于目录筛选和分页。
5. 报名与收藏采用事务及数据库唯一约束处理竞争；只针对 SQL Server 的唯一约束冲突作定向恢复并重新读取最终状态，其余错误显式失败且记录允许的元数据。同值并发请求收敛到目标状态；相反收藏值不承诺无序并发的覆盖顺序，按 SPEC-002 AC-16 处理。失败不留下部分写入。

### 查询与 API 契约

- 延续 SPEC-002 §6 路由和 `{ data: ... }` / ProblemDetails。目录 `GET /api/courses` 的 `data` 为 `{ items, page, size, total, totalPages, categoryCounts }`；`categoryCounts` 为 `{ all, info, software, ai }`，统计全部可访问目录，不受任何筛选影响。
- 我的课程 `GET /api/me/courses` 接受 `tab`、`page`、`size` 和可选 `keyword`；服务端先按当前学员和 Tab 过滤完整集合，再按课程名或讲师检索与分页；`data` 为 `{ items, page, size, total, totalPages, tabCounts }`。`tabCounts` 始终为未受检索影响的三个全量计数。该可选 API 参数不写入浏览器 URL。
- 目录和我的课程关键词去首尾空格、最多 100 字符，空值不筛选；课程名或讲师包含关键词即可，分类与难度同时按 AND 组合。按 SQL Server 明确的 `Latin1_General_100_CI_AS_SC` 排序规则实现不区分大小写、区分重音的字面包含匹配，转义 `%`、`_`、`[` 及转义符；在目标 SQL Server 上测试中文与特殊字符。
- `page` 默认 1，`size` 默认 12、上限 100；小于 1 的值和超上限的 size 规范化，非数字返回字段校验错误。越界页返回最后有效页；无结果时 `totalPages=0`、`page=1`、`items=[]`。未知分类、难度、排序或 Tab，及超长关键词返回含字段名与错误数组的 400。
- 目录 URL 分类 `info/software/ai`、难度 `basic/mid/advanced` 与数据库枚举及 SPEC-002 指定的中文响应标签作显式映射；排序 `newest/popular`。页面解析非法 URL 枚举或页码时先回落默认并规范化 URL；直接 API 非法枚举仍返回字段错误，两者不混同。
- 详情按 ID 查询章节及当前学员状态；不存在返回 404。`POST /api/courses/{courseId}/enrollment` 幂等报名；`PUT /api/courses/{courseId}/favorite` 必须接收布尔 `isFavorite` 并按值设置。写入与查询响应足以刷新卡片、详情、人数和 Tab 数量。
- 所有端点使用现有 `student` 策略；读请求无有效身份返回 401，非学员返回 403。unsafe 请求沿用现有中间件顺序：缺失/无效防伪先 400，有效令牌后再做 401/403；不改变现有登录、退出和 `/health`。

### 前端与演示数据

- `/courses` 使用模块内“全部课程/我的课程”，`/courses/:courseId` 为详情；列表关键词、分类、难度、排序和页码写 URL，个人 Tab 写 `tab`。快速检索只保存在组件状态，以 300ms 防抖请求服务端，变化回第一页；丢弃过期响应，避免旧请求覆盖新结果。
- 独立 loading、empty、error、success 和可重试写入状态；请求中禁用对应操作。收藏、报名成功后重新获取受影响的服务端结果，失败不伪造成功。保持安全登录回跳、可见焦点、键盘访问及窄屏无横向溢出；缺封面使用设计中的抽象占位，不造真实图片或学习入口。
- 演示数据独立于应用启动及现有账号种子执行。提供至少 24 门合成课程，覆盖全部分类/难度、多个合成讲师及两级章节；专用合成学员的学习中、已完成和收藏数据覆盖多页、重叠、热度平局和跨页检索。合成完成记录必须明确标识演示用途，禁止写入真实个人账号。
- 数据脚本幂等、失败终止、无凭据或连接串；只能在确认的本地开发目标上显式运行。个人关系只绑定经使用者确认的专用合成账号，不根据用户名猜测或改写现有真实账户；账号凭据由现有安全机制在本机私密处理。运行前核验目标、备份及权限；不自动迁移、清库、删表或回滚真实数据。
- 2026-12-02 人工批准变更：本地 `TrainingDB` 中经使用者确认的演示账号 `student1` 可作为上述合成账号的限定例外；必须显式确认并核对用户名、用户 ID 和目标库。仅在授权的 `TrainingDB-Test` 使用合成测试身份验证该例外。使用者确认允许覆盖该账号与种子课程重叠的演示关系；不得修改其凭据或允许其他未确认账号。迁移与种子前仍须完成隔离验证及 T023 真实浏览器链路验收。

## 3. Order of work

1. Tech Lead 确认本次追溯修订并记录 G3，提交获批准的计划；随后以该批准提交为上游编写 Tasks 草稿，不代填审批。
2. 按任务先写 Application/Domain 失败用例，再实现实体、状态不变量及端口；Domain、Application 不引入外层依赖。
3. 为数据库约束、Migration、查询与竞争写隔离 SQL Server 测试；实现 EF 映射与适配，由工具生成 Migration，验证从空库及既有 001 基线升级与失败回滚。
4. 先写 API 契约与安全测试，再实现校验、路由、身份绑定、错误映射和审计；测试认证、防伪顺序和账号隔离。
5. 先写 URL、三态、交互和组件测试，再完成路由、导航、列表、详情、个人课程及状态同步；浏览器核对设计、键盘、主题与窄屏。
6. 准备独立幂等合成数据；隔离库验证成功后，待用户确认具体开发库和专用合成账号，再执行目标库迁移/种子；记录结果，不在本计划阶段访问或写入数据库。
7. 运行 §5 规定的测试、实际 SQL Server 并发与 Migration、前端浏览器和统一验证；保存原始输出，按项目选定的 MR/PR 流程提交草稿供人工评审。

## 4. Risks

| 风险 | 控制与验证 |
|---|---|
| 高风险：Migration / 数据 | 隔离 SQL Server 验证空库和已有基线升级、约束及事务回滚；目标库需单独确认并备份。回滚前评估数据影响并由用户确认，不自动删除。 |
| 高风险：认证、授权、防伪 | 每个接口绑定当前身份和 `student`；覆盖有效/无效令牌、401、403、跨用户访问，以及现有登录回归。 |
| 高风险：并发与状态 | 同一学员课程唯一索引、事务和 SQL Server 并发测试；重复报名不覆盖完成状态，收藏与报名互不影响。 |
| 数据真实性与隐私 | 合成讲师和专用合成账号；无凭据、连接串、真实个人资料或原始请求进入源码、日志、测试与对话；不把演示完成记录绑定真实用户。 |
| 搜索与分页 | 转义 SQL 通配字符，验证中文及跨页检索；Tab 和分类数量不得由当前页推算；测试空集、越界与稳定排序。 |
| 演示环境 | 不以 `VERIFY OK` 或跳过的 SQL Server 测试证明数据库验收；浏览器、SQL 环境不可用时相应验收保持未验证。 |

## 5. Proof

测试使用合成数据；以下命令在实现后运行，测试文件与方法以 §1 和 Tasks 细化。单独保留原始输出，不将计划中的验证当成已通过。

| AC | 验证方式 |
|---|---|
| AC-01、02、03、17 | Application、API 和 SQL Server：关键词/分类/难度组合、13 条以上分页、越界、空集、稳定排序与人数；`dotnet test apps/api/TrainingSystem.sln`。 |
| AC-04 | 前端组件及 Playwright：筛选、排序、页码 URL 分享/刷新和个人状态独立；`pnpm --dir apps/web test`、`pnpm --dir apps/web test:e2e`。 |
| AC-05、07、08 | API 及浏览器：详情、章→节、未开放提示、404 和返回。 |
| AC-06、16 | Application 及隔离 SQL Server：重复/并发报名、同值收藏并发、唯一索引、原有完成状态保持及失败回滚。 |
| AC-09、10、11、12 | Application、API、隔离 SQL Server 与浏览器：两个合成学员隔离、收藏刷新、重叠关系、全量 Tab 计数、合成完成与空状态。 |
| AC-13 | 前端组件和浏览器：列表/详情/我的课程四态、失败重试与写入反馈。 |
| AC-14、15、19 | API 集成：无效令牌 400 优先、有效令牌匿名 401、非学员 403、状态不变；浏览器验证安全回跳。 |
| AC-18 | 隔离 SQL Server：空库和 001 基线 Migration、两次种子幂等、字段与外键；人工检查合成资料及专用账号隔离。 |
| AC-20 | 组件、浏览器与人工：键盘、可见焦点、窄屏无横向溢出及状态辨识。 |
| AC-21 | Application/API 和浏览器：跨页匹配、课程名/讲师、检索变化回第一页、Tab 数量不变、URL 无检索词、空结果及清空。 |
| AC-22 | Application/API 和前端：至少两页、多分类、各筛选变化后全目录分类数和“全部”数不变。 |
| 完成定义 | `dotnet test apps/api/TrainingSystem.sln`；`pnpm --dir apps/web test`、`test:e2e`、`lint`、`build`；`pwsh ./scripts/verify.ps1`，需退出 0 且输出 `VERIFY OK`，完整原始输出附 MR/PR。 |

**高风险测试矩阵**：SQL Server 测试须证明实际连接隔离库并执行（非 `[SKIP]`）；分别覆盖并发首次报名、重复报名已完成课程、同值收藏/取消并发、两个用户隔离、缺失/无效防伪与 401/403、迁移升级、唯一约束及事务回滚。独立运行浏览器测试；任何环境不可用或跳过的项标记为未验证，不作为通过证据。

## 6. Policy check

| 条款 | PASS / N/A / CONFLICT | 理由 |
|---|---|---|
| C1 | PASS（草稿阶段） | 引用已获 G2 且状态文字已清理的 SPEC-002 提交；本次计划修订待 G3 确认，当前不实施代码或生成任务。 |
| C2 | PASS（计划） | 指定测试先行、同一 MR/PR、各 AC 验证及原始输出；尚未实施。 |
| C3 | PASS（计划） | 四层依赖、Cookie/Antiforgery、SQL Server 基线和工具生成 Migration。 |
| C4 | PASS（计划） | 只用合成数据和内部 ID；凭据私密提供、日志不记录敏感数据，演示记录不绑定真实个人账号。 |
| C5 | PASS（草稿阶段） | G2 和原 G3 记录见上游；本次修订的 G3 确认、审查与 G5 留给人工，未声称平台门禁已启用。 |
| C6 | PASS（计划） | 文件范围、契约与偏离流程明确；不新增依赖或部署配置。 |

## 7. Open questions

- OQ-001：服务器部署待定，不纳入本次范围。
- 开发库实际目标、备份和专用合成账号须在执行前由用户确认；这不是对真实库或任意账号的预授权。
- OQ-017、OQ-018 已按人工审批与确认处理；OQ-019 对应的本次追溯修订待 Tech Lead 确认 G3。

## 8. Complexity tracking

| 偏离原则 | 为何必要 | 为何拒绝更简单方案 |
|---|---|---|
| 隔离 SQL Server 并发及 Migration 验证 | SQL Server 约束、事务与升级属高风险。 | mock、SQLite 或跳过的测试不能证明真实 provider 行为。 |
| 服务端个人课程检索 | 在完整 Tab 集合中检索且保持分页和全量计数。 | 只过滤当前页会遗漏跨页匹配，全量加载不必要地扩展数据传输。 |
| 独立演示种子入口 | 合成个人状态必须与真实账号隔离，且不能在启动时隐式写库。 | 将关系直接写到现有用户或应用启动时自动种子可能伪造真实学习记录。 |

## 9. Deviation log

| 日期 | 偏离点 | 原因 | 批准人 |
|---|---|---|---|
| 2026-12-02 | 更新 `apps/web/tests/auth.spec.ts` 的课程中心导航预期，并将窄屏导航宽度断言改为容差比较。 | 启用课程中心侧栏入口后，原“不可用”断言已过时；浏览器布局存在无行为影响的子像素差异，容差比较保留了 288px 验收意图。 | really10（本会话明确批准范围扩展） |
| 2026-12-02 | 为已确认的 `student1` 演示账号增加严格限定的种子例外。 | 使用者要求在现有演示账号中验证课程状态；目标、身份、备份与覆盖需明确确认，其他保护不变。 | Tech Lead 人工签署变更草稿；用户确认已批准 |

## Approval

- 原计划批准：Tech Lead: Jason Cen · 日期：2026-12-02；见提交 `6e2af36d2de3a0b465cddeaaf85e57a805976425`。
- 本次修订确认：Tech Lead: Jason Cen 人工填写 · 日期：2026-12-02
