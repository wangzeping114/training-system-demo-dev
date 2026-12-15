# POLICY.md — TrainingSystem Demo 不可协商规则

版本：1.1 · 日期：2026-11-29 · 批准人：Tech Lead: Jason Cen

> 本文是项目级不可协商规则。版本与选型见 `docs/TECH_STACK.md`，目录见 `docs/PROJECT_STRUCTURE.md`，边界见 `docs/ARCHITECTURE.md`；本文只写"不许做什么"和"必须怎么做"。

## C1 · 产物链

- 业务功能或行为变更必须有 `intent → spec → plan → tasks`，且状态与引用一致；不可跳过闸门。
- 产物落 `specs/001-<slug>/`（或 `changes/CR-xxx/`），模板取 `docs/templates/`；头部字段不得留空。
- 业务变更的 `plan.md` 非 `Approved` 不得出现代码 diff；`待确认` 项不得进入已批准的 plan / tasks。
- SDLC 框架初始化或维护（仅限 Agent/Skill/Prompt/Instructions、工件模板、策略、验证与配置回归资产）不要求伪造业务 intent/spec/tasks；须先确认并记录文件范围和变更计划，仍须人工评审、批准、验证及保留证据。此例外不适用于业务功能或行为变更。

## C2 · 测试与完成定义

- 每条任务先写验收方式；测试与实现在同一 MR/PR。
- 修 bug 先加失败测试并确认红灯，再改实现；**禁止修改既有断言**让测试变绿。
- 完成前跑 `pwsh ./scripts/verify.ps1`，输出 `VERIFY OK` 且原始输出贴进 PR；不接受文字结论。

## C3 · 架构与数据不变量

- 依赖方向固定 `Api → Infrastructure → Application → Domain`；Domain 不引用 EF Core / ASP.NET Core。
- 不建 Razor Views；前端产物只输出到 `apps/api/src/TrainingSystem.Api/wwwroot/app`。
- 认证用 Cookie Authentication + Antiforgery；unsafe 方法必须校验 `X-XSRF-TOKEN`；SSO 只保留扩展点。
- 数据库基线 SQL Server 2019（兼容级别 150），不使用 2022 独有语法；金额/分数 `decimal`、时间 `datetime2`、仅日期 `DateOnly`、状态 `tinyint` + 枚举映射。
- EF Core Migration 由工具生成；生成物与 `wwwroot/app/**` 禁止手工编辑。

## C4 · 敏感信息与凭据

- 密码、令牌、连接串、密钥、个人信息不进代码、配置、日志、错误信息、测试数据与对话。
- 种子账号密码从配置/环境变量读取后用 `PasswordHasher` 生成哈希，不硬编码明文。
- 日志/遥测只用内部 ID 或合成数据；授权与导出需留痕。口径未定的数据处理登记 Open question，不自设规则。

## C5 · 审批与审计

- G1 意图接受（PO）、G2 规格批准（PO，高风险加 Tech Lead）、G3 计划批准（工程师/Tech Lead）、G5 合并（CODEOWNER）不可省略。
- Agent 只产出草稿；批准、验证输出、裁决、事故记录全部写回 Git 或所选评审/CI 平台的可审计记录，不依赖 AI 会话。
- **1 人团队可合并批准角色**（同一人依次履行 PO / Tech Lead / CODEOWNER 职责），但必须启用 Playbook 附录 D 的 Solo Mode 补偿控制：独立上下文 Agent 复核、时间隔离、批准理由留痕、CI 硬门禁。高风险变更仍需第二人抽检；确实无第二人时用对抗式 Agent + 隔夜复审 + eval 覆盖，并在批准理由中写明。
- 自审不得跳过 G1 / G3 / G5；平台侧须允许创建者通过自己的合并请求（CodeUp 保护分支规则"允许创建者通过"设为"是"），否则流程死锁。

## C6 · 变更边界

- 不修改生成物与受保护路径；新增依赖或改变公开 API 语义须在 `plan.md` 明列并批准。
- 实现偏离计划时在同一提交更新 `plan.md` 的 Deviation log。
- **服务器部署方式待定**：不创建 nginx / systemd / IIS 等实质部署配置，不把本地 Kestrel 写成生产方案。

## 风险分级

| 级别 | 类型 | 额外要求 |
|---|---|---|
| 常规 | 一般页面与只读接口 | 工程师批准 plan，CODEOWNER 合并 |
| 高风险 | 认证/授权、Migration、金额或分数计算、数据导出 | G2/G3 需 Tech Lead 参与，测试用例矩阵单独列出 |
| 受监管 | 涉及真实个人资料 | 需合规评审与访问留痕，未裁决前不得实现 |

## 修订

条款变更走 PR，由 CODEOWNER 批准；版本号递增，并在 `AGENTS.md` / `.github/copilot-instructions.md` 同步引用。
