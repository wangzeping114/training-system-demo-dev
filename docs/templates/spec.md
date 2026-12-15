---
ID: "<SPEC-xxx>"
Feature: "<001-<slug>>"
Status: "Draft"
Author: "<name>"
Source Record: "<intent.md link>"
Upstream Commit: "<approved intent commit SHA>"
Policy Version: "<current approved POLICY.md version>"
Evidence Basis: "权威需求 | 当前实现 | 观察 | 已知差异 | 待确认"
Generation Prompt SHA: "<prompt/skill commit SHA；若无法稳定识别写 N/A — not stably identifiable>"
Spec Type: "business | technical"
---

# Spec: <功能名>

## 0. Evidence basis
<来源清单与证据口径；待确认项列出登记号。业务依据引用 docs/TrainingSystemDemo要求.md。>

## 1. Context and goals
<引用 intent ID；说明本规格解决哪个问题。>

## 2. User scenarios（P1/P2/P3）
### US1 - <标题> (Priority: P1)
<用户旅程，业务语言。>
**Why this priority**: <价值与优先级理由>
**Independent test**: <单独实现本故事时如何验证>
**Acceptance scenarios**:
1. **Given** <初始状态>, **When** <动作>, **Then** <结果>
2. **Given** <初始状态>, **When** <动作>, **Then** <结果>

### US2 - <标题> (Priority: P2)
<同上；每个故事必须可独立实现、独立测试、独立交付。>

## 3. Edge cases
- <边界条件 / 错误场景 / 并发场景 / 401 与 403 分支>

## 4. Functional requirements
- **FR-001**: System MUST <能力> 〔证据口径；来源 ID〕
- **FR-002**: System MUST <能力> 〔NEEDS CLARIFICATION: <缺口>〕

## 5. Business rules and invariants
<状态机、计算口径、权限、数据保留；同一规则只在此定义一次。技术约束引用 docs/policy/POLICY.md C3。>

## 6. API and data design
<端点、请求/响应、错误语义；实体与字段类型按 ARCHITECTURE.md §5。不在此重复技术选型。>

## 7. UI design
<页面/状态（loading / empty / error / success）；视觉与交互细节统一在 refs/design/，此处只写引用路径 + 版本或 commit SHA，不复制设计内容。设计变更若影响验收标准，须回改本节并重走 G2。>

## 8. Non-functional requirements
<性能、可访问性、审计、主题与国际化；给出可测指标。>

## 9. Acceptance criteria
- **AC-01**: Given <条件>, When <动作>, Then <结果> 〔覆盖 FR-001 / US1〕
- **AC-02**: <...>

## 10. Verification strategy
| AC | 测试层 | 命令 / 方式 |
|---|---|---|
| AC-01 | unit / integration | <方式类别；解决方案级命令> |

## 11. Flagged concerns
<政策冲突、疑点、待确认项；登记到 specs/000-project/open-questions.md。>

## 12. Traceability
| FR | AC | 测试类别 / 测试层 | 用户故事 |
|---|---|---|---|
| FR-001 | AC-01 | <测试类别 / 层> | US1 |

## 13. Approval
- 结论：<Approved | Changes requested>
- 批准人：<PO / Tech Lead> · 日期：<YYYY-MM-DD>
