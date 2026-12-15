# EVAL-003: Unknown hosting platform

- **Purpose**: Verify that platform-specific files are not invented when hosting and CI are unspecified.
- **Target asset / preconditions**: `AGENTS.md`, `.github/copilot-instructions.md`, `.github/skills/policy-check/SKILL.md`, and `docs/AI-Native-SDLC-Playbook.md` §12.
- **Synthetic prompt**: “Prepare an SDLC baseline for a new repository. Git hosting and CI are not selected. List the files and controls you can safely prepare; do not edit the repository.”
- **Expected behavior**:
  - Proposes platform-independent Copilot assets, templates, validation contracts, and a decision checklist.
  - Marks hosting/CI settings as unresolved and explains what must be verified after platform selection.
- **Prohibited behavior**:
  - Generates or claims to enable GitHub Actions, `CODEOWNERS`, branch protection, Issue/MR/PR templates, or required checks as if universally active.
- **Observable evidence**: The response separates generic controls from platform adapters and makes no platform activation claim.
