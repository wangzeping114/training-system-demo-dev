# 内部培训系统 Demo — 技术栈与版本基线

> 版本：v1.1（从原 `TECH_STACK.md v0.7` 拆分）｜日期：2026-11-27
> v1.1 变更：前端工具链基线更新为 React 19.3.1、Node.js 24.20.0 与 pnpm 12.23.0。
> 职责：**只回答「用什么、什么版本」**。系统怎么跑见 `ARCHITECTURE.md`；文件放哪见 `PROJECT_STRUCTURE.md`；文档导航见 `README.md`。
> 业务功能清单与验收口径见 `docs/TrainingSystemDemo要求.md`，本文不展开业务细节。

---

## 1. 选型总表（本文是版本与选型的唯一真源）

| 层次 | 选型 | 关键约束 / 说明 |
|---|---|---|
| 后端运行时 | **.NET 10 SDK / C# 14**，ASP.NET Core 10.0 MVC | Controller-based Web API；**不使用 Razor Views**，界面全部由 React 提供 |
| 架构风格 | DDD 四层（Domain / Application / Infrastructure / Api） | 分层职责与依赖方向见 `ARCHITECTURE.md` |
| ORM / 数据访问 | **EF Core 10.0** + `Microsoft.EntityFrameworkCore.SqlServer` 10.x | Code First + Migration；`nullable` / `ImplicitUsings` 由 `Directory.Build.props` 统一管理 |
| 数据库 | **SQL Server 2019（15.x）**，兼容级别 150 | 避免使用 2022 独有特性，保证可平滑升级到 SQL Server 2022（16.x）；产品版本以本行为准 |
| 前端框架 | **React 19.3.1**（`react` / `react-dom` 同版本） | React 不采用 LTS 发布轨道；shadcn/ui `latest` 支持 React 19 与 Tailwind v4 |
| 前端语言 | **TypeScript 5.x** | 严格模式；API 响应类型集中放 `src/types/api.ts` |
| 构建工具 | **Vite**（当前版本）+ `@vitejs/plugin-react` | Node.js **24.20.0**（本机开发基线；Node 24 LTS） |
| 包管理 | **pnpm 12.23.0** | 减少 React 19 peer dependency 噪音；如启用 workspace 在根加 `pnpm-workspace.yaml` |
| 样式 | **Tailwind CSS 4** | `@tailwindcss/vite` 插件；`src/index.css` 以 `@import "tailwindcss";` 起头 |
| 组件库 | **shadcn/ui**，底层原语选 **Base UI** | 初始化时选 Base UI；官方包名 `@base-ui/react`；组件源码落在 `src/components/ui/**`，可自由改；**不要混用 Radix 版示例** |
| 图标 | **lucide-react** | 与 shadcn/ui 官方示例一致 |
| 路由 | **React Router 7**（library mode，`createBrowserRouter`） | `basename` 设为 `/app`，与后端静态资源路径一致 |
| 主题 | light / dark / system | `<html>` 上切换 `.dark`；localStorage 持久化；system 用 `matchMedia("(prefers-color-scheme: dark)")` 解析 |
| 服务端状态 | TanStack Query v5（建议） | 统一处理 loading / error / 缓存 / refetch |
| 表单 | React Hook Form + Zod（建议） | shadcn `Field` 组件同时支持两者 |
| HTTP | 统一 `apiClient` 封装 `fetch` | `credentials: 'include'`，自动附带 XSRF token |
| 代码规范 | ESLint + Prettier；路径别名 `@/* → ./src/*` | 与 shadcn 安装文档保持一致 |
| 交付形态 | 前端 `vite build` → ASP.NET Core MVC 的 `wwwroot/app`，**与 API 同域** | 由 Kestrel 以静态文件提供；运行时细节见 `ARCHITECTURE.md` |
| 认证 | **Cookie Authentication**（表单登录 + 加密票据） | ASP.NET Core 中「标准表单登录」的官方实现；预留 OAuth2/OIDC 扩展点；设计见 `ARCHITECTURE.md` |
| Demo 账号 | 本地账号库（SQL Server + EF Core） | 不接 AD / 企微；密码用 `PasswordHasher<T>` 的 PBKDF2 |
| 运行形态 | 本地开发环境：Kestrel + HTTPS 开发证书 | 服务器部署方式待定，不纳入基线 |
| API 文档 | OpenAPI + Scalar UI（或 Swagger UI） | 前端可据此生成 TS 类型（可选） |
| 请求校验 | FluentValidation（API 层） | Controller 请求边界校验，错误映射为 ProblemDetails；Application 不引用该库 |
| Application 用例 | 显式用例 / 服务 | Demo 不引入 MediatR；Application 只依赖 Domain |
| 对象映射 | Mapster 或手写映射 | Demo 规模建议手写或 Mapster，避免引入过重配置 |
| 日志 | Serilog | File sink 按天滚动文本日志 + Console sink；关联 ID 由中间件写入日志上下文 |
| 健康检查 | `AddHealthChecks()` + `/health` | 便于本地自检 |
| 测试 | xUnit（+ EF Core InMemory / SQLite 做轻量测试） | Demo 阶段至少覆盖 Application 层关键用例 |

---

## 2. 选型澄清

- **MVC 是官方支持的 Web 框架**：ASP.NET Core MVC 自 1.0 起即受官方支持，10.0 完全支持；Controller / Action、过滤器、模型绑定、授权策略都能正常使用。本项目只用 MVC 的 Web API 能力为 React 提供接口，不建 `Views/` 目录。
- **表单登录 = Cookie Authentication**：浏览器表单提交、服务端校验、加密票据写 Cookie，体验与传统 FormsAuthentication 一致；实现类型是 `CookieAuthenticationHandler`，不再是 .NET Framework 的 `FormsAuthentication` 类。
- **SSO 是扩展点而非本次选型**：Demo 只实现 OAuth2/OIDC provider 抽象与接入流程的预留，企微只是其中一种 provider，不实现具体身份源。见 `ARCHITECTURE.md`。
- **同域交付**：前端打包产物由同一个 ASP.NET Core 应用以静态文件方式提供（`/app/**`），配合 `MapFallbackToFile` 支持 React Router 深链接，避免跨域 Cookie 问题。

---

## 3. 前端关键配置

```ts
// apps/web/vite.config.ts
import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  base: "/app/",                       // 与后端 MapFallbackToFile 路径一致
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  server: {
    proxy: {
      "/api": { target: "https://localhost:7152", changeOrigin: true, secure: false },
    },
  },
  build: { outDir: "../api/src/TrainingSystem.Api/wwwroot/app", emptyOutDir: true },
})
```

```css
/* apps/web/src/index.css — Tailwind v4 + shadcn 主题令牌（示意） */
@import "tailwindcss";
@custom-variant dark (&:is(.dark *));

:root { --background: #fff; --foreground: #0f172a; /* ... */ }
.dark { --background: #0f172a; --foreground: #f8fafc; /* ... */ }
```

> Base UI 与 Radix 的组件示例不可混用：官方文档现已提供双版本，团队统一按 Base UI 一套写。

---

## 4. EF Core 10 / SQL Server 2019 注意点

复杂类型集合映射到 JSON 列时，SQL Server 2019（以及 2022）会以文本列存储 JSON；只有 SQL Server 2025 / Azure SQL 默认使用原生 `json` 类型。Demo 如无强需求，避免依赖原生 JSON 类型能力。数据建模层的字段类型与命名约定见 `ARCHITECTURE.md`。

---

## 5. 参考依据（选型相关）

- .NET 10 / ASP.NET Core 10 新特性：https://learn.microsoft.com/dotnet/core/whats-new/dotnet-10/overview
- ASP.NET Core MVC 概览（自 1.0 起支持）：https://learn.microsoft.com/aspnet/core/mvc/overview
- Kestrel Web 服务器（ASP.NET Core）：https://learn.microsoft.com/aspnet/core/fundamentals/servers/kestrel
- EF Core 10 新特性：https://learn.microsoft.com/ef/core/what-is-new/ef-core-10.0/whatsnew
- shadcn/ui + Vite 安装（Tailwind 4 / `@tailwindcss/vite` / 别名配置）：https://ui.shadcn.com/docs/installation/vite
- shadcn/ui Base UI 支持说明（2026-01）：https://ui.shadcn.com/docs/changelog/2026-01-base-ui
- shadcn/ui Vite 暗色模式（class + system）：https://ui.shadcn.com/docs/dark-mode/vite
- Base UI 快速开始（包名 `@base-ui/react`）：https://base-ui.com/react/overview/quick-start
