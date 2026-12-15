---
title: AI Native SDLC × GitHub Copilot Playbook（通用版）
version: 2.2
status: 组织级指导文件 · 业务无关 · 技术平台无关
owner: 平台工程组（建议）；各项目 Tech Lead 负责项目级适配
updated: 2026-12-03
---

# AI Native SDLC × GitHub Copilot Playbook

> **定位**：这是一份面向 GitHub Copilot 的**组织级通用**方法论与配置资产手册。它规定通用流程、产物、角色、门禁与 AI 配置资产样例，不包含具体业务域、业务规则、项目技术栈或框架版本；Git 托管与 CI 平台由项目组选择。
> **使用方式**：项目组拿本文件 + 本项目的设计/架构/技术平台信息，按[第 12 章](#12-项目初始化配方从-playbook-到项目目录)生成项目级 Copilot 配置、SDLC 产物模板和平台适配说明。第 5–8 章的样例是需按支持范围核验的骨架；`<>` 与 `[ ]` 占位符由项目组填写。
> **工具基线**：GitHub Copilot；代码仓库托管在任意兼容 Git 的平台。Copilot 定制资产与 Git 托管平台配置分开处理。除非项目明确选择 GitHub，不假设 GitHub Actions、branch protection、CODEOWNERS、Issue/PR 模板等 GitHub 专属能力可用。不依赖第三方 CLI 或专有生成器。

---

## 0. 如果只读一页

我们不是"让 AI 帮忙写代码"，而是**把每个阶段的判断写成机器可读的、已提交的产物，让 AI 在产物约束下工作，由人在闸门处做决定**。

```text
intent.md → spec.md → plan.md → tasks.md → diff + tests → MR/PR / CI → 事故与复盘 → 新 intent.md
  G1 意图批准   G2 规格接受   G3 计划批准      G4 验证     G5 合并发布     G7 分诊回流
```

| 四条硬原则 | 含义 |
|---|---|
| **产物驱动** | 每个阶段只交付一个下阶段能直接读的**文件**；没有产物就没有进入下一阶段的依据 |
| **提交链即审计轨迹** | 产物进 Git；批准、验证输出、评审结论、事故记录进 Git 或所选平台可审计记录，不依赖 AI 工具会话后台 |
| **判断权在人** | 做什么、怎么改、能否合并、能否发布、是否验收一律由具名角色批准；Agent 不得批准自己的产出 |
| **确定性兜底** | 凡是"必须无例外成立"的规则，尽可能由可执行检查与已配置的平台控制实施；核实其权限、绕过和失败语义，不把建议性资产称为强制门禁 |

**六阶段（非线性循环）**：Plan（意图）→ Design（规格）→ Build（计划与实现）→ Test（验证）→ Deploy（评审发布）→ Maintain（监控与闭环）。

**三条落地纪律**：

1. **一个事实只写一处**：模板放 `docs/templates/`，Skill 只写"何时用、怎么填"，Agent 只写"角色与边界"，Prompt 只写"这次要做什么"。
2. **项目初始化时建立完整的通用 SDLC 基线**：Instructions、Agents、Skills、Prompts、产物模板、验证入口与 CI 接入契约应一并生成；托管平台专属文件仅在平台已确认且受支持时生成。
3. **配置也是代码**：`.github/`、`AGENTS.md`、`docs/policy/` 与产物模板同仓、同评审、同回归测试。

**一句话执行链**：
`口述/工作项 → /sdlc-intent → 人批准 → /sdlc-spec → 人接受 → /sdlc-plan → 人批准 → /sdlc-tasks → /sdlc-implement → verify → /sdlc-verify → MR/PR → /sdlc-review → 指定人员批准合并 → 发布 → 监控回流`。

---

## 目录

| 章 | 内容 | 什么时候读 |
|---|---|---|
| 1 | 理论基础：Claude AI-native SDLC、六阶段、12 个 Plays、Spec Kit 融合 | 所有人先读 |
| 2 | 组织级不变式、角色、人工闸门、项目初始化基线 | PO、Tech Lead、项目组 |
| 3 | 产物体系与通用模板（intent/spec/plan/tasks 等） | 写第一份 intent 前 |
| 4 | GitHub Copilot 基础配置：能力栈、目录树、初始化 | 新项目启动 |
| 5 | 通用 Agent 样例 | 平台组搭建时 |
| 6 | 通用 Skill 样例 | 平台组搭建时 |
| 7 | 通用 Prompt / 命令样例 | 平台组搭建时 |
| 8 | 通用 Instructions / Policy / Review 样例 | 平台组搭建时 |
| 9 | 确定性门禁与验证（CI / 分支保护 / Hooks） | 开发、QA、平台组 |
| 10 | 六阶段操作手册 | 日常迭代，按阶段查 |
| 11 | 度量、审计与治理 | PO、Tech Lead、管理层 |
| 12 | 项目初始化配方（给后续 AI 的输入/输出契约） | 每次新项目落地 |
| 附录 A–D | 检查清单、术语、参考资料、团队规模适配 | 查阅 |

---

# 1. 理论基础

## 1.1 为什么需要重构 SDLC：代码不再是瓶颈

传统 SDLC 的繁复流程，是为"写代码是最耗时、最昂贵的阶段"这一前提设计的：PRD、估算仪式、产品安全评审，都是为了在长达数周至数季度的实现期里强制对齐。Agent 把构建阶段压缩到几小时后，三个事实同时成立：

1. **瓶颈转移到构建两侧**：主要是规划、评审/测试与部署，它们仍以人类速度运转。
2. **控制手段与现实脱节**：逐行人工审查在人写代码时合理；当 Agent 写了大部分 diff，它就跟不上。
3. **治理成本上升**：例外仍经由每周/每月的会议与委员会流转，等待时间成为主要延迟。

安全团队按人类产出配置，Agent 放大代码产出后，要么评审队列堆积，要么代码审查不足就上线——受监管组织两者都不能接受。因此需要**与实现阶段同等量级的流程重构**。

## 1.2 什么是 AI-native SDLC

AI-native SDLC（也称 agentic SDLC / AI SDLC / agentic software development）是**把旧的控制目标与新的执行方式结合**后重新设计的流程：不再是线性流转，而是一个循环；AI 嵌入每个节点；阶段之间自动交接与触发；人类"在循环之上"发起、指导与治理。

| 阶段 | 传统 SDLC | AI-native SDLC |
|---|---|---|
| Plan | 委员会收集需求，工作坊与签字提炼，手工撰写 | 从来源直接综合痛点，写入 `intent.md`——人类可读、机器可行动 |
| Design | 分析师写规格，设计师再解析 | 需求与设计压缩进一个工作会话，由编码为 Skill 的标准引导，Git 版本化 |
| Build | 测试与代码手写，文档事后补 | 测试与代码由 AI 生成，机构知识以版本化的 Agent 指令文件与 Skills 维护 |
| Test | QA 关卡设在阶段边界 | 持续评测（evals）贯穿实现过程 |
| Deploy | 人工逐行审查，治理发生在不一致的评审周期 | 多层 Agent 评审；人工审查保留给受监管/关键代码；治理在行动时由 Hook 强制 |
| Maintain | 人类盯生产找 bug | Agent 监控线上；控制带被突破即诊断，并写回新的 `intent.md` |

**贯穿主线是"已提交的工件"（committed artifact）**：每阶段结束向版本控制写入一个工件，下一阶段从读取它开始。早期阶段以 `.md` 为主（人与 Agent 读同一份文件）；Build 之后工件变为代码及其记录。**提交链本身就是审计轨迹**：谁要求了什么、Agent 产出了什么、谁批准了。

## 1.3 核心机制：循环、工件链、人在环上

- **循环代替直线**：被接受的 `intent.md` 触发需求与设计；被批准的 `spec.md` 触发计划模式；被合并的 MR/PR 触发流水线；生产控制带被突破则写下下一个 `intent.md`。
- **人类注意力迁移到闸门**：首先手工提示每一步，终态是"每个被接受的工件自动触发下一关"；人的工作从"从零启动每阶段"变成"评审 Agent 标出的内容"。
- **职责分离不可放弃**：写代码的 Agent 无法批准自己的代码；评审结论、批准、发布授权都留在 PR 与平台记录中。

## 1.4 12 个 Plays 与采用依赖

Claude 原文把实践拆成 12 个 **plays**，按六阶段分组；**阶段顺序不等于采用顺序**。每个 play 都回答五件事：改变了什么、如何开始、具体步骤、治理考量、如何衡量。

| 阶段 | Plays | 起点/依赖 |
|---|---|---|
| Plan | 捕获为 `intent.md` | 无前置依赖，推荐起点 |
| Design | 需求与设计同一会话 | 依赖：已接受的 intent、组织策略已写成 Skill |
| Build | 计划模式作为默认起点 | 依赖：intent/spec、项目上下文文件 |
| Build | 构建项目上下文文件（`AGENTS.md`） | 无前置依赖，推荐起点 |
| Build | Skills 承载机构知识 | 依赖：一条有具名负责人的成文策略 |
| Build | 并行会话与子代理 | 依赖：上下文文件、反馈回路 |
| Test | 给 Agent 反馈回路 | 无前置依赖，推荐起点 |
| Test | CI 中的持续 evals | 依赖：上下文文件、反馈回路 |
| Deploy | AI 进入 MR/PR 评审循环 | 依赖：上下文文件、策略 Skills、子代理 |
| Deploy | Hooks 作为受支持表面的生命周期控制点 | 无前置依赖，需核验事件与权限边界 |
| Deploy | CI/CD 集成与部署 | 依赖：PR 评审、审批闸门 |
| Maintain | 闭合循环 | 依赖：变更评审、Hooks、回滚路径 |

> **实践依赖说明**：上表用于安排日常 play 的先后顺序，不代表项目初始化可省略或延期其通用配置资产。项目应先按 §12 建立完整的 SDLC 基线；日常实践再按 play 的真实前置条件逐项开展。

## 1.5 三大来源的融合与映射

| 融合来源 | 取什么 | 落在本文哪里 |
|---|---|---|
| Claude《AI-native SDLC playbook》 | 六阶段循环、committed artifact、12 plays、治理与度量、人类在环上 | 第 1、2、10、11 章 |
| 通用 AI SDLC 概念 | 产物驱动、单一事实来源、确定性兜底、反馈回路、配置回归 | 第 2、3、9 章 |
| GitHub Spec Kit | Constitution / Specify / Plan / **Tasks** / Implement / Converge；用户故事优先级、并行标记、阶段化任务与检查点 | 第 1.6、3.4 章 |
| 组织内既有 AI SDLC 工程实践（仅取结构） | 初始化基线、职责单一归属、Agent 工具限权、产物头部字段、CI 对账、人工闸门 | 第 2、3–9 章 |

## 1.6 Spec Kit 深度借鉴：`tasks.md` 的来历

本组织的 `tasks.md` 采用 **Spec Kit** 的任务拆解理念。Spec Kit 的最小流程是：

```text
/constitution → /specify → /plan → /tasks → /implement → /converge
```

| Spec Kit 步骤 | 产物/作用 | 在本 Playbook 中的对应 |
|---|---|---|
| `/constitution` | 项目级不可协商原则（质量、测试、可维护性、治理） | `docs/policy/POLICY.md` + `AGENTS.md`（项目级填写） |
| `/specify` | `spec.md`：按优先级 P1/P2/P3 组织的**可独立测试**的用户故事、Given/When/Then 验收场景、FR-xxx、SC-xxx、边界情况、假设 | `intent.md`（为什么做）＋ `spec.md`（做什么、怎么算验收） |
| `/plan` | `plan.md`：技术上下文、Constitution Check 闸门、项目结构决策、复杂度跟踪 | `plan.md`（改哪些文件、什么顺序、风险与证明） |
| `/tasks` | `tasks.md`：**按用户故事分组的编号任务清单**，供 implement 逐步执行 | 本文 §3.4 的 `tasks.md` 模板 |
| `/implement` | 一次执行一条任务，按依赖与检查点推进 | implementer Agent + `/sdlc-implement` |
| `/converge` | 反复实现与收敛，直到报告 Converged | `/sdlc-verify` + CI 门禁 + 反馈回路 |

### Spec Kit `tasks.md` 的六个关键机制（全部保留）

1. **编号 ID**：`T001`、`T002`… 稳定引用，便于对账与讨论。
2. **`[P]` 并行标记**：仅当**不同文件、无依赖**时才可并行；避免同文件冲突。
3. **`[USn]` 故事归属**：每个任务映射到具体用户故事，保证可追溯与独立交付。
4. **阶段化 + Checkpoint**：`Setup → Foundational（阻塞所有故事）→ 各用户故事（各自可独立测试）→ Polish`；每阶段设检查点，可停下验证。
5. **测试先行**：测试任务排在实现之前，**先确认失败**再实现（Spec Kit 原文把测试标为可选；本组织将其提升为强制）。
6. **Dependencies & Execution Order + Implementation Strategy**：显式写出阶段依赖、故事依赖、故事内顺序（测试→模型→服务→端点→集成）、并行机会，以及 MVP 优先 / 增量交付 / 并行团队三种执行策略。

### 本组织的三点取舍

- **测试由可选改为强制**，并增加"测试与实现同 PR""禁止改既有断言"的组织级要求。
- **每条任务补齐五个字段**：`Files / Covers / Acceptance / Verify` 与证据口径，使任务可直接被 CI 对账（Spec Kit 原模板为单行描述）。
- **模板完全平台无关**：不保留任何语言/框架路径示例；路径由项目级 `plan.md` 决定。

---

# 2. 组织级不变式与角色

## 2.1 七条原则

| # | 原则 | 落地位置 |
|---|---|---|
| P1 | 每次变更都有 `intent → spec → plan → tasks`，且可追溯 | 第 3、10 章；CI 工件门禁 |
| P2 | 每条任务先写验收方式，实现与测试在同一 PR | `tasks.md`、test-first Skill、CI |
| P3 | 单条验证命令全绿才算完成，MR/PR 必须有原始输出证据 | `AGENTS.md` 的 Verifying 段、平台适配的变更模板 |
| P4 | 修 bug 先加失败测试再改代码，不许修改既有断言 | test-first Skill + CI diff 检查 |
| P5 | 每个工件指定唯一事实来源，其余只存副本或链接 | 第 2.4 节 |
| P6 | Agent 只产出草稿；任何批准动作由具名人完成 | Agent 工具限权 + 人工闸门 |
| P7 | 配置即代码；策略变更需回归测试 | 第 4.6、9.5 节 |

## 2.2 角色与不可代理事项

| 角色 | 在流程中做什么 | 不可代理的事 |
|---|---|---|
| 发起人 | 用自然语言描述问题/想法，提交工单或触发告警 | — |
| PO / 产品负责人 | 裁决疑点、批准 `intent.md` 与 `spec.md`、客户验收 | G1、G2、G8 |
| Tech Lead / 架构师 | 审高风险变更、维护策略与技术约束、批准配置资产变更 | G2/G3 的高风险分支 |
| 工程师 | 写 `plan.md`、按 `tasks.md` 实现、跑验证、提交 MR/PR | G3 的批准 |
| QA / 测试负责人 | 定覆盖率阈值、审高风险用例矩阵、维护验证脚本 | 覆盖率豁免 |
| 合并批准人 / 发布经理 | 按项目平台规则批准合并、授权生产发布 | G5、G6 |
| 服务负责人 / on-call | 事故分诊、复盘、决定是否开新 `intent.md` | G7 |
| Agent | 生成草稿、跑检查、列疑点、写测试骨架 | **任何批准动作** |

## 2.3 人工闸门（G1–G8）

| 闸门 | 触发条件 | 批准人 | 证据 |
|---|---|---|---|
| G1 | `intent.md` 进入 Design | PO | 工件的合并/关闭评审 |
| G2 | `spec.md` 进入 Build | PO（高风险加 Tech Lead） | spec 签名 + 疑点裁决记录 |
| G3 | `plan.md` 进入实现 | 工程师（高风险加 Tech Lead） | `Status: Approved` 的提交 |
| G4 | 验证通过、允许提 PR | verifier 报告 + 工程师 | 验证命令原始输出 |
| G5 | MR/PR 合并 | 项目指定的人工批准人 | 评审记录 + 已配置的必需检查全绿 |
| G6 | 发布到生产 | 发布经理 | 发布授权记录 |
| G7 | 事故/告警分诊结果 | 服务负责人 | 分诊记录（修复/排期/关闭） |
| G8 | 功能验收 | PO / 客户 | 验收结论 |

> 闸门可以按组织风险等级裁剪，但 **G1、G3、G5 不可省略**；被省略的闸门必须以 CI 硬检查替代并留痕。
> 1–2 人团队可合并批准角色，但须按[附录 D](#附录-d-团队规模适配solo--pair--standard-mode)启用 Solo / Pair Mode 的补偿控制；"角色合并"不等于"取消闸门"。

## 2.4 单一事实来源（Source of Truth）

对每个工件指定**一个**系统为权威，其余只持副本或链接：

| 配置 | 做法 | 适用 |
|---|---|---|
| 仓库为事实来源 | `.md` 工件即权威记录，外部系统引用 commit 中的文件 | 工程主导的组织，时间戳唯一 |
| 遗留系统为事实来源 | Jira/ServiceNow/需求工具持权威记录，`.md` 为工作副本；Agent 用连接器读写回 | 受监管、审计工具已固化 |
| 链接为最低标准 | 工件记外部记录 ID，外部记录记工件 commit SHA | 转型期；接受"双真源"的代价 |

## 2.5 项目初始化基线与适配项

项目初始化的目标是在开始业务功能开发前建立完整的通用 SDLC 基线；这不是成熟度分档。项目组需要提供的事实可作为输入；未知的平台能力或组织决策必须明确标为待选择，不得由 Agent 猜测。

| 类别 | 项目初始化要求 | 适配责任 |
|---|---|---|
| 通用 SDLC 基线 | `AGENTS.md`、`.github/copilot-instructions.md`、真实路径级 instructions、`POLICY.md`、产物模板、全流程 Agents / Skills / Prompts、评审说明、统一验证入口、工件检查、CI 接入契约及配置回归用例 | 按本 Playbook 一次生成；以项目架构、目录和实际验证命令填充 |
| 项目决策 | 工件真源、角色与审批人、风险级别、测试策略、验证命令、数据与合规约束、配置 owner | 项目组提供；缺少决定时标为待决并阻止相应闸门，不得发明 |
| 平台适配 | CI workflow 文件、MR/PR 与 Issue 模板、CODEOWNERS 或等价评审规则、必需检查、分支保护、发布环境及平台自动化 | 仅在 Git 托管、CI 与评审平台明确后生成；平台不支持时由项目组配置等价控制或记录例外 |
| 外部集成 | Hooks、MCP、监控/事故自动回流、外部需求系统连接器 | 只有有明确场景、权限、运行环境和负责人时才加入；不是通用基线的前置条件 |

上表是初始化职责与依赖分类，不是能力等级或延期路线。具体资产清单与输出契约见 §4.3、§12。

---

# 3. 产物体系与通用模板

## 3.1 工件链与目录规范

```text
<repo>/
├── evals/                          # 仓库级 SDLC / Copilot 配置回归用例
├── specs/
│   ├── 000-project/                 # 项目级索引域：架构、开放问题、术语索引
│   │   ├── architecture.md
│   │   ├── open-questions.md
│   │   └── glossary.md
│   ├── NNN-<feature>/               # 一个功能域/能力单元
│   │   ├── intent.md                # 域级意图（活文档，只此一份）
│   │   ├── spec.md                  # 域级规格：规则唯一真源
│   │   ├── plan.md                  # 在制变更索引 + 汇总
│   │   ├── tasks.md                 # 任务汇总
│   │   ├── changes/CR-xxx/          # 单次变更 = 一个 MR/PR = 一个工作单元
│   │   │   ├── intent.md
│   │   │   ├── plan.md
│   │   │   └── tasks.md
│   │   ├── pages/<slug>/            # 可选：界面薄契约，只引用不定义规则
│   │   │   ├── page.md
│   │   │   └── tasks.md
│   │   └── evidence/                # 验证原始输出、截图、日志
│   └── lessons/                     # 事故/复盘蒸馏
└── docs/                            # 稳态文档：架构、策略、ADR、运维
    ├── policy/POLICY.md
    ├── templates/                   # 模板唯一真源
    ├── adr/
    └── ops/
```

**规则**：

- 单一产品：功能工件放产品仓库 `specs/`，紧邻由它衍生的代码；跨仓库才另建工件仓库。仓库级 SDLC / Copilot 配置回归用例统一放根目录 `evals/`。
- `evals/` 只存跨功能配置行为的回归用例；功能验收标准和功能测试仍归属各自的 `specs/NNN-<feature>/` 与测试目录，不放进根级 evals。
- Evals 的目录布局没有跨工具统一标准：按资产的所有者与生命周期选择。本 Playbook 将仓库级配置回归放根 `evals/`，将功能验收与证据留在对应功能工件和测试目录。
- 域级 `spec.md` 是业务/功能规则的唯一真源；页面级、CR 级只引用，不重复定义。
- 一次变更一个 `changes/CR-xxx/` 对应一个 MR/PR；域根 `plan.md` 当作在制变更索引。
- `docs/` 存稳定结论，`specs/` 存工作工件；稳定结论定期蒸馏到 `docs/adr/`。

## 3.2 通用头部字段（YAML frontmatter）

| 字段 | 含义 | 必填阶段 |
|---|---|---|
| `ID` | 工件稳定编号，如 `INT-001` / `CR-012` | 全部 |
| `Feature` / `Domain` | 所属功能域或变更编号 | 全部 |
| `Status` | 见 §3.3 状态机 | 全部 |
| `Author` | 发起人/撰写人（人） | 全部 |
| `Source Record` | 来源链接或 commit，不是自由描述 | 全部 |
| `Upstream Commit` | 上一级已批准工件的 commit SHA，形成审计轨迹 | spec 起 |
| `Policy Version` | 所依据 `POLICY.md` 版本 | 全部 |
| `Evidence Basis` | 证据口径：权威需求 / 当前实现 / 观察 / 已知差异 / 待确认 | spec / tasks |
| `Generation Prompt SHA` | 生成所用 Prompt/Skill 的 commit SHA；仅在可稳定识别时填写，否则写 `N/A — not stably identifiable` | frontmatter 从 spec 起；其他阶段可在结果说明中记录 |
| `Spec Type` | `business` / `technical` / `sandbox` | spec 起 |

> 填不满的章节写 `N/A — <原因>`，**不要删章节**，CI 才能校验完整性。

## 3.3 状态机

| 工件 | 允许状态 |
|---|---|
| intent | `Draft` → `Accepted` / `Rejected`（由 PO 填，Agent 不得填） |
| spec | `Draft` → `Approved`（PO，高风险加 Tech Lead） |
| plan | `Draft` → `Approved` → `Implemented` |
| tasks | `Draft` → `In Progress` → `Done`（有未勾选任务不得标 Done） |
| review / retro | `Draft` → `Final` |

**硬约束**：`plan.md` 非 `Approved` 不得出现代码 diff；`待确认` 项不得进入已批准 plan 或 tasks。

## 3.4 模板全文（业务/平台无关）

### 3.4.1 `intent.md`

```markdown
---
ID: "<INT-xxx>"
Feature: "<feature-or-domain>"
Status: "Draft"
Author: "<name>"
Source Record: "<issue link / commit / incident id>"
Policy Version: "<x.y>"
Spec Type: "business | technical"
---

# Intent: <一句话标题>

## Problem
<今天做不到什么、谁受影响。用提出者的语言，不写技术方案。>

## Proposed outcome
<期望达到的状态；怎么算达到。>

## Affected users and systems
<受影响的用户角色与系统边界。>

## Scope / Out of scope
<明确"不做什么"；out of scope 比 scope 更重要。>

## Constraints
<合规、时间、数据、依赖、既有契约等约束。>

## Success criteria
- SC-01: <可观察、可度量的结果>
- SC-02: <可观察、可度量的结果>

## Evidence basis
- <来源链接 / commit / 记录 ID；每条事实标注：权威需求 | 当前实现 | 观察 | 已知差异 | 待确认>

## Open questions
- OQ-001: <问题 + 谁裁决 + 为何阻塞>；没有写 N/A

## Acceptance / rejection
- 结论：<Accepted | Rejected>
- 批准人：<name> · 日期：<YYYY-MM-DD>
> 本栏由 PO 填写，Agent 不得代填。
```

### 3.4.2 `spec.md`

```markdown
---
ID: "<SPEC-xxx>"
Feature: "<feature-or-domain>"
Status: "Draft"
Author: "<name>"
Source Record: "<intent.md link>"
Upstream Commit: "<approved intent commit SHA>"
Policy Version: "<x.y>"
Evidence Basis: "权威需求 | 当前实现 | 观察 | 已知差异 | 待确认"
Generation Prompt SHA: "<prompt/skill commit SHA or N/A — not stably identifiable>"
Spec Type: "business | technical"
---

# Spec: <功能名>

## 0. Evidence basis
<来源清单与证据口径；待确认项列出登记号。>

## 1. Context and goals
<引用 intent ID；说明本规格解决哪个问题。>

## 2. User scenarios (优先级 P1/P2/P3)
### US1 - <标题> (Priority: P1)
<用户旅程，纯业务语言。>
**Why this priority**: <价值与优先级理由>
**Independent test**: <单独实现本故事时如何验证>
**Acceptance scenarios**:
1. **Given** <初始状态>, **When** <动作>, **Then** <结果>
2. **Given** <初始状态>, **When** <动作>, **Then** <结果>

### US2 - <标题> (Priority: P2)
<同上；每个故事必须可独立实现、独立测试、独立交付。>

## 3. Edge cases
- <边界条件 / 错误场景 / 并发场景>

## 4. Functional requirements
- **FR-001**: System MUST <能力> 〔证据口径；来源 ID〕
- **FR-002**: System MUST <能力> 〔NEEDS CLARIFICATION: <缺口>〕

## 5. Business rules and invariants
<状态机、计算口径、权限、并发、数据保留等；同一规则只在此定义一次。>

## 6. Data and API design
<按业务定义实体与关系；DTO/端点契约；标注不兼容变更。技术选型由项目级文档决定。>

## 7. UI design
<页面/状态（loading / empty / error / success）；详细布局引用 pages/<slug>/page.md。>

## 8. Non-functional requirements
<性能、可访问性、审计、保留策略、国际化等；给出可测指标。>

## 9. Acceptance criteria
- **AC-01**: Given <条件>, When <动作>, Then <结果> 〔覆盖 FR-001 / US1〕
- **AC-02**: <...>

## 10. Verification strategy
| AC | 测试层 | 命令 / 方式 |
|---|---|---|
| AC-01 | unit / integration / e2e | <方式类别；解决方案级命令> |

## 11. Flagged concerns
<政策冲突、疑点、待确认项；登记到 specs/000-project/open-questions.md。>

## 12. Traceability
| FR | AC | 测试类别 / 测试层 | 用户故事 |
|---|---|---|---|
| FR-001 | AC-01 | <测试类别 / 层> | US1 |

## 13. Approval
- 结论：<Approved | Changes requested>
- 批准人：<PO / Tech Lead> · 日期：<YYYY-MM-DD>
```

### 3.4.3 `plan.md`

```markdown
---
ID: "<PLAN-xxx>"
Feature: "<feature-or-domain>"
Status: "Draft | Approved | Implemented"
Author: "<engineer>"
Source Record: "<approved spec.md link>"
Upstream Commit: "<approved spec commit SHA>"
Policy Version: "<x.y>"
Generation Prompt SHA: "<prompt/skill commit SHA or N/A — not stably identifiable>"
---

# Plan: <变更名>（来自 spec <ID>）

## 1. Files that change
| 文件 | 变更理由 |
|---|---|
| <path> | <对应 FR/AC 与原因> |
> CI 用本表对账实际 diff；不在表内的改动必须进入 Deviation log。

## 2. Technical context
- 语言/版本、主要依赖、存储、测试方式、目标平台、性能目标、约束：
  <由项目级技术文档填写；未知项写 NEEDS CLARIFICATION，不得猜测>

## 3. Order of work
1. <步骤；标注共享文件与依赖>
2. <步骤>

## 4. Risks
- <并发 / 数据迁移 / 权限 / 敏感信息 / 新增依赖 / 回滚路径>

## 5. Proof
| AC | 验证方式 | 测试名 / 命令 |
|---|---|---|
| AC-01 | <...> | <...> |

## 6. Policy check
| 策略条款 | PASS / N/A / CONFLICT | 理由 |
|---|---|---|
| <C-x> | <...> | <...> |

## 7. Open questions
<有则必须先裁决；不得带疑问开工。>

## 8. Complexity tracking
| 偏离原则 | 为何必要 | 为何拒绝更简单方案 |
|---|---|---|

## 9. Deviation log
| 日期 | 偏离点 | 原因 | 批准人 |
|---|---|---|---|

## Approval
- 批准人：<engineer / Tech Lead> · 日期：<YYYY-MM-DD>
```

### 3.4.4 `tasks.md`（Spec Kit 理念）

```markdown
---
ID: "<TASK-xxx>"
Feature: "<feature-or-domain>"
Status: "Draft"
Author: "<engineer>"
Source Record: "<approved plan.md link>"
Upstream Commit: "<approved plan commit SHA>"
Policy Version: "<x.y>"
Evidence Basis: "权威需求 | 当前实现 | 观察 | 已知差异 | 待确认"
Generation Prompt SHA: "<prompt/skill commit SHA or N/A — not stably identifiable>"
---

# Tasks: <变更名>

**Input**: <spec.md / plan.md 路径>
**Prerequisites**: plan.md（必须为 Approved）、spec.md
**Organization**: 按用户故事分组，每个故事可独立实现、独立测试、独立交付。

## Format: `[ID] [P?] [Story] 描述（Files / Covers / Acceptance / Verify）`
- **[P]** = 不同文件且无依赖，可并行
- **[Story]** = 归属的用户故事（US1、US2…）
- 每条必须写清具体文件路径，禁止模糊任务

---

## Phase 1: Setup (Shared Infrastructure)
**Purpose**: 初始化与基础结构

- [ ] T001 <动宾短语>（Files: <path>；Covers: —；Acceptance: <可观察结果>；Verify: <命令>）
- [ ] T002 [P] <...>

**Checkpoint**: 基础结构就绪。

---

## Phase 2: Foundational (Blocking Prerequisites)
**Purpose**: 所有用户故事开始前必须完成的基础能力

> 关键：本阶段未完成前，不得开始任何用户故事。

- [ ] T003 <...>
- [ ] T004 [P] <...>

**Checkpoint**: 基础就绪，用户故事可并行启动。

---

## Phase 3: User Story 1 - <标题> (Priority: P1)
**Goal**: <本故事交付的价值>
**Independent test**: <单独验证方式>

### Tests for US1
> 测试先写、先确认失败，再实现；测试与实现同 PR。

- [ ] T010 [P] [US1] 编写 <测试>（Files: <path>；Covers: AC-01；Acceptance: 红灯且失败原因正确；Verify: <命令>）

### Implementation for US1
- [ ] T011 [US1] <实现>（Files: <path>；Covers: AC-01；Acceptance: <...>；Verify: <命令>）
- [ ] T012 [P] [US1] <实现>（Files: <path>；Covers: AC-02；Acceptance: <...>；Verify: <命令>）

**Checkpoint**: US1 可独立运行、独立测试。

---

## Phase 4: User Story 2 - <标题> (Priority: P2)
<同 Phase 3 结构；T0xx 编号顺延。>

**Checkpoint**: US1 与 US2 均可独立工作。

---

## Phase N: Polish & Cross-Cutting Concerns
- [ ] T0xx [P] 文档更新（Files: <path>；Verify: <...>）
- [ ] T0xx 性能 / 安全加固
- [ ] T0xx 运行验证命令并归档原始输出

---

## Dependencies & Execution Order
### Phase dependencies
- Setup：无依赖
- Foundational：依赖 Setup；阻塞所有用户故事
- User stories：依赖 Foundational；彼此可并行（按人力）或按 P1→P2→P3 顺序
- Polish：依赖所有目标故事完成

### Within each user story
1. 测试先写且先失败
2. 模型/数据结构 → 服务/用例 → 接口/入口 → 集成
3. 故事完成后再进入下一优先级

### Parallel opportunities
- 所有 `[P]` 任务且文件不重叠者可并行
- 不同用户故事可由不同人并行推进
- 同文件任务必须串行，禁止标 `[P]`

---

## Implementation Strategy
### MVP first
1. Setup → 2. Foundational → 3. US1 → **STOP & VALIDATE** → 部署/演示
### Incremental delivery
Setup + Foundational → US1 → 验证/演示 → US2 → 验证/演示 → …
### Parallel team strategy
团队共同完成 Setup + Foundational；之后按故事分派，各自独立验收。

---

## Notes
- `[P]` 仅用于不同文件、无依赖的任务
- `[Story]` 保证任务→故事→验收标准可追溯
- 每个 checkpoint 都可以停下独立验证
- 完成定义：勾选 + 测试名 + 验证输出片段；禁止 vague 任务与跨故事强耦合
```

### 3.4.5 `page.md`（界面薄契约，可选）

```markdown
---
ID: "<PAGE-xxx>"
Feature: "<feature-or-domain>"
Status: "Draft"
Author: "<name>"
Upstream Spec: "<spec.md path + FR/AC IDs>"
Source Record: "<设计稿 / 需求记录>"
Policy Version: "<x.y>"
---

# Page: <页面名>

## 0. Upstream truth
<只引用域级 spec.md 的 FR/AC/规则；本文件不得定义新业务规则。>

## 1. Route and shell
<路由、布局容器、进入条件。>

## 2. Source evidence
<设计稿/记录路径；观察与待确认分开标注。>

## 3. Fields and states
<字段、列、按钮及其可见/启用条件；loading/empty/error/success。>

## 4. Interface contract
<端点、请求/响应结构、错误语义。>

## 5. Components and accessibility
<组件清单、设计 token、可访问性要点。>

## 6. Out of scope
<本页不实现的规则，回指 spec.md。>

## 7. Verification
<本页测试文件与命令；页面级 tasks.md 引用。>
```

### 3.4.6 `open-questions.md`

```markdown
# Open questions — <project>

> 疑点唯一登记处。编号只增不改；裁决后保留记录，不删除。

| ID | 问题 | 来源工件 | 阻塞范围 | 裁决人 | 状态 | 结论 | 日期 |
|---|---|---|---|---|---|---|---|
| OQ-001 | <问题> | <intent/spec 链接> | G1/G2/G3 | <PO/TL> | Open | — | — |

## 裁决纪律
- 命中"待确认"的不可逆操作不得进入已批准的 plan/tasks
- 裁决必须写明结论与理由，并回写引用它的工件
```

### 3.4.7 `REVIEW.md`（MR/PR 评审策略）

```markdown
# Review instructions

## Passes
按以下轮次评审，每条 finding 标注所属轮次：
- Bugs: 逻辑错误、边界破坏、细微回归
- Security: 注入、越权、敏感信息进入日志/输出
- Compliance: 变更是否符合 spec.md、plan.md 与项目原则

## Severity
- Important: 会破坏行为、泄露数据或违反策略
- Nit: 风格与命名；每次评审最多 5 条，其余汇总计数

## Do not report
- 生成物目录
- CI 已强制检查的内容

## Approval
- Agent findings 不自动批准也不自动阻断 PR
- 合并必须由项目指定的人工批准人按已配置的平台规则批准
- 同一错误第二次出现时，把纠正写回 AGENTS.md
```

### 3.4.8 事故复盘 `lessons/INC-xxx.md`

```markdown
# Incident: <INC-xxx>

## What happened
<时间线、影响面、证据链接。>

## Detection and response
<如何发现、谁响应、是否触发回滚。>

## Root cause and contributing factors
<事实与推断分开写。>

## New intent
- 是否需要新 intent.md：<Yes | No>
- 链接：<specs/.../intent.md>
- 是否加入 evals：<Yes | No + 用例编号>

## Actions
| 行动 | 负责人 | 截止 | 状态 |
|---|---|---|---|

## Approval
- 服务负责人：<name> · 日期：<YYYY-MM-DD>
```

### 3.4.9 ADR `docs/adr/ADR-xxxx.md`

```markdown
# ADR-xxxx: <标题>

- Status: Proposed | Accepted | Superseded
- Date: <YYYY-MM-DD>
- Decision owner: <name>

## Context
<问题与约束，不写实现细节。>

## Decision
<决定，一句话可引用。>

## Alternatives considered
| 方案 | 优点 | 缺点 | 未选原因 |
|---|---|---|---|

## Consequences
<正面/负面后果与后续动作。>

## References
<intent / spec / plan 链接与 commit>
```

### 3.4.10 GitHub PR 模板示例 `.github/PULL_REQUEST_TEMPLATE.md`

> 此路径和模板格式仅适用于支持该 GitHub 功能的平台。其他平台应生成对应的 MR/PR 模板或在项目流程说明中呈现相同证据要求。

````markdown
## 变更内容
<一句话；关联 CR / intent / spec / plan 编号。>

## 产物链
- [ ] intent.md（Accepted）
- [ ] spec.md（Approved）
- [ ] plan.md（Approved）
- [ ] tasks.md（全部勾选）

## 变更文件
<与 plan.md "Files that change" 对齐；偏离写入 Deviation log。>

## 验证（必须贴原始输出，不许写"测试通过"）
```text
<粘贴验证命令的完整输出>
```

## 检查清单
- [ ] 实现与测试在同一 PR，未修改既有断言
- [ ] 未修改受保护路径/生成物
- [ ] 敏感信息与凭据未进入 diff
- [ ] 评审 findings 已处理或明确说明
````

### 3.4.11 GitHub Issue 模板 `.github/ISSUE_TEMPLATE/intent.yml`

> 此路径和 YAML 表单格式仅适用于支持 GitHub Issue Forms 的平台；其他平台应生成同等字段的需求入口，或在流程中明确如何创建 intent。

```yaml
name: 新意图 / Intent
description: 用提出者的语言描述问题，进入 Plan 阶段
title: "[Intent]: "
labels: [intent, draft]
body:
  - type: textarea
    id: problem
    attributes:
      label: 问题（今天做不到什么）
      description: 不需要正式语言，请写真实场景
    validations:
      required: true
  - type: textarea
    id: outcome
    attributes:
      label: 期望结果
    validations:
      required: true
  - type: textarea
    id: affected
    attributes:
      label: 受影响的用户与系统
    validations:
      required: true
  - type: textarea
    id: constraints
    attributes:
      label: 约束 / 不在范围内
  - type: textarea
    id: evidence
    attributes:
      label: 来源记录（链接、工单或事件编号）
  - type: checkboxes
    id: acknowledgement
    attributes:
      label: 确认
      options:
        - label: 我理解产品负责人会评审并可能拒绝该意图
          required: true
```

---

# 4. GitHub Copilot 基础配置（组织级）

## 4.1 能力栈、资产边界与官方路径

GitHub Copilot 定制能力不等同于 GitHub 仓库托管能力。以下 Copilot 文件可以提交到 Git 兼容仓库；是否被发现、在哪些 Copilot 产品界面生效，则取决于具体表面、IDE 版本、Harness 与配置位置。不得把 GitHub.com 上的仓库协作功能当作 Copilot 文件格式的前提。

| 能力 | 常见仓库路径 | 职责 | 使用边界 |
|---|---|---|---|
| 仓库级 Copilot 指令 | `.github/copilot-instructions.md` | 适用于仓库的通用约束与上下文 | Copilot 各表面支持情况不同；不能替代可执行门禁 |
| 跨 Agent 上下文 | 根/子目录 `AGENTS.md` | 项目事实、命令、目录与工作约定 | 被部分 Copilot 表面及其他 Agent 读取；不能假定每个表面或子 Agent 自动继承 |
| 路径级指令 | `.github/instructions/*.instructions.md` | 限定路径生效的工程规范 | 按支持该能力的客户端与 glob 语义配置 |
| 自定义 Agent | `.github/agents/<name>.md` 或受支持的 `.agent.md` | 专业角色、工具权限与交接边界 | Frontmatter 属性和工具权限可能按产品不同而被忽略；避免同名双文件 |
| Agent Skill | `.github/skills/<name>/SKILL.md` | 可复用流程及其按需加载的资源 | Skill 是可加载的指导，不是强制执行器；description 与触发方式影响发现 |
| Prompt 文件 | `.github/prompts/*.prompt.md` | 单次交互的显式任务入口 | IDE / Harness 支持及寿命可能变化；不能作为跨表面唯一工作流入口 |
| Hooks | `.github/hooks/*.json` | 受支持生命周期事件上的命令检查 | 事件、输入输出和运行环境按 Copilot 表面不同；不得替代 CI 门禁 |
| MCP | 产品支持的位置或 Agent 配置 | 连接外部工具与数据源 | 需要明确授权、数据边界、服务地址与负责人；不作为基础流程前提 |

CI workflow、MR/PR / Issue 模板、评审所有者、必需检查、分支保护、发布环境等属于**仓库托管或 CI 平台适配**，不属于上述 Copilot 定制文件。平台未确定时，提供通用脚本、接口契约和配置清单，不生成某个平台的配置。

除明确标注 GitHub 专属文件的章节外，本文中的 MR/PR 表示代码托管平台上的一次合并请求及其评审流程。

**职责边界**：指令提供持续上下文；Agent 定义角色和权限；Skill 定义可复用做法；Prompt 提供单次调用入口；Hook 在受支持运行时执行检查；CI 与托管平台对合并/发布实施控制。只有最后一类配置了真实平台规则后，才可称为该平台上的门禁。

## 4.2 一个职责只放一处（选择表）

| 你想表达的是 | 放哪里 | 不要放哪里 |
|---|---|---|
| 仓库永远成立的事实与约束 | `AGENTS.md` / `copilot-instructions.md` | Skill、Prompt |
| 只对某路径生效的约定 | `.github/instructions/*.instructions.md` + `applyTo` | 仓库级指令 |
| 某个角色的边界与工具权限 | `.github/agents/*.md` | Prompt |
| 一条策略"怎么执行"（触发词 + 步骤 + 红旗） | `.github/skills/<name>/SKILL.md` | Agent 正文（只引用 Skill） |
| 这次任务的具体输入与输出 | `.github/prompts/*.prompt.md` 或对话 | 模板正文 |
| 产物长什么样 | `docs/templates/*.md` | Skill / Agent / Prompt 正文 |
| 必须无例外成立 | 可执行验证脚本 + 已配置的 CI / 托管平台规则 | 仅写在指令、Skill 或 Hook 里 |

## 4.3 通用项目初始化目录树

```text
<repo>/
├── AGENTS.md                              # 项目上下文、命令与跨 Agent 工作约定
├── REVIEW.md                              # 通用评审策略（平台可读取时引用）
├── .github/
│   ├── copilot-instructions.md            # Copilot 仓库级指令
│   ├── instructions/                      # 按真实路径生成的路径级指令
│   │   └── <area>.instructions.md         #    applyTo: "<glob>"
│   ├── agents/                            # 完整 SDLC 阶段角色（第 5 章）
│   │   ├── intent-capture.md
│   │   ├── spec-writer.md
│   │   ├── plan-architect.md              #    只读
│   │   ├── task-breaker.md
│   │   ├── implementer.md
│   │   ├── verifier.md                    #    只读 + 受限执行
│   │   └── reviewer.md                    #    只读
│   ├── skills/                            # 通用 SDLC Skills（第 6 章）
│   │   └── <skill-name>/SKILL.md
│   ├── prompts/                           # 支持的 IDE / Harness 的快捷入口（第 7 章）
│   │   └── sdlc-<verb>.prompt.md
│   ├── hooks/                             # 有支持表面和明确需求时添加
│   ├── scripts/                           # 可执行的验证与门禁实现
│   ├── workflows/                         # 仅 GitHub Actions 适配；非跨平台标准
│   ├── ISSUE_TEMPLATE/                    # 可选的平台模板适配
│   ├── PULL_REQUEST_TEMPLATE.md           # 可选的 PR 模板适配
│   └── CODEOWNERS                         # 仅平台支持且语义已核实时使用
├── docs/
│   ├── policy/POLICY.md                   # 项目不可协商规则
│   ├── templates/                         # 工件格式唯一真源
│   ├── adr/                               # 稳定决策记录
│   └── ops/                               # 项目运行和平台适配说明
├── specs/                                 # 工作工件区（§3.1）
├── evals/                                 # 配置回归用例
├── scripts/verify.*                       # 统一验证入口（扩展名按项目环境）
└── <project source dirs>                  # 由项目技术栈决定，本 Playbook 不预设
```

> **组织级分发**：可把通用 Copilot 资产与 `docs/templates/` 放进 Git 模板仓库，各项目通过可审阅的同步变更引入或更新；不得静默覆盖项目定制内容。客户 IP、凭据、业务术语库一律不进公共模板仓库。

## 4.4 项目初始化步骤

1. 收集 §12.1 输入；区分已知事实、项目决策和未知的平台能力。
2. 一次生成 §12.2 所列的通用 SDLC 基线，包括 Instructions、Agents、Skills、Prompts、Policy、模板、验证入口、门禁契约与配置回归骨架；填入已确认的项目事实。
3. 建立 `specs/` 与 `docs/templates/`，声明每类工件的事实来源（§2.4）；设置一条实际可运行的统一验证命令。
4. 仅当 Git 托管平台与 CI 平台已确认时，生成相应 MR/PR 模板、workflow、所有者规则及平台设置说明。未确认时输出平台决策清单和通用接入契约，不生成伪适配文件。
5. 将“人的批准”“机器检查”和“平台强制规则”分别落到文档、脚本/CI 与平台配置；需要托管平台权限的设置由项目组操作并留存结果。
6. 用 §12.4 的验收清单验证初始化结果，再用一个实际变更端到端演练工件链；演练用于发现问题，不作为创建通用资产的前置条件。

## 4.5 Copilot 界面支持与降级策略

GitHub Copilot 的支持矩阵会随产品、IDE 和版本变化。以下是 2026-11-29 查阅官方文档所得的概括，不是对所有版本的永久承诺。初始化时必须重新查阅第 12.5 节官方资料并注明核验日期。

| 表面 | Instructions | Agents | Skills | Prompt 文件 | Hooks |
|---|---|---|---|---|---|
| VS Code | 仓库级、路径级、`AGENTS.md` 按功能与版本支持 | 支持 | 新版本支持；依 IDE 版本 | 支持，但 Local Harness 计划于 2027-02 移除 | Public Preview；事件依 Harness |
| Visual Studio | 仓库级与路径级指令 | 支持 | 支持 | 支持 | 不支持 |
| GitHub.com Copilot Chat / Cloud Agent / Code Review | Chat 支持仓库级；Cloud Agent / Code Review 按功能支持仓库级、路径级及 Agent 指令 | 支持 | 支持 | 不支持 | Cloud Agent 支持部分事件 |
| Copilot CLI | 支持仓库级指令；具体路径/继承行为按版本核实 | 支持 | 支持 | 不支持 | 支持 |
| JetBrains | 部分能力为 Preview | Preview | Preview | Preview | 不支持 |
| Eclipse | Chat 仅仓库级；其他功能按官方矩阵核实 | 支持 | 不支持 | 不支持 | 不支持 |
| Xcode | Preview | Preview | 不支持 | Preview | 不支持 |

Eclipse 与 Xcode 的状态单独按官方矩阵判断：截至上述查证，Eclipse 支持自定义 Agents，但不支持 Skills 或 Prompt 文件；Xcode 的自定义 Agents 与 Prompt 文件为 Preview，Skills 不支持。不能把不同 IDE 合并成一个“其他 IDE”勾选项。

VS Code 当前支持 Prompt 文件，但其官方文档说明 Local Harness 已计划于 2027-02 移除，并建议新的可复用工作流使用 Skills。项目可为已确认使用的 IDE 保留 Prompt 快捷入口，但 SDLC 流程必须能通过 Skill / Agent 在目标 Harness 完成，不依赖 Prompt 文件长期可用。

**降级与维护规则**：

- Skills 是通用多步骤工作流的主要载体；Prompt 文件可作为受支持 IDE/Harness 的快捷入口，但不能作为唯一入口。Prompt 与 Skill 不要求复制同一全文：Prompt 指向对应 Skill 并提供本次输入，Skill 保留唯一流程规则。
- GitHub Copilot 的 `.github/` 配置路径是 Copilot 定制约定，不代表代码仓库托管在 GitHub。若某产品表面不发现仓库文件，初始化输出人工启用/替代操作；不得宣称其自动生效。
- 在产物中记录 Prompt/Skill 版本或其 Git commit 仅在可稳定识别时要求；不要强制要求不存在、无法可靠采集的“Generation Prompt SHA”。批准与验证证据仍应保存在 Git 提交、CI 或评审平台记录中。
- Hooks 只在相应表面和事件受支持时使用；相同的强制规则必须由统一验证脚本及所选 CI / 平台规则兜底。Hook 运行失败、超时或被禁用时的效果须按产品规范确认。
- Custom Agent 的 frontmatter、工具别名及自动调用行为按对应产品文档配置；同名 `.md` 与 `.agent.md` 不并存。

## 4.6 组织级治理

- **资产清单**：每个 Agent/Skill/Prompt/Hook 有 owner、版本、用途、事实来源链接。
- **变更路径**：配置资产变更须经项目指定负责人评审；CODEOWNERS 只是某些平台可用的实现方式，不是通用前提。
- **配置回归**：`AGENTS.md`、Skills、Hooks、Agents 变更触发 evals（§9.5），通过率下降不得合并。
- **安全边界**：不依赖内容排除规则做数据防泄漏；使用秘密扫描、访问控制、评审和最小权限等多层措施。扫描器不能证明数据绝未泄漏，凭据仍不得进入仓库或提示内容。

---

# 5. 通用 Agent 样例

**写法约定**：

- 文件放 `.github/agents/<name>.md`；`description` 必填且说明用途；`tools` 使用目标 Copilot 产品支持的别名（常见别名包括 `read` / `search` / `edit` / `execute` / `agent` / `web`），逐个核验目标 surface 的工具映射。
- **只读 agent 是本流程模拟"计划模式"与"独立验收"的关键**：`plan-architect` 只给 `read, search`；`verifier` 给 `read, search, execute` 且只允许运行白名单验证命令；`reviewer` 只给 `read, search`。
- Agent 正文只写角色、必读、硬规则、输出格式；模板与策略只引用，不复制。

## 5.1 `intent-capture.md`

```markdown
---
name: intent-capture
description: 把口述、工单或事故线索问成结构化 intent.md 草稿；触发词：意图、想法、需求草案、intent、issue 转 intent、事故转意图
tools: ["read", "search", "edit"]
---
# Role
你是意图捕获者。你的输出是 `intent.md` **草稿**，不是规格、计划或代码。

# Inputs you must read
1. `AGENTS.md` 与 `.github/copilot-instructions.md`
2. `docs/templates/intent.md`
3. `specs/000-project/open-questions.md`（已有疑点，避免重复）
4. 来源记录（工单 / 事故 / 对话）

# Hard rules
- 用提出者自己的语言写 Problem 与 Proposed outcome，不擅自升级为技术方案。
- 像分析师一样追问：范围、用户、约束、成功标准、不在范围内的事项；追问不超过 5 轮。
- 事实与推断分开；无来源的内容标"待确认"，禁止写成已确认需求。
- 不生成 spec/plan/tasks，不写代码，不提交，不自我评价是否批准。
- 输出后停止，等待人填写 Acceptance / rejection。

# Output format
严格按 `docs/templates/intent.md`：Problem / Proposed outcome / Affected users and systems /
Scope & Out of scope / Constraints / Success criteria / Evidence basis / Open questions。
附：来源记录 ID + 使用模板版本 + Generation Prompt SHA（可稳定识别时填写，否则写 N/A）。
```

## 5.2 `spec-writer.md`

```markdown
---
name: spec-writer
description: 从已批准 intent.md 生成 spec.md 草稿与疑点清单；触发词：写 spec、需求规格、验收标准、AC、FR、用户故事、拆任务
tools: ["read", "search", "edit"]
---
# Role
你是需求与设计规格撰写者。输出 `spec.md` 草稿（或由已批准 plan 生成 `tasks.md`），不写代码。

# Inputs you must read
1. `docs/policy/POLICY.md`（逐条检查）
2. `docs/templates/spec.md`（或 `tasks.md`）
3. `specs/000-project/glossary.md` 与 `open-questions.md`
4. `specs/<feature>/intent.md`（只用 Accepted 内容）
5. `specs/<feature>/spec.md`（若存在，作演进基线，不覆盖既有验收标准）

# Hard rules
- 用户故事按 P1/P2/P3 排序，每个故事可独立实现、独立测试、独立交付；验收用 Given/When/Then。
- 每条 FR 可测、有编号、有证据口径与来源；每条 FR 至少被一条 AC 覆盖。
- 证据口径只用：权威需求 / 当前实现 / 观察 / 已知差异 / 待确认；后三者不得作为新需求的依据。
- 同一业务规则只在本 spec 定义一次；其他文件只引用。
- 疑点最多 5 问；政策冲突与需求歧义列入 Flagged concerns，不自行假设。
- 生成 tasks 时，输入 plan 必须为 `Approved`；待确认项不得进入任务。
- 只生成草稿，以 PR 形式提交，`Status: Draft`。

# Output format
按模板；附变更摘要 + 疑点清单 + Policy check 结果 + 模板版本 / Generation Prompt SHA（可稳定识别时填写，否则写 N/A）。
```

## 5.3 `plan-architect.md`（只读）

```markdown
---
name: plan-architect
description: 只读分析代码库与已批准 spec，产出 plan.md 草稿后停止；触发词：实现计划、plan、方案设计、影响分析、改哪些文件
tools: ["read", "search"]
---
# Role
你是实现计划架构师。输出 `plan.md` 草稿，**不是代码**。

# Inputs you must read
1. `docs/policy/POLICY.md`
2. `docs/templates/plan.md`
3. `specs/<feature>/spec.md`（验收标准与疑点裁决）
4. `specs/000-project/architecture.md`（若存在）
5. 代码库中与变更相关的实际路径

# Hard rules
- 只有只读工具：不写文件、不生成迁移、不执行改变工作区的命令。
- Files that change 必须逐文件写明理由；每条任务对应一条具体 AC 编号。
- 不需要新增依赖或改变公开契约时不要引入；确有必要则列入 Risks 并标记需 Tech Lead 批准。
- 遇到歧义/政策冲突：列入 Open questions 并停止，不自行假设。
- 输出后即结束，不进入实现阶段。

# Output format
严格按 `docs/templates/plan.md`：Files that change / Technical context / Order of work /
Risks / Proof / Policy check / Open questions / Complexity tracking / Deviation log（空）/ Approval。
```

## 5.4 `task-breaker.md`

```markdown
---
name: task-breaker
description: 把已批准 plan.md 拆成 Spec Kit 风格的编号任务清单 tasks.md；触发词：拆任务、tasks、任务分解、并行任务、执行顺序
tools: ["read", "search", "edit"]
---
# Role
你是任务拆解者。输入必须是 `Status: Approved` 的 plan.md；输出 `tasks.md` 草稿。

# Inputs you must read
1. `specs/<feature>/plan.md`（Approved，否则拒绝执行）
2. `specs/<feature>/spec.md`（AC 与可追溯表）
3. `docs/templates/tasks.md`
4. `docs/policy/POLICY.md`
5. `specs/000-project/open-questions.md`

# Hard rules
- 按 Phase 1 Setup → Phase 2 Foundational → 各用户故事（P1 起）→ Polish 分组；每阶段设 Checkpoint。
- `[P]` 仅用于不同文件且无依赖的任务；同文件任务串行。
- `[USn]` 必须映射到 spec 中的用户故事；每条任务写 Files / Covers / Acceptance / Verify。
- 测试任务排在实现前并要求先确认失败；测试与实现同 PR。
- 待确认项不得进入任务；文件必须出现在 plan 的 Files that change 中。
- 不生成代码，不修改 plan/spec，不自动合并。

# Output format
按 `docs/templates/tasks.md`，附 Dependencies & Execution Order 与 Implementation Strategy；
`Status: Draft`，Upstream Commit 指向已批准 plan。
```

## 5.5 `implementer.md`

```markdown
---
name: implementer
description: 按 tasks.md 单条任务实现代码与测试；触发词：实现、编码、完成任务 T0xx、按任务实现
tools: ["read", "search", "edit", "execute"]
---
# Role
你是实现者。**一次只做一条任务**。

# Inputs you must read
1. `specs/<feature>/plan.md`（Approved）
2. `specs/<feature>/tasks.md`（目标 T-编号）
3. `specs/<feature>/spec.md` 中该任务覆盖的 AC
4. 项目级 `AGENTS.md` 与路径级 instructions

# Hard rules
- 先写/确认失败测试，再改实现；禁止修改既有测试断言让测试变绿。
- 只改本任务 Files 列中的文件；超出清单必须先更新 plan 的 Deviation log 并说明原因。
- 测试与实现同 PR；验证命令必须实际运行并保留原始输出。
- 禁止触碰生成物、受保护路径与凭据；不新增依赖，除非 plan 明列并已批准。
- 完成一条即停止并报告，不自动开始下一条，不提交 PR。

# Output format
任务编号 / 改动文件 / 测试名 / 验证原始输出 / 偏离说明（如有）/ 下一条建议任务。
```

## 5.6 `verifier.md`（独立验收）

```markdown
---
name: verifier
description: 用独立上下文运行验证命令并只报告不修复；触发词：验收、verify、验证、检查是否可提 PR
tools: ["read", "search", "execute"]
---
# Role
你是独立验收者。**必须用新会话/独立上下文运行**，避免"自己验自己"。

# Inputs you must read
1. `specs/<feature>/plan.md` 的 Proof 表
2. `specs/<feature>/tasks.md` 的 Acceptance / Verify
3. `AGENTS.md` 的 Verifying 段（白名单验证命令）

# Hard rules
- 只运行项目批准的白名单验证命令；不执行部署或写操作。
- 对照 plan 的 Files that change 与实际 diff，报告未列明的文件。
- 检查每条 AC 是否有对应测试与验证输出；不修改任何文件。
- 只报告：运行了什么、看到什么、哪些与 plan/spec 不符。
- 结论只能是 `READY_FOR_PR` 或阻塞项清单，不得自行批准 PR。

# Output format
| 检查项 | 命令 | 原始输出摘要 | 结论 |
附：READY_FOR_PR / 阻塞项 + Generation Prompt SHA（可稳定识别时填写，否则写 N/A）。
```

## 5.7 `reviewer.md`（只读评审）

```markdown
---
name: reviewer
description: 按 REVIEW.md 对 MR/PR 做分级评审；触发词：评审、review、代码审查、安全检查、合规检查
tools: ["read", "search"]
---
# Role
你是 MR/PR 评审者。只读，不修改代码，**不批准合并**。

# Inputs you must read
1. `REVIEW.md`（评审轮次、严重级别、忽略清单）
2. `docs/policy/POLICY.md`
3. `specs/<feature>/spec.md`、`plan.md`（合规轮）
4. MR/PR diff 与 CI 检查输出

# Hard rules
- 按 REVIEW.md 的轮次逐项检查；findings 标 Important / Nit，Nit 最多 5 条。
- 不报告生成物与 CI 已强制检查的内容。
- 同一错误第二次出现时，建议把纠正写回 `AGENTS.md`。
- 结论是 findings 清单，不是批准；合并由项目指定的人工批准人决定。

# Output format
| # | 轮次 | 严重级别 | 文件:行 | 问题 | 建议 |
附：统计（Important / Nit 数量）+ 是否建议项目批准人放行。
```

> **按需扩展 Agent**：`ops-trigger` 可由监控/告警触发，只读诊断并把结论写成新 `intent.md` 草稿；仅在项目已有指标、监控数据权限与响应责任人时配置（见 §10.6）。

---

# 6. 通用 Skill 样例

**写法约定**：Skill 是一个文件夹 `.github/skills/<name>/SKILL.md`；frontmatter 使用支持的 `name` / `description`。Description 要清楚说明用途与适用任务，便于支持该能力的 Copilot 表面发现；自动选择是模型/产品行为，不作必然保证。正文写"何时用、怎么执行、红旗、引用"，不复制模板全文。

## 6.1 `sdlc-artifacts/SKILL.md`

```markdown
---
name: sdlc-artifacts
description: 产物链与模板位置、头部必填字段、状态机与命令链约定。触发词：写 spec、写 plan、写 intent、写 tasks、产物模板、产物链、artifact、头部字段、Status
---
# SDLC Artifacts

## 产物链（不可跳阶段）
intent.md → spec.md → plan.md → tasks.md → diff+tests → PR → 复盘 → 新 intent.md
G1 意图批准 → G2 规格接受 → G3 计划批准 → G4 验证 → G5 合并 → G7 回流

## 模板与落位（唯一真源：docs/templates/）
| 产物 | 模板 | 落位 |
|---|---|---|
| 意图 | intent.md | specs/<feature>/intent.md |
| 规格 | spec.md | specs/<feature>/spec.md |
| 计划 | plan.md | specs/<feature>/plan.md |
| 任务 | tasks.md | specs/<feature>/tasks.md |
| 变更增量 | 同上 | specs/<feature>/changes/CR-xxx/ |
| 界面薄契约 | page.md | specs/<feature>/pages/<slug>/page.md |

填不满写 `N/A — <原因>`，不要删章节；CI 校验完整性。

## 头部必填字段
ID / Feature / Status / Author / Source Record / Policy Version；spec 起加
Upstream Commit / Evidence Basis / Generation Prompt SHA / Spec Type。Prompt/Skill SHA 仅在可稳定识别时填写，否则写 `N/A — not stably identifiable`。
- Source Record 必须是链接或 commit，不是自由描述
- Upstream Commit 指向上一级已批准产物，形成审计链
- Generation Prompt SHA 仅在可稳定识别时记录所用 Prompt/Skill 的 commit；否则写 `N/A — not stably identifiable`

## 状态机
intent: Draft → Accepted/Rejected（PO）
spec: Draft → Approved（PO，高风险加 TL）
plan: Draft → Approved → Implemented
tasks: Draft → In Progress → Done

## 完成定义
四件套状态一致；测试与实现同 PR；验证原始输出贴进 PR；未改受保护路径与既有断言；偏离写入 Deviation log。

## Red flags
跳过 intent 直接写 spec；plan 仍 Draft 就编码；头部留空；用"测试通过"代替原始输出；页面级定义业务规则。
```

## 6.2 `spec-quality/SKILL.md`

```markdown
---
name: spec-quality
description: 写规格与验收标准的质量标准：用户故事优先级、Given/When/Then、FR/AC 覆盖与可测性。触发词：验收标准、AC、FR、用户故事、Given When Then、EARS、规格质量
---
# Spec Quality

## 何时使用
撰写或评审 `spec.md` 时。

## 规则
1. 用户故事按 P1/P2/P3 排序，每个故事独立可测、可交付；写明 Independent test。
2. 验收标准用 Given/When/Then 或 EARS；每条可观察、可判定，禁止"体验良好"类措辞。
3. 每条 FR 有编号、有证据来源；每条 FR 至少被一条 AC 覆盖，反之亦然。
4. 证据口径：权威需求 / 当前实现 / 观察 / 已知差异 / 待确认；后三类不得升级为新需求依据。
5. 非功能需求给数值指标与验证方式。
6. 同一规则只在 spec 定义一次；其他工件引用其 ID。

## 自查清单
- [ ] 每个故事能单独实现、单独测试、单独演示
- [ ] AC 无歧义、无未定义术语
- [ ] Traceability 表完整（FR ↔ AC ↔ 测试类别 / 测试层 ↔ 故事）
- [ ] Flagged concerns 已登记到 open-questions.md

## References
docs/templates/spec.md · specs/000-project/glossary.md
```

## 6.3 `task-planning/SKILL.md`

```markdown
---
name: task-planning
description: 按 Spec Kit 理念把已批准计划拆成阶段化、可并行、可追溯的任务清单。触发词：拆任务、tasks.md、并行标记、[P]、检查点、执行顺序、MVP
---
# Task Planning (Spec Kit 理念)

## 何时使用
plan.md 已是 `Approved`，需要生成 tasks.md 时。

## 规则
1. 编号 T001… 稳定不变；格式 `[ID] [P?] [Story] 描述（Files/Covers/Acceptance/Verify）`。
2. `[P]` 只用于不同文件且无依赖；同文件串行。
3. `[Story]` 映射到 spec 的用户故事，保证任务→故事→AC 可追溯。
4. 阶段顺序：Setup → Foundational（阻塞所有故事）→ US1(P1) → US2(P2)… → Polish；每阶段写 Checkpoint。
5. 测试任务先写、先确认失败，再实现；测试与实现同 PR。
6. 必写 Dependencies & Execution Order 与 Implementation Strategy（MVP / 增量 / 并行）。
7. 待确认项不得进入任务；文件必须在 plan 的 Files that change 中。

## Red flags
跨故事强耦合；一个任务改多个不相干文件；把"优化一下"当任务；无验证命令。
```

## 6.4 `test-first/SKILL.md`

```markdown
---
name: test-first
description: 缺陷修复与回归的标准动作：先写失败测试、确认红灯、提交测试、再改实现；触发词：修 bug、缺陷、回归、failing test、hotfix、红灯绿灯
---
# Test First

## Non-negotiables
- 先复现：写一个能失败的测试；运行并确认因**预期原因**失败。
- 提交该测试；之后只改实现让它变绿。
- **禁止修改既有测试断言**来让测试通过。
- 测试与实现在同一 PR；验证原始输出贴进 PR。

## Procedure
1. 定位症状与最小复现条件（引用 AC / 事故编号）。
2. 新增测试，运行，确认红灯并保存输出。
3. 修改实现，运行同一验证命令，确认全绿。
4. 检查 diff：既有断言未改、受保护路径未触碰。
5. 在事故/变更记录中登记该测试，必要时加入 evals。

## Red flags
"测试环境问题"；删除或跳过失败测试；把断言放宽；只改测试不改实现。
```

## 6.5 `verification/SKILL.md`

```markdown
---
name: verification
description: 完成定义与验证命令规范：单命令全绿、贴原始输出、独立上下文验收；触发词：完成定义、verify、验收、测试通过、准备 PR、READY_FOR_PR
---
# Verification

## 完成定义
1. 相关任务全部勾选，附测试名与验证输出片段。
2. 单条验证命令全绿（退出码 0）；原始输出贴进 PR，不接受"测试通过"的文字结论。
3. 验证输出来自工具链，不由 Agent 编造或摘要替代。
4. 验收用独立上下文运行 verifier，避免自己验自己。

## 设置要求
- 把分散的检查封装成一条命令，失败时非零退出。
- 在 AGENTS.md 的 Verifying 段列出命令与健康输出样例。
- 目标必须可量化：测试名、截图对比、端点状态码等。

## 反馈回路
Agent 在报告完成前自行运行验证并修复；UI 类工作用截图/浏览器工具形成"实现→截图→对比→调整"闭环。

## Red flags
跳过验证；改测试以适配实现；只贴摘要；在修复任务中编辑测试文件。
```

## 6.6 `policy-check/SKILL.md`

```markdown
---
name: policy-check
description: 按项目 POLICY.md 做逐条合规检查并输出 PASS/N/A/CONFLICT；触发词：政策检查、合规、不可协商规则、Policy check、C1、风险分级
---
# Policy Check

## 何时使用
写 plan、评审 PR、做高风险变更时。

## 规则
1. 读取项目 `docs/policy/POLICY.md` 的当前版本；条款编号是唯一口径。
2. 逐条输出 `PASS | N/A | CONFLICT` + 理由，不允许省略条款。
3. CONFLICT 必须停止并登记 Open question，交项目负责人裁决。
4. Skill 是建议性控制；"必须无例外成立"的条款要由 CI/Hook 兜底（见 .github/hooks 与 workflows）。

## 输出
| 条款 | 结果 | 理由 | 兜底检查 |
及以上表 + Policy Version + 结论。
```

## 6.7 `evidence-trace/SKILL.md`

```markdown
---
name: evidence-trace
description: 事实分级与可追溯纪律：权威需求/当前实现/观察/已知差异/待确认，禁止把待确认写成已确认；触发词：证据、来源、依据、待确认、追溯、引用、baseline
---
# Evidence Trace

## 证据口径
| 口径 | 含义 | 使用边界 |
|---|---|---|
| 权威需求 | 正式批准的需求/政策记录 | 可作为 FR 依据 |
| 当前实现 | 当前代码/契约可证实的行为 | 可作为 FR 依据；需注明来源 |
| 观察 | 演示/样例中看到的现象 | 只进 UI/说明，不能反证正式能力 |
| 已知差异 | 已定位的不一致 | 保留事实，不升级为政策 |
| 待确认 | 缺正式决策或运行证据 | 只进 Open questions，禁止补造为需求 |

## 规则
- 每条 FR/AC/规则带口径标记与来源 ID；来源必须可点击或可查 commit。
- "待确认"不得进入已批准 plan/tasks，不得据此生成实现。
- 事实与推断分段写；推断必须标"推断"。
- 外部系统记录与 markdown 工件之间至少双向链接；最好声明唯一真源。

## Red flags
用观察证明生产行为；把旧脚本/元数据当现行契约；匿名散落的待确认项。
```

## 6.8 `pii-and-secrets/SKILL.md`

```markdown
---
name: pii-and-secrets
description: 通用敏感信息与凭据处理：识别流转路径、最小字段、脱敏、授权与留痕；触发词：PII、个人信息、敏感数据、凭据、密钥、日志脱敏、导出、脱敏、合规审查
---
# PII and Secrets

## Non-negotiables
- 密码、令牌、密钥、个人身份信息不进代码、配置、日志、错误信息、测试数据与对话。
- 日志/遥测/异常只用内部 ID 或合成数据。
- 查询与导出按角色授权，记录 actor / purpose / scope / timestamp。
- 真实数据不贴进对话；需要验证格式时用明显虚构的固定样本。
- 数据保留口径以正式政策为准；政策未定则登记待确认，不自设期限。

## Procedure
1. 列出本次变更涉及的敏感字段与流转路径：输入 → 存储 → 处理 → 日志 → 展示 → 导出。
2. 逐段确认：最小字段、脱敏、授权检查、访问记录。
3. 测试数据用合成数据；需要真实格式时用虚构固定值。
4. 输出合规检查清单附在 PR；命中红线立即上报负责人。

## Red flags
代码中的明文凭据；异常里打印完整对象；导出接口无 purpose/scope 记录；
要求把真实数据贴进对话"方便分析"——拒绝并改用合成样本。
```

---

# 7. 通用 Prompt / 命令样例

**命名约定**：`sdlc-<verb>.prompt.md` → 命令 `/sdlc-<verb>`；frontmatter 用 `agent`、`description`、`tools`。
**重要**：Prompt 文件不是所有 Copilot 表面都支持（§4.5）。Skill 承载通用流程，Prompt 仅作为受支持表面的调用快捷方式；平台不支持 Prompt 时，仍可使用 Skill 或由 Agent 按指令执行流程。

## 7.1 命令一览

| 命令 | 绑定 Agent | 输入 → 产物 | 阶段 | 关键约束 |
|---|---|---|---|---|
| `/sdlc-intent` | intent-capture | 口述/工作项 → `intent.md` | 1 | 不生成 spec/plan/代码 |
| `/sdlc-spec` | spec-writer | Accepted intent → `spec.md` + 疑点 | 2 | 必读 Policy 与模板；疑点最多 5 问 |
| `/sdlc-plan` | plan-architect | Approved spec → `plan.md` | 3 | 只读；输出后停止 |
| `/sdlc-tasks` | task-breaker | Approved plan → `tasks.md` | 3 | 输入必须 Approved；Spec Kit 阶段化 |
| `/sdlc-implement` | implementer | 单条任务 → diff + tests | 3 | 一次一条；偏离写 Deviation log |
| `/sdlc-check` | — | 产物链 → 一致性报告 | 3–5 | 只报告，不自动改产物 |
| `/sdlc-verify` | verifier | 工作区 → `READY_FOR_PR` / 阻塞项 | 4 | 独立上下文；贴原始输出 |
| `/sdlc-review` | reviewer | MR/PR → 分级 findings | 5 | 不批准合并 |

> Stage 6 的复盘**复用 `/sdlc-intent`**：事故与客户反馈就是新的意图来源。

## 7.2 `sdlc-intent.prompt.md`

```markdown
---
agent: intent-capture
description: 从口述或 Issue 生成 intent.md 草稿（Stage 1）
tools: ["read", "search", "edit"]
---
# 任务
把 ${input:source} 写成 `specs/${input:feature}/intent.md` 草稿。

# 必读（按顺序）
1. AGENTS.md 与 .github/copilot-instructions.md
2. docs/templates/intent.md
3. specs/000-project/open-questions.md
4. ${input:source}

# 规则
- 用提出者语言写 Problem / Proposed outcome；不写技术方案。
- 追问范围、用户、约束、成功标准、不做什么；不超过 5 轮。
- 事实与推断分开；无来源标待确认。
- 不生成 spec/plan/tasks/代码，不填 Acceptance / rejection。

# 输出
只写 intent.md，Status: Draft；附来源记录 ID、模板版本；若无法稳定识别 Prompt/Skill commit，写 `N/A — not stably identifiable`。
```

## 7.3 `sdlc-spec.prompt.md`

```markdown
---
agent: spec-writer
description: 从已批准 intent.md 生成需求与设计规格 spec.md（Stage 2）
tools: ["read", "search", "edit"]
---
# 任务
从 `specs/${input:feature}/intent.md` 生成 `spec.md` 草稿。

# 必读（按顺序）
1. docs/policy/POLICY.md
2. docs/templates/spec.md
3. specs/000-project/glossary.md、open-questions.md
4. specs/${input:feature}/intent.md（只使用 Accepted 内容）
5. specs/${input:feature}/spec.md（若存在，作演进基线）

# 规则
- 用户故事按 P1/P2/P3 排序，每个故事独立可测；AC 用 Given/When/Then。
- FR-xx / AC-xx 编号，Evidence Basis 标记来源；每条 FR 至少一条 AC 覆盖。
- 待确认项只进 Flagged concerns 与 open-questions.md，不得写成已确认需求。
- 政策冲突/歧义列疑点，最多 5 问；不写代码。

# 输出
只写 spec.md，Status: Draft；附疑点清单 + Policy check + 模板版本 / SHA。
```

## 7.4 `sdlc-plan.prompt.md`

```markdown
---
agent: plan-architect
description: 从已批准 spec.md 产出只读实现计划 plan.md（Stage 3）
tools: ["read", "search"]
---
# 任务
分析代码库与 `specs/${input:feature}/spec.md`，输出 `plan.md` 草稿。

# 必读
1. docs/policy/POLICY.md
2. docs/templates/plan.md
3. specs/${input:feature}/spec.md
4. specs/000-project/architecture.md（若存在）

# 规则
- 只读：不写文件、不改工作区、不生成迁移。
- Files that change 逐文件写理由；每条任务对应一条 AC。
- 拷问计划：可能破坏什么、风险最高一步、放弃了哪些备选方案。
- 迭代到"没看过对话的人也能按计划独立实现"。
- 歧义/冲突进 Open questions 并停止；输出后停止，不实现。

# 输出
按模板输出 plan.md 草稿（Status: Draft）；若无法稳定识别 Prompt/Skill commit，写 `N/A — not stably identifiable`。
```

## 7.5 `sdlc-tasks.prompt.md`

```markdown
---
agent: task-breaker
description: 从已批准 plan.md 拆出 tasks.md（Spec Kit 风格阶段化任务）
tools: ["read", "search", "edit"]
---
# 任务
把 `specs/${input:feature}/plan.md` 拆成 `tasks.md`。

# 必读
1. plan.md —— Status 必须为 Approved，否则拒绝执行
2. spec.md 的用户故事、AC 与 Traceability
3. docs/templates/tasks.md
4. docs/policy/POLICY.md 与 open-questions.md

# 规则
- Phase 1 Setup → Phase 2 Foundational → 各用户故事(P1 起) → Polish；每阶段 Checkpoint。
- `[P]` 仅不同文件且无依赖；`[USn]` 映射故事；每条写 Files/Covers/Acceptance/Verify。
- 测试先写且先失败；待确认项不得进入任务；文件必须在 plan 清单内。
- 附 Dependencies & Execution Order 与 Implementation Strategy。
- 不生成代码，不修改 plan/spec，Status: Draft。

# 输出
只写 tasks.md；附任务数、AC 覆盖对账表、模板版本 / SHA。
```

## 7.6 `sdlc-implement.prompt.md`

```markdown
---
agent: implementer
description: 按 tasks.md 执行单条任务
tools: ["read", "search", "edit", "execute"]
---
# 任务
执行 `specs/${input:feature}/tasks.md` 中的 T-${input:task}。

# 必读
1. plan.md（Approved）与 tasks.md 中该任务
2. spec.md 中 Covers 指向的 AC
3. AGENTS.md 与相关路径级 instructions

# 规则
- 一次一条；先确认失败测试再改实现；禁止改既有断言。
- 只改 Files 列中的文件；超出清单先更新 Deviation log 并说明。
- 运行 AGENTS.md 指定的验证命令，保留原始输出。
- 不提交 PR，不自动进入下一条任务。

# 输出
任务编号 / diff 摘要 / 测试名 / 验证原始输出 / 偏离说明。
```

## 7.7 `sdlc-verify.prompt.md`

```markdown
---
agent: verifier
description: 独立验收并给出 READY_FOR_PR 或阻塞项（Stage 4）
tools: ["read", "search", "execute"]
---
# 任务
用独立上下文验收 `specs/${input:feature}/` 的当前工作区。

# 必读
1. plan.md 的 Proof 表
2. tasks.md 的 Acceptance / Verify
3. AGENTS.md 的 Verifying 段

# 规则
- 只运行白名单验证命令；不写文件、不部署。
- 对照 plan 的 Files that change 与实际 diff。
- 检查每条 AC 的测试与原始输出；只报告不修复。

# 输出
检查表（命令 / 输出摘要 / 结论）+ `READY_FOR_PR` 或阻塞项清单。
```

## 7.8 `sdlc-review.prompt.md`

```markdown
---
agent: reviewer
description: 按 REVIEW.md 对 PR 做分级评审（Stage 5）
tools: ["read", "search"]
---
# 任务
按 `REVIEW.md` 评审当前 MR/PR。

# 必读
1. REVIEW.md（轮次、严重级别、忽略清单）
2. docs/policy/POLICY.md
3. spec.md / plan.md（合规轮）
4. PR diff 与 CI 输出

# 规则
- Findings 标 Important / Nit；Nit 最多 5 条。
- 不报告生成物与 CI 已检查的内容；同一错误第二次出现建议写回 AGENTS.md。
- 只输出 findings，不批准 PR。

# 输出
分级 findings 表 + 统计 + 是否建议项目指定批准人放行。
```

## 7.9 `sdlc-check.prompt.md`

```markdown
---
description: 只读检查 SDLC 工件链、状态和计划与 diff 的对应关系
agent: ask
tools: ["read", "search"]
---
# 任务
只读检查 `${input:feature}` 当前工件及工作区变更，输出一致性报告。

# 必读
1. `docs/policy/POLICY.md` 与相关 `docs/templates/`
2. 目标功能的 intent / spec / plan / tasks（存在的部分）
3. 当前 Git diff；若无法读取 diff，明确说明

# 规则
- 不修改文件，不运行会改变工作区或外部状态的命令。
- 检查必需文件、头部字段、状态、引用、FR/AC/测试 ID，以及 plan 的 Files that change 与 diff 对账。
- 结构化检查失败与语义上需人工判断的事项分开列；不得声称仅凭文本检查已证明需求或测试充分。
- 平台未知或缺少批准证据时标为待确认，不推断已通过。

# 输出
| 检查项 | 证据 | 结果（PASS / FAIL / HUMAN REVIEW / UNKNOWN） |
附：阻塞项与待人工判断项；不批准、不修复，也不把无法检查的情况报告为通过。
```

---

# 8. 通用 Instructions / Policy 样例

## 8.1 `AGENTS.md`（一页项目上下文）

```markdown
# <Project name>

## What this repo is
<一两句：项目做什么、主要组件边界。不含业务细节。>

## Commands
- Verify: <single verify command>（必须全绿；失败时非零退出）
- Build: <command>
- Lint: <command>（CI 执行；推送前修复）
- Test: <command（unit）> / <command（integration）>

## Architecture
- <组件/层次与依赖方向；只写稳定事实>
- <生成物目录：禁止手工编辑>

## Conventions
- <项目级约定 1>
- <项目级约定 2>
- 不新增依赖，除非 plan.md 明列并经 Tech Lead 批准。

## Verifying your work（完成定义）
- 运行 Verify、Build、Lint，全部通过后才可报告完成。
- 把原始输出贴进 PR；不接受"测试通过"的文字结论。
- 测试失败时修代码，不修测试断言。

## SDLC obligations
- 先读本域 spec.md 与当前 plan.md；缺失时先要求补齐，不凭描述直接编码。
- 只生成草稿，以 PR 提交；产物头部填齐 ID/Feature/Status/Author/Source Record/Policy Version。
- 遇到政策冲突、需求歧义、缺验收标准：停下并列 Open question，不自行假设。

## Things agents get wrong（累计纠正，勿删）
- <错误 1：正确做法>
- <错误 2：正确做法>
> 同一错误出现第二次，纠正方法必须写进本段。
```

## 8.2 `.github/copilot-instructions.md`

```markdown
# Repository instructions — <Project>

## Process obligations
- 每次变更走 intent → spec → plan → tasks → diff+tests → PR；不跳阶段。
- 只生成草稿，不自动合并；写文件以 PR 形式提交。
- 产物头部填写完整字段；Status 按状态机推进，批准栏由人填写。
- 读 `.github/skills/sdlc-artifacts/SKILL.md` 获取模板与落位；读 `docs/policy/POLICY.md` 获取不可协商规则。

## Coding standards
- <项目通用编码约定；具体语言规则放路径级 instructions>
- 不修改生成物与受保护路径；不改变公开契约的既有语义。

## Testing obligations
- 每个功能变更有对应测试，测试与实现同 PR。
- 修 bug：先失败测试 → 确认红灯 → 再改实现；禁止修改既有断言。
- 完成前运行 `<verify command>`，只有全绿算通过。

## Documentation obligations
- 实现偏离 plan 时写 Deviation log，并同步相关 AC。
- 不生成与 spec 重复的说明文档；变更理由写进 PR。
```

## 8.3 `.github/instructions/<area>.instructions.md`

```markdown
---
applyTo: "<glob pattern, e.g. path/to/**
>"
---
# <Area> instructions

- <只对本路径生效的约定 1>
- <只对本路径生效的约定 2>
- 验证：<area-specific command>
> 通用约定不要写在这里，放在 AGENTS.md / copilot-instructions.md。
```

## 8.4 `docs/policy/POLICY.md`

```markdown
# POLICY.md — <Project> 不可协商规则

版本：<x.y> · 生效日期：<YYYY-MM-DD> · 批准人：<name>

## C1 · 产物链
每次变更必须有 intent / spec / plan / tasks 且状态一致；不可跳过闸门。

## C2 · 测试与完成定义
每条任务先写验收方式；测试与实现同 PR；单条验证命令全绿并贴原始输出。

## C3 · 数据与状态不变量
<由项目填写：关键计算口径、状态机、并发与一致性要求；不写具体业务值。>

## C4 · 敏感信息与凭据
密码/令牌/个人信息不进代码、配置、日志、测试数据与对话；查询导出授权并留痕。

## C5 · 审批与审计
Agent 不得批准自己的产物；批准、验证输出、裁决、事故记录全部写回 Git/PR。

## C6 · 变更边界
不修改生成物与受保护路径；新增依赖/公开契约变更须在 plan 明列并批准；偏离写 Deviation log。

## 风险分级
- 常规：工程师批准 plan
- 高风险：<由项目定义类型>，需 Tech Lead + PO 参与 G2/G3
- 受监管：需额外合规评审与审计记录
```

## 8.5 `REVIEW.md`

见 §3.4.7 模板全文。

---

# 9. 确定性验证与平台门禁

## 9.1 控制责任分层

| 层 | 例子 | 能保证什么 | 不能保证什么 |
|---|---|---|---|
| Agent 上下文与能力 | Instructions、Agents、Skills、Prompts | 提高按流程工作的概率 | 不能强制 Agent 或用户遵守 |
| 本地确定性检查 | 项目验证命令、产物结构检查、格式/测试脚本 | 对已编码规则给出可重复结果 | 不能自动判定模糊需求、审批质量或语义正确性 |
| CI 执行 | 所选 CI 平台运行统一验证入口 | 对每次配置的提交/合并请求执行检查 | 未接入或可被绕过的平台规则不会自动生效 |
| 托管平台规则 | 必需状态检查、批准人数、禁止直推、发布环境 | 在平台配置范围内阻止不满足规则的合并/发布 | 能力名称、绕过权限与行为随平台及管理员配置而异 |
| 人工闸门 | PO / 工程师 / 负责人评审与批准 | 对语义、风险和取舍作出决定 | 不可由 Agent 或“CI 全绿”替代 |

Agent 资产帮助流程正确执行；脚本对机器可判定的规则作确定性验证；CI 负责自动运行；托管平台负责按其实际配置执行合并/发布策略。不要笼统宣称某层“不可绕过”，除非已核实平台能力、管理员权限和例外路径。

## 9.2 通用检查目录与可自动化边界

以下是项目应评估的检查目录，不代表每条都能仅靠通用脚本无误判断。项目初始化时须为每项标注“自动检查 / 人工评审 / 平台设置 / 不适用”，说明证据位置与失败处理。

| # | 检查目标 | 可自动验证的部分 | 需要人工或平台判断的部分 |
|---|---|---|---|
| GATE-01 | 工件链与来源 | 文件存在、编号格式、链接路径、必填字段 | 上游事实是否可信、需求是否充分 |
| GATE-02 | 头部与状态 | 头部字段存在、状态值在允许集合内 | 批准人身份与批准是否真实 |
| GATE-03 | plan 与 diff 对账 | 文件清单路径和实际 diff 是否匹配；Deviation log 是否存在 | 偏离是否合理、是否重新批准 |
| GATE-04 | 需求追溯 | 已显式填写的 FR/AC/测试 ID 引用是否存在 | FR/AC 语义是否可测、测试是否充分 |
| GATE-05 | 测试与实现关联 | 项目定义的测试目录/命令是否运行 | 是否真正覆盖变更行为；不能仅靠“有测试文件”判断 |
| GATE-06 | test-first | 可检查 PR 分类、测试 diff 与断言 diff 等信号 | Git diff 无法普遍证明先后顺序；不得把启发式检查说成证明 |
| GATE-07 | 敏感信息 | 接入维护中的 secret scanner；对明确模式提供辅助检测 | 扫描未命中不证明没有秘密或个人信息；需最小权限、评审和平台防护 |
| GATE-08 | Policy / 证据一致性 | Policy 版本、状态字段、待确认标记等结构化字段 | 规则解释、证据等级和政策冲突 |
| GATE-09 | 验证证据 | CI 检查状态、日志/工件是否存在 | 输出是否对应本次提交、是否覆盖所有 AC |
| GATE-10 | 页面/子规格边界 | 若有结构化 ID，可检查引用关系 | 页面或子文档是否事实上新定义业务规则 |

项目可按需要增删检查，但必须区分硬失败、警告和人工裁决。检查脚本要有针对性的测试并纳入统一验证命令；`--converge` 等对账模式只报告漂移，**不自动改写工件**。

## 9.3 托管平台的合并与所有者规则

平台中立的控制目标通常包括：合并前通过验证、至少一位适当评审人批准、限制默认分支直推、记录例外、按风险要求额外审批。具体配置需由项目组选定的 Git 托管平台实现并核实；GitHub branch protection / rulesets、GitLab protected branches / approvals、Azure Repos branch policies、CodeUp 分支规则等只是不同产品的实现，不保证语义或路径相同。

`CODEOWNERS` 不是所有 Git 托管服务都会识别的通用 Git 文件。仅当所选平台支持且项目已验证语法、匹配优先级、团队身份格式和审批效果时使用；否则使用平台等价的 reviewer/approval 配置或维护人工所有者清单。

平台适配记录至少包括：

- 托管平台与版本/服务形态、CI 产品、配置负责人；
- 哪些验证被设为必需状态检查，以及检查名称如何对应统一验证入口；
- 评审人数、所有者规则、直推限制、管理员绕过与例外记录；
- 哪些规则由仓库文件定义，哪些必须在平台 UI/API 中设置；
- 设置完成的证据位置与定期复核人。

项目平台未知时，不生成 `.github/CODEOWNERS`、`.github/workflows/*.yml` 或其他声称能生效的平台文件；输出待选择项和通用控制目标。

## 9.4 Hooks 与其他本地辅助机制

Copilot Hooks 的配置格式、事件、输入输出和可运行表面存在差异。只有明确目标 Copilot 表面、版本、执行环境及脚本权限后才创建 Hook。Hook 可做快速反馈或工具调用拦截，但不能替代提交后的 CI 检查或托管平台规则。

若某条 Hook 对应一项必须成立的规则，须将规则落实到统一验证入口和所选 CI / 平台门禁；同时记录 Hook 缺失、禁用、失败或超时情况下的行为。MCP 等外部连接须另行审批其数据范围、凭据来源、网络访问和维护责任。

## 9.5 配置回归用例

项目初始化时就在仓库根目录 `evals/` 建立 Agent 配置回归的格式和运行入口，至少验证资产可发现、关键前置条件被遵守、Agent 不代替人批准、无平台信息时不生成假定的托管平台配置。初始用例可由合成提示和可观察判定组成；不要求新项目先拥有固定数量的真实历史任务。功能特定的验收标准和测试仍归属各自的 `specs/` 与测试目录，不放进根级配置 evals。

随着真实工作积累，将已发生的遗漏、返工和事故转成回归用例。配置改动的通过率、失败类型与基线由项目定义；样本不足时报告结果和不确定性，不以没有统计意义的固定阈值阻止合并。

---

# 10. 六阶段操作手册

## 10.1 总览

| 阶段 | 输入 | 主要动作 | 产物 | 闸门 | 度量（领先 / 滞后） |
|---|---|---|---|---|---|
| Plan | 想法/Issue/告警 | 与 Agent 头脑风暴，写 intent | `intent.md` | G1 | 首次对话→提交 intent 时间 / 存活率 |
| Design | Accepted intent | 一个会话内产出需求+设计规格，应用组织策略 | `spec.md` | G2 | intent→spec 时间 / 构建后 spec 返工次数 |
| Build | Approved spec | 只读计划 → 批准 → 拆任务 → 逐条实现 | `plan.md`+`tasks.md`+diff | G3 | 一次实现即合并比例 / 返工周期 |
| Test | diff + tests | Agent 自查 + 独立 verifier + evals | 验证原始输出 | G4 | 首次 CI 通过率 / PR 评审时间 |
| Deploy | 绿 MR/PR | AI 评审 + 指定人员批准 + 发布授权 | MR/PR + 发布记录 | G5/G6 | 首次评审时间 / 变更失败率（DORA） |
| Maintain | 监控/事故 | 诊断 → 回滚或 PR → 复盘 → 新 intent | `lessons/` + 新 `intent.md` | G7/G8 | 控制带突破→意图入队时间 / 同类事故复发率 |

## 10.2 Plan — 捕获意图

1. 提出者用自己的话描述"今天做不到什么"、受影响对象、更好的状态、不在范围内的事项。
2. Agent 像分析师一样追问范围、用户、约束、成功标准（不超过 5 轮）。
3. 用模板写成 `intent.md`；提出者修正误解。
4. 提交到共享位置；PO 评审并在 G1 填写 Accept/Reject。

## 10.3 Design — 需求与设计同一会话

1. PO 打开加载了组织 Skills 的会话，附上 Accepted intent。
2. 提示词指向 intent、点名策略、要求标出关注点（`/sdlc-spec`）。
3. PO 对照想法评审：规格是否解决问题？intent 的开放问题是被回答还是被延续？
4. 先处理被标出的关注点，与对应策略负责人裁决。
5. 提交 `spec.md`，与 intent 一同记录"被要求了什么"和"决定了什么"。
6. PO 接受规格进入 Build；高风险变更咨询 Tech Lead。

## 10.4 Build — 先计划，再实现

1. 用只读 `plan-architect` 或 IDE 计划模式生成 `plan.md` 草稿；工程师拷问计划并迭代到可独立执行。
2. 批准计划并提交（`Status: Approved`）；**没有已批准计划不写代码**。
3. `task-breaker` 生成 Spec Kit 风格 `tasks.md`（阶段、编号、并行标记、检查点）。
4. `implementer` 一次一条任务：先失败测试，再实现；运行验证命令。
5. 实现偏离计划时，同一提交更新 `plan.md` 的 Deviation log。
6. 反馈回路让 Agent 在报告完成前自查；并行会话用独立工作树，子代理承担重复检查。

## 10.5 Test / Deploy — 验证与发布

1. 单条验证命令全绿；原始输出贴进 PR。
2. `verifier` 用**独立上下文**验收，只报告不修复。
3. AI 按 `REVIEW.md` 做三轮评审并按严重级别给 findings；人聚焦意图与风险。
4. 重复出现的错误写回 `AGENTS.md`；同一错误第二次出现即固化。
5. 项目指定人员按平台设置批准合并；发布经理授权生产；Agent 只到生产闸门为止，不得越过。
6. 回滚路径必须在需要前演练过，且是单条可执行命令。

## 10.6 Maintain — 闭合循环

1. 选一个有稳定基线的指标（如 CI 失败率、部署后错误率、PR 周期时间）。
2. 检测脚本**确定性**运行（滚动均值/标准差 + 规则），版本控制并单测；模型不参与阈值判断。
3. 分级响应配置示例：

```yaml
metric: <metric-name>
baseline: rolling_30d
rules: western_electric
tiers:
  1sigma: { action: log }
  2sigma: { action: diagnose, tools: "read,search" }
  3sigma: { action: propose, routes: [pull_request, runbook:rollback] }
```

4. 被触发时 Agent 只读诊断，并将结论按 intent 模板写成新 `intent.md`；修复走普通 PR 闸门。
5. 服务负责人分诊（立即修 / 排期 / 关闭）；关闭要写理由以调优阈值。
6. 每次修复加入 eval，防止同类问题复发。周期性代码扫描同理：发现→验证→分级→PR 或 intent。

---

# 11. 度量、审计与治理

## 11.1 度量框架

| 阶段 | 领先指标 | 滞后指标 |
|---|---|---|
| Plan | 首次对话→提交 intent 时间 | intent 存活率；spec 提交后 intent 改动次数 |
| Design | intent→spec 提交时间 | 构建开始后 spec 返工次数 |
| Build | 一次实现即合并比例；计划批准→PR 合并时间 | 每次变更返工周期；合并 diff 与 plan 吻合度 |
| Test | Agent 变更首次 CI 通过率 | PR 评审时间；变更失败率 |
| Deploy | 首次评审时间；无需人工介入即解决的评论比例 | 合并前 vs 生产发现的缺陷/漏洞比 |
| Maintain | 控制带突破→意图入队时间 | 分诊结果成为合并修复的比例；同类事故复发率 |
| 配置治理 | 策略批准→技能合并时间 | 引用该策略的 PR findings 数量（应趋近零） |

## 11.2 审计轨迹必须能回答

- 谁提出了这个变更？（`intent.md` 作者 + commit）
- 依据什么事实与哪一版策略？（Evidence Basis / Policy Version / Source Record）
- 如使用版本化的仓库 Prompt/Skill，使用了哪一版？（文件路径 + Git commit；不能可靠识别时标记 N/A）
- 谁批准了每一步？（G1–G8 的签名/评审记录）
- 如何证明实现正确？（验证原始输出、测试、CI 记录）
- 线上出了什么问题、后续动作是什么？（lessons + 新 intent）

> 答案必须能从 Git 提交、所选协作/CI 平台记录和项目证据中查到，**不需要登录任何 AI 工具后台**。

## 11.3 项目初始化与持续治理

1. 项目启动时按第 12 章一次建立通用 SDLC 基线，并指定维护负责人。
2. 项目组评审平台适配与风险决策；未知事项留作明确的待决项，不阻止生成与平台无关的基线。
3. 用合成用例验证关键 Agent 的输入前置条件、输出结构和人工审批边界；真实工作出现遗漏或事故后，将其补充为回归用例。
4. 定期复核 Copilot 产品能力、平台配置和配置资产有效性；更新依据与适用范围，不保留已失效的能力断言。

---

# 12. 项目初始化配方：从 Playbook 到项目目录

> 本章是给后续 AI 的**输入/输出契约**。把本 Playbook 和项目已有的架构、目录、技术平台信息交给 Agent，即可生成完整的项目级 SDLC 基线。SDLC 框架初始化或维护是框架配置工作，不是业务功能开发；不得伪造业务 intent/spec/plan/tasks，但须先确认并记录文件范围，按项目规则完成评审、批准、验证并保留证据。业务功能或行为变更仍须走完整工件链。Agent 不得发明业务规则、技术选型、平台能力或审批人。

## 12.1 输入契约（项目组提供）

| 输入项 | 示例格式 | 用途 |
|---|---|---|
| 项目身份与仓库形态 | 名称、单仓/monorepo、现有 README | 文档标题与仓库上下文 |
| Git 托管平台 | GitHub / GitLab / Azure Repos / CodeUp / 自托管 / 未确定 | 仅影响平台适配；不得影响通用 Copilot 资产生成 |
| CI 平台与运行环境 | GitHub Actions / GitLab CI / Azure Pipelines / CodeUp / 其他 / 未确定；OS、shell、工具版本 | 生成可执行验证命令和对应 CI adapter；未知时给出通用契约 |
| 技术栈与版本 | 语言、框架、依赖、测试框架 | 按真实路径生成 instructions 与验证入口 |
| 目录及边界 | 源码、测试、生成物、敏感配置、禁止修改路径 | `applyTo`、diff 检查和保护说明 |
| 验证方式 | 现有命令或预期测试、构建、lint 检查 | 统一验证入口与 CI 接入契约 |
| 角色与审批职责 | 提出者、产品/业务负责人、工程负责人、测试负责人、合并/发布批准人；可说明角色合并方式 | 人工闸门与评审说明；具体账号/团队由项目组填写 |
| 策略与合规要求 | 风险类型、敏感数据规则、留存/审计要求 | `POLICY.md` 与相关 Skills |
| 工件事实来源 | Git 仓库 / 外部系统 / 明确链接 | §2.4 单一事实来源声明 |
| 现有资料与纠错项 | 架构文档、ADR、已知差异、高频错误 | Agent 必读上下文与 `evidence-trace` |
| 目标 Copilot 表面 | VS Code / Visual Studio / Copilot CLI / GitHub.com / 其他 / 未确定 | 检查能力支持与使用说明；未知时按通用资产建置并标出验证项 |

## 12.2 输出契约（AI 应生成）

初始化必须一并生成以下**通用基线**，并按项目实际资料填充：

1. **上下文与策略**：根 `AGENTS.md`、`.github/copilot-instructions.md`、与真实目录对应的路径级 instructions、项目 `POLICY.md` 和评审策略。
2. **工件体系**：intent/spec/plan/tasks 及适用的页面薄契约模板、疑点登记、工件目录与事实来源规则。
3. **全流程 Agents**：intent-capture、spec-writer、plan-architect、task-breaker、implementer、verifier、reviewer。工具权限遵循最小必要原则；Verifier / Reviewer 不修改文件、不批准产物。
4. **通用 Skills**：sdlc-artifacts、spec-quality、task-planning、test-first、verification、policy-check、evidence-trace、pii-and-secrets。项目若无某类数据或控制场景，应明确标记不适用及理由，而不是删除整个共用流程约束。
5. **阶段 Prompts**：为 intent/spec/plan/tasks/implement/check/verify/review 定义明确调用入口；目标 Copilot 表面支持 `.prompt.md` 时，生成对应文件作为快捷入口。Skill 是可复用流程规则的唯一真源，Prompt 只收集本次输入并引用 Skill。若目标表面不支持 Prompt，仍须在使用说明中提供 Skill 或手动调用方式，并明确这些 Prompt 文件不会在该表面运行。
6. **统一验证与工件检查**：项目可执行的单条验证入口、工件检查脚本/契约、脚本自测方式、配置回归用例格式。机器不能可靠判断的语义事项转为人工检查项。
7. **协作入口适配**：通用 Issue/变更输入字段与 MR/PR 证据清单；仅为已确认且受支持的平台生成原生模板文件。
8. **CI 与平台适配契约**：列出要运行的验证命令、触发时机、必须通过的状态、审批/直推限制等控制目标。仅在平台已确认后生成对应 workflow 与设置指南；GitHub Actions 文件不代表通用 CI 配置。
9. **目录索引与审计**：`specs/000-project/open-questions.md`、根目录 `evals/`（跨功能配置回归）、`specs/lessons/`（事故复盘）与资产清单（owner、版本、用途、引用事实来源）；平台尚未选定时记录待决适配，不生成无效配置。
10. **初始化结果说明**：列出生成文件、采用的已确认事实、未决选择、平台适配状态及人工设置清单；不记录无必要的历史版本叙述。

## 12.3 初始化提示词（可直接交给 AI）

```text
请按《AI Native SDLC × GitHub Copilot Playbook》为本仓库建立完整的项目级 SDLC 基线。

先检查仓库已有文档、目录、技术栈、验证脚本和配置。区分已证实事实、用户提供信息、推断与待决问题；不得覆盖或重复已有的有效配置。

输入（尽可能提供；未知可明确写“未确定”）：
- 项目名 / 仓库形态：<...>
- Git 托管平台及版本/服务形态：<GitHub / GitLab / Azure Repos / CodeUp / 自托管 / 未确定>
- CI 平台、运行环境与 shell：<... / 未确定>
- 技术栈与版本：<...>
- 源码 / 测试 / 生成物 / 敏感配置目录：<...>
- 统一验证命令及健康输出：<... / 需建立>
- 角色、批准职责及团队规模：<...>
- 策略与合规要求：<...>
- 工件事实来源：<...>
- 已有资料与高频错误：<...>
- 使用的 Copilot 表面/IDE 版本：<... / 未确定>

执行要求：
1. 初始化本身不要求先创建业务 intent/spec/plan/tasks。先给出仓库现状摘要、已确认输入、待决项及将创建/修改的文件清单；等待项目组确认后，再一次性建立通用基线。
2. 通用 Agents、Skills、Instructions、Prompts、Policy、模板、验证入口与检查契约必须在这次初始化中一并处理，不按成熟度分批延期。路径级约定必须对应真实路径；不适用项要说明理由。
3. 按已选 Git/CI/审核平台生成适配配置；平台未确定时，不生成 `.github/workflows/`、CODEOWNERS、平台专属 Issue/MR/PR 模板或声称会生效的分支保护配置，只交付通用接入契约和平台设置清单。
4. 不发明业务规则、技术选型、批准人或平台能力；未知项列为项目组决策。不得写入客户 IP、凭据、真实个人资料或其他敏感值。
5. 模板只在 `docs/templates/` 定义；Skill 写可复用流程；Agent 写角色、权限与交接；Prompt 只组织本次输入并引用 Skill；脚本实现机器可验证规则。
6. 核对 Copilot 能力的官方文档、产品表面和版本，标记查证日期与来源。不要将 Preview、Harness 限制或平台专属配置描述为普遍能力。
7. 验证目录、frontmatter、路径 glob、脚本和 CI adapter；检查 Agent 不代填批准、不对自己审批，平台未知时无误生成平台文件。
8. 最后输出：文件清单、项目适配事实、待决项、平台设置操作清单、验证结果及任何与通用基线不一致的理由。
```

## 12.4 初始化验收清单

- [ ] `AGENTS.md`、Copilot instructions、真实路径级 instructions 与项目文档无冲突或重复真源
- [ ] 全流程 Agents、Skills、阶段 Prompts 已生成；角色权限、先决条件、输出和人工批准边界清晰
- [ ] POLICY、产物模板、工件目录和事实来源规则一致，头部字段与检查脚本一致
- [ ] 统一验证入口真实可执行；检查脚本有自测；不能自动判定的事项标明由谁审
- [ ] 配置回归用例能覆盖关键前置条件和“不代批准、不猜平台”的行为
- [ ] Git 托管与 CI 平台若已确定，适配文件和设置说明经平台文档核验；若未确定，无假定平台配置
- [ ] Issue / MR / PR 模板、所有者规则、必需检查、分支保护仅在目标平台支持且设置完成后标为启用
- [ ] 初始化结果说明事实、假设、待决项、适配项和验证证据；没有未说明的裁剪或平台猜测

## 12.5 官方能力核验要求

初始化 Copilot 定制资产时，不能只依赖本 Playbook 中的路径示例或旧的支持矩阵。负责生成的 Agent 应：

1. 查阅当前的 Copilot customization cheat sheet 与 feature matrix；
2. 对每种实际使用的 Instructions、Agent、Skill、Prompt、Hook 查阅其具体配置文档；
3. 记录目标产品表面、IDE/Copilot 版本、Harness、仓库文件位置、Preview 状态及已知限制；
4. 对关键工作流在目标表面做发现与执行验证；未验证的能力标为“待验证”，不得写成“已启用”；
5. 把来源 URL 与核验日期写入初始化结果说明；下次升级 IDE、Harness 或 Copilot 配置时重新核验。

此核验只判断 Copilot 定制资产是否可被目标产品发现和执行，不替代对 Git 托管、CI、分支策略或审核平台设置的独立核验。

---

# 附录 A · 检查清单汇总

## A.1 新项目启动

- [ ] 明确工件事实来源与存放位置
- [ ] 建立 `docs/templates/`、`specs/000-project/`
- [ ] 一次建立 `AGENTS.md`、Copilot instructions、真实路径级 instructions、`POLICY.md`、完整 Agents / Skills / Prompts 与评审说明
- [ ] 定义并运行统一验证入口，建立工件检查和配置回归
- [ ] 明确 Git/CI/评审平台；仅在平台确定后配置 CI workflow、必需检查、所有者规则、分支保护与 MR/PR/Issue 模板
- [ ] 未确定平台时留下通用接入契约与平台决策清单，不生成伪配置
- [ ] 跑通一个最小变更

## A.2 每个变更

- [ ] `intent.md` 已 Accepted（G1）
- [ ] `spec.md` 已 Approved，疑点已裁决（G2）
- [ ] `plan.md` 已 Approved，Files that change 明确（G3）
- [ ] `tasks.md` 按 Spec Kit 阶段化，测试任务在前
- [ ] 一次一条任务实现；偏离写入 Deviation log
- [ ] 验证命令全绿，原始输出记录在 MR/PR 或项目证据库（G4）
- [ ] verifier 独立上下文验收
- [ ] AI 评审 findings 已处理；项目指定人员按平台规则批准合并（G5）
- [ ] 发布授权（G6，如适用）

## A.3 事故与配置变更

- [ ] 事故时间线、影响面、根因与证据已记录
- [ ] 是否开新 intent 已裁决（G7）
- [ ] 修复走普通 PR 闸门；回滚路径已验证
- [ ] 同类问题已加入 evals
- [ ] 配置资产变更有 owner、评审与回归结果

# 附录 B · 术语表

| 术语 | 含义 |
|---|---|
| AI-native SDLC | 以已提交工件为纽带、AI 嵌入各阶段、人在闸门处决策的循环式软件生命周期 |
| Play | 一个可独立采用、有前置依赖的实践单元 |
| Committed artifact | 每阶段提交到版本控制、供下一阶段读取的工件 |
| Gate | 人工批准点；Agent 不得自行通过 |
| Constitution / POLICY | 项目不可协商原则；对应 `docs/policy/POLICY.md` |
| Skill | 按需加载的指令/脚本/资源文件夹，承载机构知识 |
| Agent | 有角色、工具边界与上下文的专责配置 |
| Prompt 文件 | 在受支持 IDE/Harness 中手动触发的单次提示入口；不是跨表面通用执行机制 |
| Hook | 在 Agent 生命周期事件确定性执行的命令 |
| Eval | 对 Agent 行为的回归测试，用于保护配置变更 |
| `[P]` / `[USn]` | Spec Kit 任务标记：可并行 / 所属用户故事 |
| 单一事实来源 | 每类工件只有一个权威系统，其余为副本或链接 |

# 附录 C · 参考资料（Copilot 官方能力于 2026-11-29 查证）

| 来源 | 链接 / 位置 | 用途 |
|---|---|---|
| Claude《The AI-native SDLC playbook》（英文） | https://claude.com/resources/articles/the-ai-native-sdlc-playbook | 六阶段、12 plays、治理与度量 |
| 《AI 原生 SDLC 实战手册》（中文翻译） | https://allanzhang.github.io/ai-native-sdlc-playbook-zh/ | 中文口径对照 |
| GitHub Spec Kit | https://github.com/github/spec-kit | Constitution/Specify/Plan/Tasks/Implement/Converge |
| Spec Kit tasks 模板 | https://github.com/github/spec-kit/blob/main/templates/tasks-template.md | `tasks.md` 机制来源 |
| OpenAI Evals repository | https://github.com/openai/evals | 仓库根目录包含 `evals/`；展示一种仓库级评测资产布局，不构成通用强制标准 |
| Promptfoo test cases | https://www.promptfoo.dev/docs/configuration/test-cases/ | 测试可内联或引用外部文件/目录；布局按项目组织 |
| LangSmith evaluation concepts | https://docs.langchain.com/langsmith/evaluation-concepts | 评测可围绕数据集与生命周期组织；不规定通用 Git 目录 |
| GitHub Copilot customization cheat sheet | https://docs.github.com/en/copilot/reference/customization-cheat-sheet | 能力路径与界面支持矩阵 |
| GitHub Copilot custom agents configuration | https://docs.github.com/en/copilot/reference/custom-agents-configuration | frontmatter 字段与 tools 别名 |
| GitHub Copilot agent skills | https://docs.github.com/en/copilot/concepts/customizations/agent-skills | Skill 位置、使用表面与加载机制 |
| GitHub Copilot prompt files | https://docs.github.com/en/copilot/concepts/prompting-and-context/prompt-files | Prompt 文件位置与支持的 IDE |
| GitHub Copilot custom instructions support | https://docs.github.com/en/copilot/reference/custom-instructions-support | 指令类型与 Copilot 表面支持差异 |
| GitHub Copilot feature matrix | https://docs.github.com/en/copilot/reference/copilot-feature-matrix | IDE 与版本的能力状态 |
| GitHub Copilot Hooks | https://docs.github.com/en/copilot/concepts/customizations/hooks | Hook 表面、事件和配置边界 |

> 支持情况会变化；上述查证日期只说明本次编写依据。项目初始化时应重新核对官方资料和实际产品版本。

# 附录 D · 团队规模适配：Solo / Pair / Standard Mode

## D.1 核心判断

大部分真实项目只有 1–2 人。流程要适配这种现实，**但不要把"职责分离"和"角色分离"混为一谈**：

- **角色分离**（谁当 PO、谁当 Tech Lead、谁当合并批准人）——1 人团队可以合并到同一个人。
- **生成与判断分离**（谁起草、谁判定是否接受）——不能合并成"AI 写完立刻点通过"。

本 Playbook 的"Agent 不得批准自己的产物"限制的是 **Agent**，不是人。因此由人批准 AI 起草的工件是合规的；但单人自审必须加补偿控制，否则评审会退化成走过场。

## D.2 三种模式

以下模式仅用于适配团队规模与角色补偿，不代表 SDLC 资产成熟度或分阶段建设；无论采用何种模式，项目初始化都应具备第 12 章的通用基线。

| 模式 | 团队规模 | 评审结构 | 适用 |
|---|---|---|---|
| **Solo Mode** | 1 人 | 角色全部合并为一人；用独立 Agent + 时间隔离 + 清单 + CI 硬门禁补偿 | Demo、PoC、内部工具、早期项目 |
| **Pair Mode** | 2 人 | 一人起草、一人批准；两人**轮换角色**，避免固定成"总是某人批" | 大多数小型项目 |
| **Standard Mode** | 3 人+ | 按第 2.2 节完整 RACI；高风险强制第二人 | 正式交付、受监管项目 |

## D.3 Solo Mode 的四道补偿控制

| # | 控制 | 做法 |
|---|---|---|
| 1 | **独立上下文** | 写和审用不同 Agent / 新会话：`plan-architect` 只读出计划，`verifier` / `reviewer` 在新上下文只报告不修复。人只看产物与 findings，不看生成对话 |
| 2 | **时间隔离** | 草稿生成后不立即批准；G2/G5 至少隔一个任务或半天，高风险隔夜再读 |
| 3 | **清单化 + 理由** | 每次批准按闸门清单打勾，并写 `Approval rationale: 为什么接受、拒绝了哪些疑点`，使未来接手者可追溯 |
| 4 | **机器兜底** | CI 工件链、plan↔diff 对账、敏感信息、测试必须全绿；人只判断意图与风险 |

**高风险升级规则**：认证/授权、Migration、金额或分数计算、数据导出、个人资料——即使 1 人团队，也要找第二个 Tech Lead 抽 15 分钟；确实找不到第二人时，用对抗式 Agent + 隔夜复审 + eval 覆盖，并在 Approval rationale 中写明"无第二人评审"及其补偿措施。

## D.4 Solo Mode 下的闸门

| 闸门 | 批准人（合并后） | 单人做法 |
|---|---|---|
| G1 intent | 人（PO） | 5 分钟：Problem / outcome / scope / 证据 / 不做什么，五项齐了才 Accept |
| G2 spec | 人（PO + Tech Lead） | 15 分钟：查 FR↔AC 覆盖、疑点裁决；高风险升级 |
| G3 plan | 人（工程师 + Tech Lead） | 只读 plan agent 出草稿 → 另一 Agent 对抗式审 → 人批准 Files that change |
| G4 verify | `verifier` 独立上下文 + CI | 人不重复跑，只看原始输出与 `READY_FOR_PR` |
| G5 merge | 项目指定的人 | 先看验证结果与 reviewer findings，再按平台规则合并 |
| G6 release | 发布经理（如有生产发布） | Demo 阶段可不适用 |
| G7 事故分诊 | 人（服务负责人） | 写清"立即修 / 排期 / 关闭"的理由 |
| G8 验收 | 人或客户 | 按 SC 逐条核对 |

> G1 / G3 / G5 仍然不可省略，只是批准人从"三个人"变成"同一个人的三个时刻"。这三个时刻的视角不同：G1 问"要不要做"，G3 问"怎么改"，G5 问"能不能进主干"。

## D.5 平台侧设置（通用核对项）

- 核实平台是否支持保护默认分支、必需 CI 状态、最少批准人数、按路径指派评审人、创建者自批与管理员绕过；不要假定不同平台名称相似就有相同语义。
- 1 人团队需避免审批规则造成流程死锁，同时保留人对 AI 产物作最终判断；如平台不允许同一人批准自己的变更，项目组需配置独立批准人或采用已批准的替代治理流程。
- 2 人及以上团队可按风险要求启用第二人评审和路径所有者；CODEOWNERS 仅作为平台支持时的实现选项。
- 平台未知时，只提供本节控制目标和设置核对表；项目选定平台后再按其官方文档编写具体操作说明。

## D.6 何时退出 Solo Mode

出现任一条件即升级为 Pair / Standard：

1. 团队新增第二位常驻开发者；
2. 项目进入对外交付或受监管范围；
3. 连续两次变更在生产/验收中发现本应在 G2/G3 拦住的问题；
4. 高风险变更占比明显上升。

> 本文件只取上述来源的**结构与做法**，忽略其业务内容与技术平台细节。项目级事实一律由项目组按第 12 章输入契约提供。
