---
ID: "<TASK-xxx>"
Feature: "<001-<slug>>"
Status: "Draft"
Author: "<engineer>"
Source Record: "<approved plan.md link>"
Upstream Commit: "<approved plan commit SHA>"
Policy Version: "<current approved POLICY.md version>"
Evidence Basis: "权威需求 | 当前实现 | 观察 | 已知差异 | 待确认"
Generation Prompt SHA: "<prompt/skill commit SHA；若无法稳定识别写 N/A — not stably identifiable>"
---

# Tasks: <变更名>

**Input**: `specs/001-<slug>/spec.md` / `plan.md`
**Prerequisites**: plan.md 必须为 `Approved`
**Organization**: 按用户故事分组，每个故事可独立实现、独立测试、独立交付。

## Format: `[ID] [P?] [Story] 描述（Files / Covers / Acceptance / Verify）`
- **[P]** = 不同文件且无依赖，可并行；同文件任务串行
- **[Story]** = 归属用户故事（US1、US2…）
- 每条必须写具体文件路径

---

## Phase 1: Setup
- [ ] T001 <动宾短语>（Files: <path>；Covers: —；Acceptance: <可观察结果>；Verify: <命令>）
- [ ] T002 [P] <...>

**Checkpoint**: 基础结构就绪。

---

## Phase 2: Foundational (Blocking)
> 本阶段未完成前，不得开始任何用户故事。

- [ ] T003 <...>
- [ ] T004 [P] <...>

**Checkpoint**: 基础就绪，用户故事可并行启动。

---

## Phase 3: User Story 1 - <标题> (Priority: P1)
**Goal**: <本故事交付的价值>
**Independent test**: <单独验证方式>

### Tests for US1
> 测试先写、先确认失败，再实现；测试与实现同一 MR/PR。

- [ ] T010 [P] [US1] 编写 <测试>（Files: <apps/api/tests/...>；Covers: AC-01；Acceptance: 红灯且原因正确；Verify: `dotnet test`）

### Implementation for US1
- [ ] T011 [US1] <实现>（Files: <path>；Covers: AC-01；Acceptance: <...>；Verify: <命令>）
- [ ] T012 [P] [US1] <实现>（Files: <path>；Covers: AC-02；Acceptance: <...>；Verify: <命令>）

**Checkpoint**: US1 可独立运行、独立测试。

---

## Phase 4: User Story 2 - <标题> (Priority: P2)
<同 Phase 3 结构；编号顺延。>

**Checkpoint**: US1 与 US2 均可独立工作。

---

## Phase N: Polish & Cross-Cutting
- [ ] T0xx [P] 文档更新（Files: <path>；Verify: <...>）
- [ ] T0xx 性能 / 安全加固
- [ ] T0xx 运行 `pwsh ./scripts/verify.ps1` 并归档原始输出

---

## Dependencies & Execution Order
- Setup：无依赖；Foundational 依赖 Setup 且阻塞所有故事
- 用户故事依赖 Foundational；彼此可并行或按 P1→P2→P3 顺序
- 故事内顺序：测试（先失败）→ 领域/数据结构 → 应用用例 → 接口/页面 → 集成
- `[P]` 仅用于不同文件、无依赖的任务

## Implementation Strategy
- **MVP first**: Setup → Foundational → US1 → STOP & VALIDATE → 演示
- **增量交付**: 每完成一个故事即独立验证与演示
- **并行团队**: 共同完成基础阶段后按故事分派

## Notes
完成定义 = 勾选 + 测试名 + 验证输出片段；禁止 vague 任务与跨故事强耦合。
