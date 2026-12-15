---
name: verification
description: Use before reporting work complete to run the repository's actual verification command and preserve evidence.
---

# Verification

## Completion

- Run `pwsh ./scripts/verify.ps1` from the repository root.
- Treat only exit code 0 and the exact `VERIFY OK` marker as a successful run; `[SKIP]` entries still mean those checks were not executed.
- Report the raw command output, not a paraphrase or reconstructed result.
- Compare changed files with the approved plan and note any deviation.
- Use an independent context for final verification when available; the verifier reports only and does not repair or approve.

## Boundaries

A successful command proves only the checks it actually ran. It does not prove that a hosting-platform rule is enabled, that every semantic criterion is satisfied, or that a secret scan found every possible secret.
