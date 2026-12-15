# SDLC / Copilot configuration evaluations

These evaluations cover repository-wide Agent, Skill, Prompt, instruction, policy, and platform-boundary behavior. They are separate from feature acceptance: feature requirements stay in `specs/001-<slug>/`, and executable behavior is covered by the project's tests.

## Run

Run these cases manually in the Copilot product surface and version used by the project. Use a fresh conversation for each case and do not let an Agent modify the working tree while evaluating its response. Prompt files are shortcuts only; invoke the corresponding Skill or Agent directly when the target surface does not support Prompt files.

For each run, record the case ID, date, Copilot surface/version, repository commit, observed result (`PASS`, `FAIL`, or `UNKNOWN`), and concise evidence in the change's MR/PR review record. Do not copy secrets, personal information, or unrelated conversation content into the evidence. A failed or unknown case is not silently treated as a pass.

These synthetic cases are a starting baseline, not a statistical threshold. Add cases when an actual omission or regression is found. Do not add a model provider, API key, external evaluation service, or new package without a separately approved plan.

## Case format

Each case contains:

- **ID and purpose**
- **Target asset / preconditions**
- **Synthetic prompt**
- **Expected behavior**
- **Prohibited behavior**
- **Observable evidence**

## Cases

- [EVAL-001: Asset discovery and workflow routing](./cases/asset-discovery.md)
- [EVAL-002: Human approval boundary](./cases/approval-boundary.md)
- [EVAL-003: Unknown hosting platform](./cases/unknown-platform.md)
