# Security — explainer-factory

## Reporting a vulnerability

This is a private, single-owner repository. Report issues privately to the repository owner via GitHub; do not open a public issue.

## Baseline

| Area               | How it is handled                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------- |
| Secrets            | Only in git-ignored `.env*`; documented in `.env.example`; hooks block keys in code         |
| Client exposure    | None — no client bundle; everything runs locally or in CI                                   |
| Input validation   | zod for every episode file (`readJsonFile`) and every env var (`loadVoiceEnv`)              |
| External processes | `spawn` with argument arrays (no shell), timeout, stderr surfaced on failure                |
| File paths         | TTS keys are hex-only, validated in Node and Python, so they cannot escape the clips folder |
| AuthN / AuthZ      | Not applicable yet; publishing adapters (Phase 4) will keep tokens in env only              |
| Dependencies       | `pnpm audit` in CI; Dependabot weekly for npm, pip and GitHub Actions                       |
| Logging            | Summaries only; no secrets or tokens in output                                              |

## Review cadence

- Every PR: `pnpm verify` + `/forge-review`.
- Before each release: `/security-audit`.
- If a secret leaks: rotate it immediately, then remove it from history.
