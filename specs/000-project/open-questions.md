# Open questions — TrainingSystem Demo

> 疑点唯一登记处。编号只增不改；裁决后保留记录，不删除。
> 来源：`docs/ARCHITECTURE.md`、`docs/TECH_STACK.md`、`docs/PROJECT_STRUCTURE.md` 中的"待定/开放问题"，以及工件链中未裁决的问题。

| ID | 问题 | 来源工件 | 阻塞范围 | 裁决人 | 状态 | 结论 | 日期 |
|---|---|---|---|---|---|---|---|
| OQ-001 | 服务器部署方式待定（托管方式、TLS 终止、反向代理、密钥持久化） | `docs/ARCHITECTURE.md` §6 | 发布/部署配置 | Tech Lead | Open | — | — |
| OQ-002 | Demo 功能范围与最小验收切片最终确认 | `docs/TrainingSystemDemo要求.md` | 完整 Demo 范围及后续切片 | PO | Open | 2026-11-27 提出者确认 001 范围以已批准 SPEC-001 为准；完整 Demo 范围及后续切片仍待确认，不以 001 静态工作台代替完整业务验收 | — |
| OQ-003 | 提出者决定不额外制作只读列表和写入示例，以登录验证数据库链路；现有架构技术切片如何调整或批准偏离？ | `specs/001-bootstrap/intent.md`；`docs/ARCHITECTURE.md` §2 | 001 架构基线审核 | PO / Tech Lead | Resolved | 提出者确认移除技术切片，不额外制作示例；架构文档已在提交 `6fb71835a3c58c0cfb89aeedc38a25ea482fc718` 同步 | 2026-11-26 |
| OQ-004 | 若 001 纳入统一响应，如何协调统一成功响应与现有校验错误 ProblemDetails？ | `specs/001-bootstrap/intent.md`；`docs/TECH_STACK.md` §1 | 001 API 契约、G2 | Tech Lead | Resolved | 提出者裁决成功采用统一结构、错误采用 ProblemDetails；保留既有校验错误约定，具体契约在规格阶段细化 | 2026-11-26 |
| OQ-005 | 操作日志和审计如何遵守不记录敏感信息和个人信息的策略？ | `specs/001-bootstrap/intent.md`；`docs/policy/POLICY.md` C4 | 001 日志和审计范围、G2 | PO / Tech Lead | Resolved | 提出者裁决仅记录安全元数据及明确允许的变更摘要，不记录原始请求、敏感值或个人信息；具体字段白名单和测试在规格阶段细化 | 2026-11-26 |
| OQ-006 | 本期仅考虑学员角色，与原架构至少两个角色 / Policy 的要求如何协调？ | `specs/001-bootstrap/intent.md`；`docs/ARCHITECTURE.md` §3.1 | 001 权限基线审核 | PO / Tech Lead | Resolved | 提出者确认本期仅学员、保留基于角色的授权能力；架构文档已在提交 `6fb71835a3c58c0cfb89aeedc38a25ea482fc718` 同步 | 2026-11-26 |
| OQ-007 | 暂缓系统参数管理时，如何处理日志开关在线配置及实时生效？ | `specs/001-bootstrap/intent.md`；来源会话 `d2598042-4d34-4d14-acc2-c724b566a244` | 001 日志范围、G2 | PO / Tech Lead | Resolved | 提出者决定本次不做在线开关及实时生效，保留基础文本日志和按天滚动 | 2026-11-26 |
| OQ-008 | 登录设计中的记住我时长与架构中的 Cookie 有效期如何协调？ | `refs/design/login.md` §4；`docs/ARCHITECTURE.md` §3.1 | 001 认证与 UI 验收、G2/G3 | PO / Tech Lead | Resolved | 提出者裁决默认不勾选，使用会话 Cookie 并接受浏览器会话恢复；勾选时使用 30 天固定有效期的持久 Cookie，不自动续期 | 2026-11-26 |
| OQ-009 | 登录设计的密码长度校验与提出者要求的本地测试账号密码不一致，如何调整并安全提供测试凭据？ | `refs/design/login.md` §4；`specs/001-bootstrap/intent.md`；`docs/policy/POLICY.md` C4 | 001 种子数据验收、G2/G3 | PO / Tech Lead | Resolved | 提出者裁决至少 6 位；为避免密码进入对话，由用户在本机私密输入，程序仅存储密码哈希 | 2026-11-26 |
| OQ-010 | Application 只依赖 Domain 的约束与 Application 使用 FluentValidation、MediatR 的后端规范如何协调？ | `docs/ARCHITECTURE.md` §2；`.github/instructions/backend.instructions.md` | 001 技术计划、依赖和后端规范 | PO / Tech Lead | Resolved | 提出者选择保持 Application 只依赖 Domain，FluentValidation 放在 API 层，Application / Domain 用普通代码守护业务不变量；本期不引入 MediatR。相关规范调整纳入 Plan 并由 Tech Lead 在 G3 审核 | 2026-11-27 |
| OQ-011 | 登录回跳参数在业务需求、设计和 Spec 中为 `redirect`，在架构示例及前端规范中为 `returnUrl`，如何统一？ | `specs/001-bootstrap/spec.md`；`docs/ARCHITECTURE.md` §4.3；`.github/instructions/frontend.instructions.md` | 001 前后端回跳契约 | PO / Tech Lead | Resolved | 提出者选择保留已批准的 `redirect`；架构示例和前端规范的同步纳入 Plan，保留站内目标校验 | 2026-11-27 |
| OQ-017 | SPEC-002 原引用的设计版本、批准状态与 DESIGN-005 v0.8 不一致，且缺少快速检索等影响验收的口径。如何对齐并记录 G2？ | `specs/002-course-center/spec.md` §7、§11；`refs/design/course-center.md` §0.2、§3.2；设计提交 `b6fa4facca75823b145e33a440ec695bc303f823`；规格审批提交 `110647552705173449ceb82bfc6f890ec6c01dac` | 002 设计与规格追溯、G2 及后续 G3 | PO / Tech Lead | Resolved | 设计 v0.8 已引用；PO / Tech Lead 批准修订，用户确认包括 AC-21、AC-22 及现有分类数量口径；清理过时的待审批文字 | 2026-12-02 |
| OQ-018 | 工件模板要求引用已批准策略版本，而当时 POLICY 1.1 标为草案且批准人未填写；002 计划应引用哪个已批准策略版本？ | `docs/templates/plan.md`；`docs/policy/POLICY.md`；`specs/002-course-center/spec.md` | 002 计划头部及审批基线 | Tech Lead | Resolved | POLICY 1.1 已由 Tech Lead 批准，见提交 `d5d980ca05ce824aae1c842eb2ac07ccdbedf856`；计划引用 1.1 | 2026-12-02 |
| OQ-019 | PLAN-002 原上游 SHA 早于规格审批文字清理，且正文仍称自身为草稿。如何对齐已提交的规格版本与计划状态，并确认 G3 审批记录？ | `specs/002-course-center/plan.md` 头部、正文及 §3、§6、§7；`specs/002-course-center/spec.md`；`docs/policy/POLICY.md` C1、C5 | 002 计划追溯、G3 及任务拆分 | Tech Lead | Resolved | Plan 上游已指向规格清理提交 `6e2af36d2de3a0b465cddeaaf85e57a805976425`，Tech Lead 已在提交 `d7eb51a4584763932662b1ee0932122daa6208ae` 确认修订并标为 Approved；正文中的“待 G3”是审批前的历史说明 | 2026-12-02 |

## 裁决纪律

- 命中"待确认"的不可逆操作（部署、授权、数据删除）不得进入已批准的 `plan.md` / `tasks.md`。
- 裁决必须写明结论与理由，并回写引用它的工件。
- OQ 只登记**项目级工程疑点**；业务功能待确认以需求文件为准，不在此另起一套编号。
