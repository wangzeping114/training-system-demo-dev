---
applyTo: "apps/web/**"
---
# Frontend — React 19 / TypeScript 5 / Vite / Tailwind 4

只在本路径生效；通用约定见根级 `AGENTS.md`。

## 技术与目录

- 包管理 `pnpm`；入口 `apps/web/index.html`；源码在 `apps/web/src/`；类型集中放 `src/types/api.ts`。
- 别名 `@/* → ./src/*`；React Router 7 library mode，`createBrowserRouter` 且 `basename=/app`。
- shadcn/ui 统一用 **Base UI** 原语（`@base-ui/react`），组件源码落 `src/components/ui/**`；**不要混用 Radix 版示例**。
- Tailwind CSS 4 用 `@tailwindcss/vite`，`src/index.css` 以 `@import "tailwindcss";` 起头；dark mode 用 `<html>.dark` + localStorage + `matchMedia`。
- 图标用 `lucide-react`。服务端状态建议 TanStack Query v5，表单建议 React Hook Form + Zod。

## API 调用约定

- 统一 `src/lib/apiClient.ts` 封装 `fetch`：相对路径 `/api/...`，`credentials: "include"`，自动带 `X-XSRF-TOKEN`（由 `/api/antiforgery` 下发）。
- 401 跳 `/app/login?redirect=...`；回跳值为去除 `/app` 前缀的应用内路由，并由登录流程校验为安全站内路径；非 2xx 抛出可读错误。
- 不硬编码 API host；开发期由 Vite proxy 把 `/api` 转发到 `https://localhost:7152`。

## UI 与状态

- 每个数据视图必须实现 loading / empty / error 三态；成功态也要可区分。
- 描述符与文案由需求文档定义；本目录不新增业务规则，规则真源在 `specs/001-<slug>/spec.md`。
- 主题仅 light / dark / system 三种；不引入第四种主题状态。

## 注释

- 中文注释按 `docs/CODE_COMMENTS.md`：导出的函数 / 组件 / hook 写 JSDoc；权限判断、回跳校验、状态机写中文行内注释；`src/types/api.ts` 字段补中文说明。

## 构建与验证

- `vite.config.ts`：`base=/app/`，`build.outDir=../api/src/TrainingSystem.Api/wwwroot/app`，`emptyOutDir=true`。
- **不要**把产物输出到 `apps/web/dist`；`wwwroot/app/**` 是构建产物，禁止手工编辑。
- 在 `apps/web/` 下 `pnpm install` / `pnpm lint` / `pnpm build`；仓库根统一入口 `pwsh ./scripts/verify.ps1`。
- 修改接口消费方式时，同步检查 `src/types/api.ts` 与后端 `/api` 契约，不新增浮动版本依赖。
