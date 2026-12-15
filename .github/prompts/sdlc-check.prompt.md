---
description: Read-only consistency check of SDLC artifacts, approvals, and plan-to-diff scope.
agent: ask
tools: ["read", "search"]
---

Check `${input:feature}` and the current workspace without modifying files.

Read the relevant templates, `docs/policy/POLICY.md`, the feature artifacts that exist, and the current diff. Report structure/status/reference mismatches, files outside the approved plan, and unresolved human decisions separately. A text check does not prove that requirements or tests are semantically sufficient. Do not approve artifacts or report unknown evidence as passing.
