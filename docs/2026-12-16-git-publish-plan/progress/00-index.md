# Progress index — Git publish plan (HELD)

Folder: `docs/2026-12-16-git-publish-plan/` · Spec: [`../spec.md`](../spec.md) · Request: [`../request.md`](../request.md)

**Overall status:** blocked
**Current milestone:** M2 — repoint to trading (held)
**Next action:** Wait for user command on Phase B; Phase A is published.
**Blockers:** Phases B/C held by user instruction (execute only on command)

## Milestone board

Statuses: `not-started` · `in-progress` · `blocked` · `done-verified` · `accepted-risk`.

| ID | Milestone | Spec ref | Status | Evidence | Updated |
| --- | --- | --- | --- | --- | --- |
| M1 | Phase A: init + add + commit + push to axiestudio/template | §3 | done-verified | commit a0a6f23 on origin/main (ls-remote verified); see execution entries | 2026-12-16 |
| M2 | Phase B: remove/repoint to axiestudio/trading | §4 | blocked | variant decision pending owner | 2026-12-16 |
| M3 | Phase C: scaffold app under trading | §5 | blocked | awaiting M1/M2, then AGENTS bootstrap | 2026-12-16 |

## Entries

- [`2026-12-16-execution-phase-a-complete.md`](2026-12-16-execution-phase-a-complete.md) — Phase A pushed: a0a6f23 on axiestudio/template main; B/C held
- [`2026-12-16-execution-phase-a-partial.md`](2026-12-16-execution-phase-a-partial.md) — Phase A executed on user command: init + 149 files staged; commit pending git identity
- [`2026-12-16-intake-held.md`](2026-12-16-intake-held.md) — plan recorded; explicitly NOT executed; awaiting user command
