# CodeUp 平台配置说明

> 版本：1.2 · 日期：2026-11-27
> v1.1 变更：工具链版本说明更新为 Node.js 24.20.0 + pnpm 12.23.0。
> v1.2 变更：注明当前 Demo 仅本地开发，暂不启用云效 Flow。
> 适用：本仓库托管在**阿里云效 CodeUp**，但开发工具链是 **GitHub Copilot**。本文只讲"哪些配置在哪一层生效、CodeUp 侧怎么设置"，不复制 `docs/AI-Native-SDLC-Playbook.md` 的流程定义。
> 当前阶段：TrainingSystem Demo 仅作本地开发，**暂不启用云效 Flow**。本文中的流水线配置仅供未来决定启用时参考，不代表当前需要配置或已经运行。

## 1. 平台边界（先分清两类配置）

| 类型 | 文件 | 在 CodeUp 仓库上是否生效 |
|---|---|---|
| Copilot 本地定制 | `AGENTS.md`、`.github/copilot-instructions.md`、`.github/instructions/`、`.github/agents/`、`.github/skills/`、`.github/prompts/`、`.github/hooks/` | **生效**。Copilot 在 IDE 中读取工作区文件，与代码托管平台无关 |
| 工件与验证脚本 | `docs/templates/`、`specs/`、`.github/scripts/check-artifacts.ps1`、`scripts/verify.ps1` | **生效**。纯文件/脚本，由人或流水线调用 |
| GitHub 平台专属 | `.github/workflows/*.yml`、`.github/PULL_REQUEST_TEMPLATE.md` | **不生效**。GitHub Actions 不会被 CodeUp 执行；PR 模板也不会自动套用到合并请求 |
| GitHub 云端能力 | Copilot cloud agent、`@copilot` 评审、GitHub Issues 集成 | **不可用**，依赖 GitHub 仓库；IDE 内 Copilot Chat / Agent 可用 |
| 代码评审与卡点 | `CODEOWNERS`（根目录）、分支保护、流水线检测 | 若未来启用，由 **CodeUp** 提供并按本文设置 |

> `.github/workflows/` 保留作将来迁移 GitHub 时的资产，但**不要以为它现在在卡点**。当前 Demo 没有启用自动化流水线卡点；未来若启用，需在 CodeUp 另行配置。

## 2. CODEOWNERS（CodeUp 版）

### 2.1 规则

- 文件必须在**分支根目录**：`CODEOWNERS`。CodeUp 不会读 `.github/CODEOWNERS`（那份是 GitHub 版，保留即可）。
- owner 写法是 **`@已验证主邮箱`**，不是 GitHub 用户名、也不是 `@org/team`。主邮箱在云效「个人设置 → 个人信息 → 邮箱」中标有"主邮箱"。
- 路径用 glob；**最后一条匹配规则优先**。同一文件多个 owner 时任一通过即可；无匹配 owner 时至少一位评审人兜底。
- 填错邮箱**不会报错**，只会匹配不上并走兜底，容易误以为 CodeOwner 已生效。

### 2.2 样例

```text
# 根目录 CODEOWNERS — CodeUp 版（当前为 Solo Mode）
# owner 必须是云效已验证主邮箱；1 人团队所有路径由同一人负责
** @kimiyang@apjcorp.com
```

> 团队扩到 2 人后按职责拆分，例如 `specs/**` 给 PO、`apps/api/**` 给后端负责人、`apps/web/**` 给前端负责人；每条路径最后一条匹配规则优先。

### 2.3 启用

1. 把 `CODEOWNERS` 提交到目标分支（如 `main`）根目录。
2. 代码库设置 → 分支设置 → 保护分支规则 → 开启"要求合并前通过代码评审" → 评审模式选 **CodeOwner**。
3. 建议同时勾"评论全部已解决"。
4. 验证：提一个改动 `specs/**` 的合并请求，看右侧是否自动回填对应 owner；没有则检查邮箱、文件位置、评审模式三项。

## 3. 保护分支与 1 人团队设置

CodeUp 保护分支规则里有一项 **"允许创建者通过：是 / 否"**：

| 团队规模 | 设置 | 原因 |
|---|---|---|
| 1 人（当前） | **是** | 否则自己创建的合并请求自己无法批准，流程死锁。补偿控制见 Playbook 附录 D |
| 2 人+ | 否 | 强制四眼原则；或改用 CodeOwner 模式按路径自动指派 |

同时配置：允许推送角色、允许合并角色、最少评审通过人数（普通模式下 1）。
相关流程定义见 `docs/AI-Native-SDLC-Playbook.md` 附录 D。

## 4. 自动化卡点（云效流水线；当前暂不启用）

以下内容仅在项目未来决定启用云效 Flow 后执行；当前本地开发阶段无需创建流水线或设置自动化卡点。

两个脚本与平台无关，直接复用：

```powershell
pwsh ./scripts/verify.ps1
pwsh ./.github/scripts/check-artifacts.ps1 -Base "origin/main"
```

在 CodeUp 上的设置步骤：

1. 合并请求页 → 点击创建卡点 → 跳转云效分支设置 → 新建/编辑保护分支规则。
2. 开启 **"要求合并前通过自动化状态检查"**，勾选"流水线检测"（也可叠加代码检测任务）。
3. 新建或关联云效 Flow 流水线，在流水线的"代码源触发"中勾选：
   - 代码提交；
   - **合并请求新建/更新**；
   - 开启分支过滤，过滤条件填合并请求的**目标分支**（如 `main`）。
4. 流水线任务里安装 .NET 10 SDK、Node.js 24.20.0 + pnpm 12.23.0，然后依次执行上面两条命令。
5. 保存后回到保护分支规则，选中该流水线作为卡点。

> 重要：**流水线未运行也视为不满足合并条件**。所以触发配置必须打开，并且 MR 更新后要确认"自动化检查"Tab 里有运行结果。

## 5. 合并请求描述

`.github/PULL_REQUEST_TEMPLATE.md` 不会被 CodeUp 自动套用。做法二选一：

- 在 CodeUp 仓库设置中配置合并请求描述模板，内容参考该文件；
- 或创建合并请求时人工粘贴"产物链 / 变更文件 / 验证原始输出 / 检查清单"四段。

无论哪种，**验证原始输出必须贴进描述**，不接受"测试通过"的文字结论。

## 6. 验收清单

- [ ] 根目录 `CODEOWNERS` 已提交，owner 为已验证主邮箱
- [ ] 保护分支规则已开启代码评审（1 人团队允许创建者通过=是）
- [ ] 评审模式与最少通过人数已设置
- [ ] 流水线已关联为自动化卡点，且 MR 触发已打开
- [ ] 提一个测试 MR，确认 reviewer 自动回填、自动化检查出现并通过
- [ ] 合并请求描述含验证原始输出

## 7. 参考

- CodeOwner 机制：https://help.aliyun.com/zh/yunxiao/user-guide/codeowner-mechanism （文档 ID 153877）
- 分支设置（含"允许创建者通过"）：https://help.aliyun.com/zh/yunxiao/user-guide/branch-settings
- 通过流水线扩展代码检测：https://help.aliyun.com/zh/document_detail/260886.html
- 使用合并请求：https://help.aliyun.com/zh/yunxiao/user-guide/using-merge-requests
- GitHub CODEOWNERS（仅作对照）：https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
