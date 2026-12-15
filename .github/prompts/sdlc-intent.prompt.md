---
agent: intent-capture
description: Capture a request as a draft intent without making product or technical decisions.
tools: ["read", "search", "edit"]
---

Create `specs/${input:feature}/intent.md` from `${input:source}`.

Read `AGENTS.md`, `.github/copilot-instructions.md`, `.github/skills/sdlc-artifacts/SKILL.md`, `docs/templates/intent.md`, and `specs/000-project/open-questions.md` first.

Use the requester's language, identify missing evidence and unresolved questions, and create only a `Draft` intent. Do not fill approval fields or create a spec, plan, tasks, or code. Record a Prompt/Skill commit only when reliably identifiable; otherwise use `N/A — not stably identifiable`.
