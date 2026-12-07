## What and why

## Checklist

- [ ] `verify` passes (lint, typecheck, tests)
- [ ] Tests added/updated for every logic change
- [ ] Layer rules respected (cli → use-cases → domain; adapters behind ports)
- [ ] Steps stay idempotent; schemas in @ef/core updated if a file format changed
- [ ] Errors name the file or phrase that failed
- [ ] ARCHITECTURE.md / DESIGN.md / ADR updated if structure or decisions changed
- [ ] No secrets; inputs validated
