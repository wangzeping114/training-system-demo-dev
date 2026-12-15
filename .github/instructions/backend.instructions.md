---
applyTo: "apps/api/**"
---
# Backend — .NET 10 / ASP.NET Core 10 MVC / EF Core 10

只在本路径生效；通用约定见根级 `AGENTS.md`。

## 分层与依赖

- 目录：`apps/api/src/TrainingSystem.{Domain,Application,Infrastructure,Api}/`；测试在 `apps/api/tests/`。
- 依赖方向 `Api → Infrastructure → Application → Domain`，不得反向引用。
- `Domain`：Entity / ValueObject / `IDomainEvent` / 仓储接口；**不引用 EF Core、ASP.NET Core 或任何框架包**。
- `Application`：用例、DTO 与端口，只依赖 Domain；业务不变量在内层以普通代码保证，不引用 FluentValidation、MediatR 或 ASP.NET Core。
- `Infrastructure`：`TrainingDbContext`、实体配置、Migrations、仓储实现、Serilog、当前用户与密码哈希。
- `Api`：组合根；Controller、中间件、静态文件、配置入口；在请求边界使用 FluentValidation 并映射为 `ProblemDetails`；**不建 `Views/`**，只返回 JSON。

## 编码约定

- C# 14，`nullable` 与 `ImplicitUsings` 由 `Directory.Build.props` 统一管理；不要在每个项目重复设置。
- 金额/分数用 `decimal`；时间 `datetime2`；仅日期 `DateOnly`；状态 `tinyint` + 枚举映射；字符串显式长度，避免滥用 `nvarchar(max)`。
- 表名命名风格统一，主键 `Id`，审计字段 `CreatedAt` / `UpdatedAt`。
- Cookie 认证：`HttpOnly` + `SameSite=Lax` + `SecurePolicy=Always`（本地 HTTPS 开发证书）；admin / 普通用户用 Policy 标注，不写散落的 `if (role == ...)`。
- 所有 unsafe 方法要求 `X-XSRF-TOKEN`；401 返回 JSON 提示，由前端跳 `/app/login`。
- SSO 只保留 `IExternalAuthProvider` / OAuth2/OIDC 扩展点，Demo **不实现**具体 provider。
- 中文注释按 `docs/CODE_COMMENTS.md`：public / protected 成员与 Controller action、请求 / 响应 DTO 写 XML 文档注释（供 OpenAPI / Scalar 消费）；不变量与状态迁移写中文行内注释；Migration 是生成物，不补注释。

## 数据与生成物

- SQL Server 2019（15.x，兼容级别 150）：不用 `DATE_BUCKET` 等 2022 独有语法，不依赖原生 `json` 类型。
- 连接串只放用户机密 / 环境变量 / `appsettings.Development.json`；禁止入库或写进日志。
- Migration 用 `dotnet ef migrations add` 生成；不手写 Migration 文件、不编辑生成物。

## 验证

- 在 `apps/api/` 下 `dotnet build TrainingSystem.sln`、`dotnet test TrainingSystem.sln`。
- 仓库根统一入口：`pwsh ./scripts/verify.ps1`，必须输出 `VERIFY OK`。
- 新增或修改接口时同步检查 `Program.cs` 的静态文件 / SPA fallback 与 `/health`、`/api/antiforgery` 契约。
