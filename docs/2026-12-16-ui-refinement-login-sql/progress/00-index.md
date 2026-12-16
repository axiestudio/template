# Progress index — Corbi UI refinement, login env admin, auto-login, SQL

Folder: `docs/2026-12-16-ui-refinement-login-sql/` · Spec: [`../spec.md`](../spec.md) · Request: [`../request.md`](../request.md)

**Overall status:** in-progress
**Current milestone:** M1 intake + spec + docs
**Next action:** M2 backend `.env` admin + SQL hardening + auto-login; M3/M4 frontend dashboard and shell/login UI
**Blockers:** none

## Milestone board

Statuses: `not-started` · `in-progress` · `blocked` · `done-verified` · `accepted-risk`.
`done-verified` requires an evidence link — file, test output, or check result.

| ID | Milestone | Spec ref | Status | Evidence | Updated |
| --- | --- | --- | --- | --- | --- |
| M1 | Intake, spec, compare/contrast, decision records, progress board | §1–§7, REQ-1 | in-progress | [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) | 2026-12-16 |
| M2 | Backend `.env` admin update, SQL PRAGMAs/seed/tests, dev auto-login endpoint | REQ-2–5, §5.1 | done-verified | [`2026-12-16-m2-backend-verification.md`](2026-12-16-m2-backend-verification.md) | 2026-12-16 |
| M3 | Dashboard UI: 2:1 grid, TradingView web components + ticker tape, intervals, quotes, selector watchlist | REQ-8–11, §5.2 | not-started | — | 2026-12-16 |
| M4 | Shell, login fix, `/auto-login` route, settings/users polish | REQ-6/7/12/13, §5.2 | not-started | — | 2026-12-16 |
| M5 | Integration verification: fresh DB, new admin login, auto-login, browser flow, check/tests/build, console, screenshots | REQ-14, §6 | in-progress | [`2026-12-16-m5-live-ui-pass.md`](2026-12-16-m5-live-ui-pass.md) | 2026-12-16 |
| M6 | Closeout: README, progress evidence, board + spec status | REQ-15, §6 AC-10 | not-started | — | 2026-12-16 |

## Entries

- [`2026-12-16-jakobs-law-audit.md`](2026-12-16-jakobs-law-audit.md) — Jakob's audit of the live dashboard (outline passes; flat-direction inconsistency reported)
- [`2026-12-16-m5-live-ui-pass.md`](2026-12-16-m5-live-ui-pass.md) — live UI pass: login structure verified, screenshot tooling blocked
- [`2026-12-16-m2-backend-verification.md`](2026-12-16-m2-backend-verification.md) — M2 backend verified (tests, live auto-login, RBAC)
- [`2026-12-16-agent-coordination.md`](2026-12-16-agent-coordination.md) — multi-agent alignment, shared `agents/` subfolder
- [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) — intake, research, spec, compare/contrast, decisions

## Shared agent subfolder

- [`agents/00-coordination.md`](agents/00-coordination.md) — session roles, milestone claims, rules for parallel agents. Read it before touching files.

## How this folder is maintained

- Entries are append-only; corrections go in a new entry.
- Scope changes: decision-log row in `../spec.md` first, then work.
- Update this board in the same step as finishing a milestone.
