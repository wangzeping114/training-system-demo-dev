---
agent: reviewer
description: Perform a read-only, severity-ranked review of the current merge-request diff.
tools: ["read", "search"]
---

Review the current diff for `${input:feature}`.

Read `REVIEW.md`, `docs/policy/POLICY.md`, the applicable spec and approved plan, relevant path instructions, and actual test/CI output.

Report only actionable issues introduced by the change, with file and line, impact, and remedy. Distinguish verified facts from uncertainty. Do not edit files, approve, or merge.
