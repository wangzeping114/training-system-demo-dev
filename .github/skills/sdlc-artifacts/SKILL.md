---
name: sdlc-artifacts
description: Use when creating or checking SDLC artifacts, their locations, required fields, status transitions, and evidence links.
---

# SDLC artifacts

## Workflow

For business changes, follow `intent → spec → plan → tasks → diff + tests → MR/PR → lessons`. Do not skip approvals or treat an AI response as approval. SDLC framework initialization/maintenance follows the narrow exception in `docs/policy/POLICY.md` C1 and must not invent business artifacts.

## Canonical locations

| Artifact | Template / source | Location |
|---|---|---|
| Intent | `docs/templates/intent.md` | `specs/001-<slug>/intent.md` |
| Spec | `docs/templates/spec.md` | `specs/001-<slug>/spec.md` |
| Plan | `docs/templates/plan.md` | `specs/001-<slug>/plan.md` |
| Tasks | `docs/templates/tasks.md` | `specs/001-<slug>/tasks.md` |
| Open questions | `specs/000-project/open-questions.md` | Project-wide |
| Configuration evals | `evals/` | Repository-wide Copilot/SDLC behavior only |
| Incident lessons | `specs/lessons/` | Auditable incident follow-up |

Templates in `docs/templates/` are the single source of format. Do not copy their full content into prompts or skills.

## Required discipline

- Keep IDs, source records, policy version, status, and upstream references consistent.
- Leave approval fields for humans; keep drafts marked `Draft`.
- Record `Generation Prompt SHA` only when the Prompt/Skill commit can be identified reliably. Otherwise use `N/A — not stably identifiable`.
- Keep feature acceptance in the feature spec and its tests; do not move it into repository-wide `evals/`.
- Record plan deviations with reason and approval; do not silently expand file scope.
