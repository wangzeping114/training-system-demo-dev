# 代码注释规范 — TrainingSystem Demo

> 版本：v1.0 ｜ 2026-12-04
> 职责：本文是「哪些代码必须写中文注释、写成什么格式」的**唯一真源**。分层、版本、目录与业务验收分别见 `ARCHITECTURE.md`、`TECH_STACK.md`、`PROJECT_STRUCTURE.md`、`TrainingSystemDemo要求.md`。
> 各 Agent 入口文件只放指向本文的指针，不复制正文。

## 1. 适用范围

- 适用：本次变更中新增或修改的手写代码（`.cs` / `.ts` / `.tsx`），包括测试代码中不自解释的用例意图。
- 不适用：EF Core Migration、`wwwroot/app/**` 构建产物、lockfile 及其他自动生成代码。这些文件禁止手工编辑，也不补注释。
- 注释语言：**中文**；标识符、类型名与框架术语保留英文原文。

## 2. 必须写的注释

### 2.1 C#（`apps/api/**`）

| 对象 | 要求 |
|---|---|
| public / protected 类型、方法、属性、接口成员 | XML 文档注释 `/// <summary>`；有参数、返回值或异常语义时补 `<param>` / `<returns>` / `<exception>` |
| Controller action 及其请求 / 响应 DTO 字段 | 必须写 XML 文档注释，`<summary>` 说明用途；多状态码或副作用写 `<remarks>`。OpenAPI / Scalar 直接消费这些文字 |
| 领域不变量、状态迁移、边界条件、兼容处理、故意不做的事 | 在代码旁写中文行内注释，说明**为什么**这样写 |
| 用例与端口接口（Application `Abstractions/`、Domain `Repositories/`） | 写清契约与调用约束，而不是复述方法名 |

### 2.2 TypeScript / TSX（`apps/web/**`）

- 导出的函数、组件、hook、类型工具：JSDoc `/** ... */`，说明职责、参数含义、返回值与副作用。
- `src/types/api.ts` 中字段含义不直观时加中文注释，写清与后端契约的对应关系。
- 权限判断、回跳校验、状态机、loading / empty / error 分支的**原因**写中文行内注释。
- 纯声明式 JSX 与样式类名不写注释。

## 3. 写法纪律

- 注释解释「为什么」和「约束」，不复述代码；`// 设置用户姓名` 这类无信息量注释禁止。
- 注释与代码同步修改；代码变更后留下过时注释视同缺失。
- 不在注释里复制 spec 的验收口径或设计文档内容。spec 仍是验收真源，注释只说明实现意图。
- 不写无结论的 `TODO` / `FIXME`；确需保留时写明原因与责任人，并登记到对应工件的 Open question。
- 注释不得包含密码、令牌、连接串或个人信息（见 `docs/policy/POLICY.md` C4）。
- 不为凑数给私有的一行简单方法加文档注释；判断标准是「下一个人不改代码能否理解意图」。

## 4. 完成与评审

- 实现者新增 / 修改代码时按本文补齐注释，注释与代码在同一变更、同一 PR；`implementer` 未完成注释不算完成任务。
- 评审按 `REVIEW.md` pass 5 检查：缺失或过时的中文注释属于可指向具体文件行的 finding；公开 API / DTO 注释缺失导致契约不明时按 Important 处理，其余按 Nit。
- 验证仍以 `pwsh ./scripts/verify.ps1` 输出 `VERIFY OK` 为准。注释质量由人工评审判定，不由脚本判定。

## 5. 变更

本文变更按 SDLC 框架维护处理（`docs/policy/POLICY.md` C1 窄例外）：先确认文件范围，保留人工评审 / 批准与验证证据，不伪造业务工件。
