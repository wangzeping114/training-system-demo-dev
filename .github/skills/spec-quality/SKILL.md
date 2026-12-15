---
name: spec-quality
description: Use when writing or reviewing a spec to make stories, functional requirements, and acceptance criteria testable and traceable.
---

# Spec quality

## Rules

1. Read the accepted intent, authoritative business requirements, relevant current behavior, policy, and open questions.
2. Keep user scenarios independently understandable and testable; prioritize them when priority is meaningful.
3. Give requirements and acceptance criteria stable IDs. Each functional requirement must map to at least one testable criterion and a verification method.
4. Separate authoritative requirements, current implementation, observations, known differences, and unresolved questions.
5. Specify measurable non-functional criteria only when supported by evidence or an explicit decision.
6. Put each business rule in one authoritative place; cross-reference it elsewhere.
7. Leave approval to the human approver and retain `Draft` until approved.

## Check before handoff

- No unresolved question is presented as an approved requirement.
- Acceptance criteria describe observable outcomes, including relevant failure and boundary cases.
- Traceability connects requirements, acceptance criteria, test category/layer, and scenarios.
- Policy conflicts are registered in `specs/000-project/open-questions.md`.
