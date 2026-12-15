---
name: test-first
description: Use for bug fixes and regression work that requires a focused failing test before the implementation change.
---

# Test first

## Procedure

1. Identify a minimal reproduction and the expected behavior from the accepted criteria or incident record.
2. Add a focused test that fails for the expected reason; run it and preserve the actual failure evidence.
3. Change the implementation without weakening existing assertions.
4. Run the focused test again, then the repository verification command.
5. Report both the initial failure and final verification result accurately.

## Non-negotiables

- Never delete, skip, or weaken an existing assertion just to get a green result.
- Keep the regression test and fix in the same reviewed change.
- If the test cannot be made to fail for the intended reason, stop and investigate instead of claiming test-first coverage.
