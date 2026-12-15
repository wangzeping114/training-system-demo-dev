# Repository instructions — TrainingSystem Demo

## 先读什么

1. `docs/README.md` —— 文档索引与真源声明
2. `docs/TECH_STACK.md` —— 版本与选型（唯一真源）
3. `docs/ARCHITECTURE.md` —— 分层、认证、集成边界
4. `docs/PROJECT_STRUCTURE.md` —— 目录与工件约定
5. `AGENTS.md` —— 跨工具约定与验证命令

业务功能与验收口径见 `docs/TrainingSystemDemo要求.md`；本文不复制上述内容。

## Process obligations（每条变更都适用）

- 先读该功能的 `specs/001-<slug>/spec.md` 与 `plan.md`；没有 spec 时先要求补，不要凭描述直接编码。
- 业务变更产物链：`intent.md → spec.md → plan.md → tasks.md → diff+tests → MR/PR`。每份产物头部填齐 ID / Feature / Status / Author / Source Record / Policy Version；状态按 `docs/templates/` 模板推进。
- 模板唯一真源：`docs/templates/`；不可协商规则：`docs/policy/POLICY.md`；疑点：`specs/000-project/open-questions.md`。
- SDLC 框架初始化/维护按 `docs/policy/POLICY.md` C1 的窄例外处理，不创建虚构的业务工件。
- 可复用流程以 `.github/skills/` 为真源；`.github/prompts/` 是受支持 Copilot 表面的快捷入口，不得假设所有产品界面都能发现或执行。
- 只生成草稿，通过项目选定的合并请求流程提交；批准栏由人填写，Agent 不得代填，也不得批准自己的产物。
- 遇到政策冲突、需求歧义、缺验收标准：停下并列 Open question，不自行假设。

## Coding standards

- 分层依赖方向固定：`Api → Infrastructure → Application → Domain`；Domain 不引用框架包。
- 不建 Razor Views；Controller 只返回 JSON。前端 shadcn/ui 用 Base UI 原语，不混 Radix 示例。
- 不修改生成物、Migration 生成文件与 `wwwroot/app/**` 构建产物；不新增依赖，除非 plan 明列并批准。
- 路径特定规范见 `.github/instructions/backend.instructions.md` 与 `frontend.instructions.md`。
- 新增或修改的手写代码必须按 `docs/CODE_COMMENTS.md` 写中文注释；公开 API / DTO 的文档注释与业务逻辑的意图注释属于完成定义，生成物不适用。

## Testing obligations

- 每个功能变更都要有对应测试，测试与实现同 PR；Demo 阶段至少覆盖 Application 层关键用例（xUnit）。
- 配置回归用例位于仓库根 `evals/`；它们验证 Copilot/SDLC 配置行为，不替代功能规格与应用测试。
- 修 bug：先写失败测试 → 确认红灯 → 再改实现；禁止修改既有断言来"让测试变绿"。
- 完成前运行 `pwsh ./scripts/verify.ps1`，只有输出 `VERIFY OK` 算通过；原始输出贴进 PR。

## Documentation obligations

- 实现偏离 `plan.md` 时，在 Deviation log 记录原因，并同步相关 AC；不生成与 spec 重复的说明文档。
- 稳定后的设计结论进 `docs/adr/`，原始工作工件保留在 `specs/` 作审计记录。
- 服务器部署方式待定：不要创建实质部署配置，相关描述保持"待定"。
