---
name: pii-and-secrets
description: Use when a change may handle credentials, personal information, logs, telemetry, test data, or data exports.
---

# Personal information and secrets

## Non-negotiables

- Do not place passwords, tokens, keys, connection strings, or personal information in source, committed configuration, logs, errors, tests, or prompts.
- Use synthetic data for examples and tests. Do not request real credentials or personal data in chat.
- Follow `docs/policy/POLICY.md` for authorization, audit, and retention decisions; do not invent a retention rule.
- Treat scanner findings as signals to investigate. A clean scan does not prove that no secret or personal information is present.

## Review

Trace relevant data through input, storage, processing, logging, display, and export. Check minimization, access control, redaction, and audit evidence where required by approved policy. Stop and raise an open question when the applicable policy is unclear.
