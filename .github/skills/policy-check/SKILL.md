---
name: policy-check
description: Use when drafting a plan or reviewing a change to check every applicable project policy clause and surface conflicts.
---

# Policy check

## Procedure

1. Read the current `docs/policy/POLICY.md` and identify its version.
2. Check each relevant clause and report `PASS`, `N/A`, or `CONFLICT` with evidence.
3. Stop on unresolved policy conflict and register it in `specs/000-project/open-questions.md`.
4. Distinguish instructions from deterministic checks and from controls configured in the hosting/CI platform.
5. Do not claim a Hook, workflow, CODEOWNERS file, or branch rule is active without verifying the target product and its configuration.

AI guidance does not enforce policy. Mandatory machine-checkable controls must be implemented in the repository verification scripts and, where selected and configured, the CI or hosting platform.
