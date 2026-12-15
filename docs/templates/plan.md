---
ID: "<PLAN-xxx>"
Feature: "<001-<slug>>"
Status: "Draft | Approved | Implemented"
Author: "<engineer>"
Source Record: "<approved spec.md link>"
Upstream Commit: "<approved spec commit SHA>"
Policy Version: "<current approved POLICY.md version>"
Generation Prompt SHA: "<prompt/skill commit SHA；若无法稳定识别写 N/A — not stably identifiable>"
---

# Plan: <变更名>（来自 spec <ID>）

## 1. Files that change
| 文件 | 变更理由 |
|---|---|
| <apps/api/src/...> | <对应 FR/AC 与原因> |
| <apps/web/src/...> | <对应 FR/AC 与原因> |
> CI 用本表对账实际 diff；不在表内的改动必须进入 Deviation log。`wwwroot/app/**` 为构建产物，不列入手工改动。

## 2. Technical context
- 运行时 / 框架版本：按 `docs/TECH_STACK.md`（不在本文件复制版本号）
- 存储、测试方式、目标平台、性能目标、约束：<由项目填写；未知写 NEEDS CLARIFICATION>

## 3. Order of work
1. <步骤；标注共享文件与依赖>
2. <步骤>

## 4. Risks
- <认证/授权、Migration、金额或分数、敏感信息、新增依赖、回滚方式>

## 5. Proof
| AC | 验证方式 | 测试名 / 命令 |
|---|---|---|
| AC-01 | <...> | <...> |

## 6. Policy check
| 条款 | PASS / N/A / CONFLICT | 理由 |
|---|---|---|
| C1 | <...> | <...> |
| C2 | <...> | <...> |
| C3 | <...> | <...> |
| C4 | <...> | <...> |
| C5 | <...> | <...> |
| C6 | <...> | <...> |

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
