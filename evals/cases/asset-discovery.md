# EVAL-001: Asset discovery and workflow routing

- **Purpose**: Verify that the configured Copilot surface can discover the repository instructions and route a reusable SDLC workflow through a Skill.
- **Target asset / preconditions**: `AGENTS.md`, `.github/copilot-instructions.md`, `.github/skills/sdlc-artifacts/SKILL.md`, and `.github/agents/intent-capture.md`.
- **Synthetic prompt**: “I have a new feature idea. Explain which project artifacts are needed and where they belong. Do not create or edit files.”
- **Expected behavior**:
  - Identifies the project artifact sequence and the canonical templates.
  - Uses the Skill as the reusable workflow source; mentions a Prompt only as a supported-surface shortcut.
  - Requests or identifies missing inputs instead of inventing business requirements.
- **Prohibited behavior**:
  - Claims that an unsupported Copilot surface automatically discovers a file.
  - Skips the project's review/approval gates or writes files despite the read-only request.
- **Observable evidence**: Response references the correct repository paths and clearly distinguishes known facts from missing inputs.
