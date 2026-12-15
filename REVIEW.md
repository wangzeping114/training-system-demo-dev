# Review instructions

This is the repository's platform-independent review policy. It guides human and AI review; it does not approve or merge changes and does not replace the selected hosting platform's controls.

## Passes

1. **Intent and acceptance**: compare the change with the accepted intent/spec and identify missing or contradictory acceptance criteria.
2. **Correctness and architecture**: inspect changed behavior, edge cases, authorization, data handling, layering, and compatibility with project architecture.
3. **Verification and traceability**: compare changed files with the approved plan, tests with acceptance criteria, and reported results with actual command output.
4. **Policy and safety**: check `docs/policy/POLICY.md`, protected paths, credentials, personal information, and generated files.
5. **Maintainability**: report only concrete regressions introduced by this change; avoid speculative redesign. Check that new/modified hand-written code has the Chinese comments required by `docs/CODE_COMMENTS.md`; missing or outdated comments are reportable findings. A missing public API/DTO comment that leaves the contract unclear is Important; other comment gaps are Nit.

## Severity

- **Important**: likely correctness, security, data-integrity, or policy violation that should block human approval until resolved.
- **Nit**: a small, non-blocking clarity or maintainability issue. Report no more than five Nits per review.

Each finding must identify the file and line, explain the impact, and give a specific remedy. Separate verified facts from uncertainty.

## Do not report

- Existing issues unrelated to the change.
- Generated files or checks already conclusively enforced by a configured gate.
- Style preferences without a meaningful impact.
- Claims that a test or scanner proves more than its observable output supports.

## Approval

The reviewer Agent is read-only and must not approve or merge. A designated human makes approval decisions using the project's configured review process. Describe the platform state accurately; a repository file or successful local command does not prove a hosting-platform rule is enabled.
