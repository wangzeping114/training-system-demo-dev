# TrainingSystem Demo

## What this repo is

内部培训系统 Demo。单一 ASP.NET Core 10 MVC 进程同时提供 API、Cookie 认证与 React 19 前端静态资源（`/app/**`）；当前**只按本地开发环境**设计，服务器部署方式待定。

读文档顺序：`docs/README.md`（索引与真源声明）→ `docs/TECH_STACK.md`（版本唯一真源）→ `docs/ARCHITECTURE.md`（分层与边界）→ `docs/PROJECT_STRUCTURE.md`（目录与工件）。业务功能与验收口径见 `docs/TrainingSystemDemo要求.md`。

涉及 SDLC 基线、Copilot 配置、工件模板或门禁时，另读 `docs/AI-Native-SDLC-Playbook.md`、`.github/skills/sdlc-artifacts/SKILL.md` 与 `REVIEW.md`。

## Commands

全部在仓库根执行：

- Verify: `pwsh ./scripts/verify.ps1`（必须输出 `VERIFY OK`；未完成的部分会打印 `[SKIP]`，脚本本身失败时非零退出）
- Backend: `dotnet build apps/api/TrainingSystem.sln` / `dotnet test apps/api/TrainingSystem.sln`（在 `apps/api/` 下亦可）
- Frontend: `pnpm --dir apps/web lint` / `pnpm --dir apps/web build`
- Dev: `dotnet run --project apps/api/src/TrainingSystem.Api --launch-profile https`（`https://localhost:7152`）；`pnpm --dir apps/web dev`（`http://localhost:5173`，`/api` 代理到 API）

## Architecture

- 依赖方向固定：`Api → Infrastructure → Application → Domain`。`Domain` 不引用 EF Core / ASP.NET Core；`Application` 只依赖 Domain；跨层通过端口（接口）调用。
- 不建 `Views/`；Controller 只返回 JSON，界面全部由 React 提供。前端 `vite build` 输出到 `apps/api/src/TrainingSystem.Api/wwwroot/app`，由 Kestrel 以静态文件 + `MapFallbackToFile` 提供。
- 认证：Cookie Authentication + Antiforgery；unsafe 方法要求 `X-XSRF-TOKEN`。SSO 只保留 `IExternalAuthProvider` / OAuth2/OIDC 扩展点，Demo 不实现具体身份源。
- 数据：SQL Server 2019（15.x，兼容级别 150），避免 2022 独有语法；EF Core Migration 生成，不手写生成物。连接串只放用户机密 / 环境变量 / `appsettings.Development.json`，不入库。

## Conventions

- 技术版本只认 `docs/TECH_STACK.md`；目录只认 `docs/PROJECT_STRUCTURE.md`；边界只认 `docs/ARCHITECTURE.md`。不要在此文件复制它们的细节。
- 前端 shadcn/ui 统一用 **Base UI** 原语（`@base-ui/react`），不要混入 Radix 版示例；别名 `@/* → ./src/*`，React Router `basename=/app`。
- 金额/分数用 `decimal`，时间 `datetime2`，仅日期 `DateOnly`，状态 `tinyint` + 枚举映射；字符串显式长度。
- 不新增依赖（NuGet / pnpm），除非 `plan.md` 明列并经 Tech Lead 批准。
- 新增或修改的手写代码必须写中文注释，规则唯一真源是 `docs/CODE_COMMENTS.md`：公开 API / DTO 写文档注释，业务逻辑写「为什么」；生成物不补。

## Verifying your work（完成定义）

- 运行 `pwsh ./scripts/verify.ps1`，只有输出 `VERIFY OK` 算通过。
- 把原始输出贴进 MR/PR，不接受"测试通过"这类文字结论。
- 测试失败时修代码，不改测试断言；修 bug 先加失败测试再改实现。
- 实现偏离 `plan.md` 时，在同一提交更新 Deviation log。

## SDLC obligations

- 业务功能或行为变更走 `intent → spec → plan → tasks → diff+tests → MR/PR`；先读该功能的 `specs/001-<slug>/spec.md` 与 `plan.md`，缺失时先要求补齐，不凭描述直接编码。
- SDLC 框架初始化或维护不是业务功能：不得伪造业务 intent/spec/tasks；须以已确认的文件范围为依据，保留人工评审、批准记录和验证证据。具体边界见 `docs/policy/POLICY.md` C1。
- 只生成草稿，通过项目选定的 MR/PR 流程提交；产物头部填齐 ID / Feature / Status / Author / Source Record / Policy Version。
- 模板唯一真源在 `docs/templates/`，不可协商规则在 `docs/policy/POLICY.md`，疑点登记在 `specs/000-project/open-questions.md`。
- UI 设计文档统一在 `refs/design/`，`spec.md` 只引用路径 + 版本/commit SHA，不复制设计内容。
- 遇到政策冲突、需求歧义、缺验收标准：停下并列 Open question，不自行假设。
- Agent 不得批准自己的产物；合并由 CODEOWNER 通过分支保护完成。

## Things agents get wrong（累计纠正，勿删）

- 把 Demo 的本地 Kestrel 运行写成服务器部署（nginx / systemd / IIS）——服务器方案待定，不要补造。
- 在 Domain 层引用 EF Core 或 ASP.NET Core 类型。
- 混用 shadcn/ui 的 Radix 与 Base UI 示例。
- 把前端 build 输出目录写到 `apps/web/dist`——必须是 `apps/api/src/TrainingSystem.Api/wwwroot/app`。
- 硬编码连接串、种子账号密码或 XSRF token。
- 在服务器部署方案未定前创建 `deploy/` 下的实质配置。
- 新增/修改代码不写中文注释（公开 API / DTO 无文档注释、业务逻辑无「为什么」说明）——规则见 `docs/CODE_COMMENTS.md`；WorkBuddy 桌面端另需 `.codebuddy/skills/code-comments/SKILL.md` 常驻生效。

> 同一错误出现第二次，纠正方法必须写进本段。
