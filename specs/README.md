# specs — AI Native SDLC 工作工件区

> 本目录只放**工作工件**：会被 Agent 读写、驱动下一阶段动作的文件。稳态文档放 `docs/`，稳定后的设计结论蒸馏到 `docs/adr/`。

## 目录约定

```text
specs/
├── 000-project/                 # 项目级索引域（不对应具体功能）
│   └── open-questions.md        # 疑点唯一登记处
├── 001-<slug>/                 # 一个功能 = 一个编号域
│   ├── intent.md
│   ├── spec.md
│   ├── plan.md
│   ├── tasks.md
│   ├── changes/CR-xxx/          # 单次变更（一个 PR）
│   └── evidence/                # 验证原始输出、截图、日志
└── lessons/                     # 事故复盘
```

- 编号 `001`、`002`… 三位数字只增不改，与 `000-project` 索引域对齐；`<slug>` 用小写连字符。
- 域级 `spec.md` 是业务/功能规则的唯一真源；`changes/` 与页面文件只引用，不重复定义。
- `evals/` 位于仓库根目录，专门保存跨功能的 SDLC/Copilot 配置回归用例；功能级验收由各自 `spec.md`、测试与证据负责。
- UI 设计文档统一在 `refs/design/`，不放进本目录；`spec.md` §7 只引用路径 + 版本/commit SHA。
- 模板唯一真源在 `docs/templates/`，**不在本目录放模板副本**。

## 工件链

`intent.md → spec.md → plan.md → tasks.md → diff+tests → MR/PR → 复盘 → 新 intent.md`

| 闸门 | 批准人 |
|---|---|
| G1 intent Accepted | PO |
| G2 spec Approved | PO（高风险加 Tech Lead） |
| G3 plan Approved | 工程师 / Tech Lead |
| G5 PR 合并 | CODEOWNER |

## 状态与头部

头部必填字段：`ID / Feature / Status / Author / Source Record / Policy Version`；从 spec 起另加 `Upstream Commit / Evidence Basis / Generation Prompt SHA / Spec Type`。Prompt/Skill SHA 仅在可稳定识别时填写；否则写 `N/A — not stably identifiable`。

状态机：intent `Draft → Accepted / Rejected`；spec `Draft → Approved`；plan `Draft → Approved → Implemented`；tasks `Draft → In Progress → Done`。

填不满的章节写 `N/A — <原因>`，不要删章节。

## 完成定义

1. 四件套状态一致；2. 测试与实现同一合并请求；3. `pwsh ./scripts/verify.ps1` 输出 `VERIFY OK` 且原始输出贴进 MR/PR；4. 未修改生成物与既有断言；5. 偏离写入 `plan.md` 的 Deviation log。
