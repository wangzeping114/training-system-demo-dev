---
name: task-planning
description: Use to decompose an approved plan into small, verifiable tasks linked to files and acceptance criteria.
---

# Task planning

## Preconditions

The feature's `plan.md` must be `Approved`; relevant spec decisions must be resolved. If either is missing, report the blocker.

## Rules

- Follow `docs/templates/tasks.md`; assign stable IDs and list files, covered criteria, observable acceptance, and verification.
- Organize work by real dependencies. Use `[P]` only for independent tasks that do not edit the same file.
- Tests precede implementation where applicable. For bug fixes, follow `.github/skills/test-first/SKILL.md`.
- Do not add files outside the approved plan. Record a necessary deviation before implementation.
- Keep each task small enough to verify; do not hide unrelated work in a broad task.
- Leave approval fields to humans and keep the task list in `Draft` until reviewed.
