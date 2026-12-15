---
agent: implementer
description: Implement exactly one approved task and report its actual verification results.
tools: ["read", "search", "edit", "execute"]
---

Implement task `${input:task}` in `specs/${input:feature}/tasks.md`.

Read the approved plan, target task, covered spec criteria, `AGENTS.md`, `docs/CODE_COMMENTS.md`, relevant path instructions, `.github/skills/test-first/SKILL.md`, and `.github/skills/verification/SKILL.md`.

Work only on the task's listed files. For a bug fix, first add and run a test that fails for the expected reason. Do not weaken existing assertions or add dependencies outside the approved plan. Run the required verification command, report raw output, and stop without committing or starting another task.
