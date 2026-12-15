---
name: evidence-trace
description: Use when establishing facts, citing sources, writing requirements, or separating verified information from assumptions.
---

# Evidence trace

## Evidence classes

| Class | Meaning | Boundary |
|---|---|---|
| Authoritative requirement | Approved business or policy source | May support a requirement |
| Current implementation | Behavior verified in current code or contract | Cite exact evidence |
| Observation | Behavior seen in a demo or example | Does not establish broader guarantees |
| Known difference | Located inconsistency between sources | Record without turning it into policy |
| Unresolved | Missing decision or evidence | Keep in open questions; do not implement from it |

## Rules

- Cite the source record for every consequential requirement or decision.
- Label inference as inference; do not merge it with verified fact.
- Link project artifacts to their authoritative source and avoid duplicate sources of truth.
- Do not claim a Prompt/Skill version SHA unless it can be identified reliably; otherwise use `N/A — not stably identifiable`.
