# 文档索引 — 请先读本页

> 版本：v1.1 ｜ 2026-12-04
> v1.1 变更：登记代码中文注释规则真源 `CODE_COMMENTS.md`。
> 本页只做导航与真源声明，**不复制任何决策内容**。需要结论时按下表进入对应文档。

## 1. 按任务读哪份

| 你要做的事 | 先读 |
|---|---|
| 选库、定版本、改依赖、前端配置 | `TECH_STACK.md` |
| 改分层、认证、集成方式、数据建模 | `ARCHITECTURE.md` |
| 新建目录/文件、写 spec、看命令与提交约定 | `PROJECT_STRUCTURE.md` |
| 写业务功能与验收口径 | `TrainingSystemDemo要求.md` |
| 写/改代码注释（中文注释规则） | `CODE_COMMENTS.md` |
| 建/改 AI Native SDLC 流程、Copilot 配置、Agent/Skill/模板 | `AI-Native-SDLC-Playbook.md`（通用版） |
| 1–2 人团队如何裁剪闸门 | `AI-Native-SDLC-Playbook.md` 附录 D（Solo / Pair / Standard Mode） |
| 配置 CodeUp 评审人、分支保护、流水线卡点 | `ops/CODEUP-SETUP.md` |

## 2. 真源声明（一事实一出处）

| 事实类型 | 唯一真源 |
|---|---|
| 库 / 框架 / 版本 | `TECH_STACK.md` |
| 运行时架构、边界、认证与集成 | `ARCHITECTURE.md` |
| 目录树、命名、工件链、命令 | `PROJECT_STRUCTURE.md` |
| 业务功能与验收口径 | `TrainingSystemDemo要求.md` |
| 代码注释规则 | `CODE_COMMENTS.md` |

其余文档只写交叉引用，不复制上述内容；修改时只改真源文档。仓库根目录 `README.md` 可摘录常用的可复制启动命令，并链接命令真源；命令变更时须同步该摘录。

## 3. 稳态区与工件区

- `docs/` 中的项目文档与组织级 Playbook 是**稳态基线**；变更时同步本页「开放问题」。
- `specs/` 是 **AI Native SDLC 工作工件区**：`intent.md → spec.md → plan.md → tasks.md → diff + tests → MR/PR → lessons → 新 intent.md`，由 Agent 读写，不放入稳态文档。
- 稳定后的设计结论蒸馏到 `docs/adr/`，原始工件保留作审计记录。
- 仓库级 Agent 入口为根 `AGENTS.md` 与 `.github/copilot-instructions.md`；通用流程由 `.github/skills/` 承载，`.github/prompts/` 仅作支持该能力的 Copilot 表面的快捷入口。各配置目录职责见 `PROJECT_STRUCTURE.md` §1.1。
- 根目录 `evals/` 用于跨功能的 Copilot/SDLC 配置回归；功能需求和验收真源仍在 `specs/001-<slug>/`，事故复盘记录放 `specs/lessons/`。

## 4. 当前开放问题

- **服务器部署方式待定**：当前不纳入基线；运行形态为本地 Kestrel + HTTPS 开发证书。确定方案后再单独补充。

## 5. SDLC 参考

- **通用 Playbook（本项目实践的入口）**：`AI-Native-SDLC-Playbook.md`（团队规模适配见附录 D）
- CodeUp 平台配置：`ops/CODEUP-SETUP.md`
- AI-native SDLC playbook（英文）：https://claude.com/resources/articles/the-ai-native-sdlc-playbook
- AI-native SDLC playbook（中文翻译）：https://allanzhang.github.io/ai-native-sdlc-playbook-zh/
