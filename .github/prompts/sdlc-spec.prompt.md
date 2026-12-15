---
agent: spec-writer
description: Draft a testable spec from an accepted intent and expose unresolved decisions.
tools: ["read", "search", "edit"]
---

Draft `specs/${input:feature}/spec.md` from its accepted `intent.md`.

Read `docs/policy/POLICY.md`, `.github/skills/sdlc-artifacts/SKILL.md`, `.github/skills/spec-quality/SKILL.md`, `docs/templates/spec.md`, and `specs/000-project/open-questions.md`.

If the intent is not accepted or a blocking decision is unresolved, report the blocker. Keep requirements traceable to evidence, define observable acceptance criteria, and leave the approval fields for humans. Do not implement or create a plan/tasks. Record a Prompt/Skill commit only when reliably identifiable; otherwise use `N/A — not stably identifiable`.
