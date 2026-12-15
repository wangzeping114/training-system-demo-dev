# 内部培训系统 Demo — 架构与边界定义

> 版本：v1.0（从原 `TECH_STACK.md v0.7` 拆分）｜日期：2026-11-25
> 职责：**只回答「系统怎么跑、边界在哪」**。具体库与版本见 `TECH_STACK.md`；目录树与工件约定见 `PROJECT_STRUCTURE.md`；文档导航见 `README.md`。
> 业务功能清单与验收口径见 `docs/TrainingSystemDemo要求.md`。

---

## 1. 总体架构

```mermaid
flowchart LR
    B[浏览器<br/>React 19 SPA] -->|同域 HTTPS| H[ASP.NET Core 10 MVC Host]

    subgraph H[API 进程 / 单一应用进程]
        ST[静态资源 /app/*<br/>index.html + assets] --> AU[认证 / 授权中间件<br/>Cookie + Antiforgery]
        AU --> API[MVC Controllers<br/>Web API]
        API --> APP[Application 层<br/>CQRS / DTO / Validation]
        APP --> DOM[Domain 层<br/>聚合 / 值对象 / 领域事件]
        APP --> INF[Infrastructure 层<br/>EF Core / 仓储 / 日志]
    end

    INF --> DB[(SQL Server<br/>2019 基线 / 兼容 2022)]

    B -.开发期 Vite proxy /api.-> H
```

当前只按本地开发环境设计：一个 ASP.NET Core MVC 进程同时提供 API、认证和前端静态资源，避免跨域 Cookie 问题。服务器部署方式待定，本文不包含服务器部署配置。

---

## 2. 分层职责与依赖方向

**依赖方向**：`Api → Infrastructure → Application → Domain`。

- `Domain`：不依赖任何框架包，不引用 EF Core、不引用 ASP.NET Core。承载 Entity / ValueObject / `IDomainEvent` / 仓储接口（端口）。
- `Application`：只依赖 Domain。承载 Command / Query / DTO / Validator，以及 `IUnitOfWork`、`ICurrentUser` 等端口。
- `Infrastructure`：依赖 Domain + Application abstractions。承载 `TrainingDbContext`、实体配置、Migrations、仓储实现、日志与当前用户实现。
- `Api`：组合根（ASP.NET Core MVC），依赖以上三层。承载 Controller、中间件、静态资源与配置入口。

跨层调用通过接口（端口）完成。各层对应的目录树见 `PROJECT_STRUCTURE.md`。

**Views 边界**：不建 `Views/` 目录——所有界面由 React 提供，MVC Controller 只返回 JSON。

---

## 3. 认证与授权

### 3.1 本地账号模式（Demo 采用）

- 账号数据存放 SQL Server 本地库：`Users` 聚合/实体 + 角色字段（或 `UserRoles`），由 EF Core Migration 建表并写入种子账号；Demo 不接 AD、不接企微。
- 登录接口 `POST /api/auth/login` 校验账号密码（密码用 `PasswordHasher<T>` 的 PBKDF2，不要明文/MD5），成功后 `HttpContext.SignInAsync` 写入 HttpOnly Cookie。
- `GET /api/auth/me` 返回当前用户（id、显示名、角色），前端据此渲染菜单和路由守卫。
- 角色按需求文档定义；本期只考虑学员角色，并保留基于角色的授权能力。教师和管理员不在本期范围内。
- 登录时「记住我」默认不勾选：不勾选使用浏览器会话 Cookie；勾选使用 30 天固定有效期的持久 Cookie，不自动续期。会话 Cookie 仍受服务端认证票据有效期限制，接受浏览器会话恢复可能保留会话的行为。

关键 Cookie 选项（示例中的 8 小时与滑动续期为默认票据设置；勾选「记住我」须按登录结果单独设置 30 天固定有效期并禁止续期）：

```csharp
.AddCookie(o => {
    o.Cookie.Name = "Training.Auth";
    o.Cookie.HttpOnly = true;
    o.Cookie.SameSite = SameSiteMode.Lax;
    o.Cookie.SecurePolicy = CookieSecurePolicy.Always; // 本地用 HTTPS 开发证书即可
    o.SlidingExpiration = true;
    o.ExpireTimeSpan = TimeSpan.FromHours(8);
    o.LoginPath = "/api/auth/unauthorized";   // 返回 401 + 提示，由前端跳 /app/login
    o.AccessDeniedPath = "/api/auth/forbidden";
});
```

CSRF：Cookie 认证下所有 unsafe 方法（POST/PUT/PATCH/DELETE）要求 `X-XSRF-TOKEN` 头，token 由 `/api/antiforgery` 下发并写入 XSRF Cookie；因为同域访问，也可叠加 `Origin` / `Referer` 校验。

### 3.2 SSO 预留（标准 OAuth2/OIDC，Demo 不实现，仅保留扩展点）

- 认证层不要写死「账号密码」逻辑：抽象 `IExternalAuthProvider`，或直接利用 ASP.NET Core 的 OAuth2/OIDC handler 体系；不同身份源用不同 provider 实现，互不影响。
- 通用接入流程：`/api/auth/external/{provider}/start`（带 `state`）→ 身份源回调 → 用 code 换用户标识 → 映射/创建本地用户 → `SignInAsync` 写入**同一种 Cookie** → 跳回前端。
- 企微只是其中一种 provider（扫码登录走 OAuth2）；后续也可能是企业自有 IdP、Microsoft Entra ID 或其他标准 OIDC 实现。具体 provider 按需增加，Demo 阶段不实现。
- 前端契约保持不变（仍以 `/api/auth/me` 为准），新增 SSO 不影响业务代码。

---

## 4. 前后端集成与本地运行

### 4.1 开发期

- 前端 `pnpm dev` 运行在 `http://localhost:5173`，通过 Vite proxy 把 `/api/**` 转发到 API。
- API 独立运行 `https://localhost:7152`；Query 客户端统一请求相对路径 `/api/...`。
- 如需直连调试，API 开启 CORS 并 `AllowCredentials()`，限定来源为 `http://localhost:5173`。

### 4.2 构建与本地托管

1. 在 `apps/web/` 下 `pnpm build`，产物直接输出到 `apps/api/src/TrainingSystem.Api/wwwroot/app`（Vite 配置见 `TECH_STACK.md`）。
2. API 启动时注册静态文件中间件和 SPA fallback：

```csharp
// Program.cs（关键片段）
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(o => { /* 见第 3 节 */ });
builder.Services.AddAntiforgery(o => o.HeaderName = "X-XSRF-TOKEN");
builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

app.UseStaticFiles();                 // /app/assets/**
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();                 // /api/**

// 非 /api 的未匹配路径回退到前端入口，支持 React Router 深链接
app.MapWhen(ctx => ctx.Request.Path.StartsWithSegments("/api"),
    b => b.Run(ctx => { ctx.Response.StatusCode = 404; }));
app.MapFallbackToFile("app/index.html");

app.Run();
```

3. 缓存策略：带 hash 的 `/app/assets/**` 可设长缓存；`index.html` 设 `no-cache`，避免更新后仍加载旧入口。

**本地运行约定**

- 在仓库根运行 `dotnet run --project apps/api/src/TrainingSystem.Api --launch-profile https`，使用 `launchSettings.json` 中的 HTTPS 开发证书配置，访问 `https://localhost:7152`；`Cookie.SecurePolicy = Always` 在本地同样适用。显式选择 `https` 启动配置，避免默认选择只监听 HTTP 7151 的配置。
- `MapFallbackToFile` 支持 React Router 深链接，本地不需要额外 rewrite 规则。
- **服务器部署方式待定**：不展开服务器托管、TLS 终止、反向代理或密钥持久化等配置；确定方案后再单独补充。

### 4.3 前端 API 调用约定

```ts
async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": getXsrfToken(), // 由 /api/antiforgery 返回
      ...init.headers,
    },
  });
  if (res.status === 401) {
    const redirect = location.pathname.startsWith("/app/")
      ? location.pathname.slice("/app".length) + location.search + location.hash
      : "/dashboard";
    location.assign(`/app/login?redirect=${encodeURIComponent(redirect)}`);
    throw new Error("Unauthorized");
  }
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}
```

---

## 5. 数据库与持久化约定

- 基线为 SQL Server 2019（15.x），兼容级别 150；DDL 和查询避免使用 2022 独有语法（如 `DATE_BUCKET`、原生 `json` 类型），保证后续可平滑升级到 2022。
- 连接字符串放 `appsettings.Development.json` / 环境变量 / 用户机密；禁止入库到代码库。
- EF Core Migration 由 `dotnet ef migrations add` 生成，Demo 启动时可 `Database.Migrate()` 或单独执行 SQL 脚本（推荐后者更可控）。
- 命名约定：表名 PascalCase 复数或单数保持统一；主键 `Id`；审计字段 `CreatedAt` / `UpdatedAt`（`datetime2`）。
- 类型约定：金额/分数用 `decimal`；时间用 `datetime2`；仅日期用 `DateOnly`；状态字段用 `tinyint` + 枚举映射；字符串显式长度，避免滥用 `nvarchar(max)`。
- 中文数据：确认数据库排序规则（如 `Chinese_PRC_CI_AS`）与业务需求一致。
- Demo 种子数据：少量用于联调的样例账号与样例业务数据（具体业务数据不在本文定义，见需求文件）；账号密码从配置/环境变量读取后由 `PasswordHasher` 生成哈希，不硬编码明文。

---

## 6. 开放问题

- **服务器部署方式待定**：当前不纳入基线；确定后再补充托管方式、TLS 终止、反向代理与密钥持久化配置。
