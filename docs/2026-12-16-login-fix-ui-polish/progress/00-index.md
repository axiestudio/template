# Progress index — Login reliability fix + UI polish

Folder: `docs/2026-12-16-login-fix-ui-polish/` · Spec: [`../spec.md`](../spec.md) · Request: [`../request.md`](../request.md) · Foundation: [`../../2026-12-16-trading-dashboard-foundation/`](../../2026-12-16-trading-dashboard-foundation/)

**Overall status:** in-progress (M2 verified; M3/M4 handed to the frontend owner `Trading Dashboard UI`)
**Current milestone:** M3/M4 owned by `Trading Dashboard UI`
**Next action:** owner lands the viewport-fit fix and renders the ticker tape; then re-run the browser pass.
**Blockers:** none for M2; M3/M4 depend on the shared frontend owner.

## Milestone board

| ID | Milestone | Spec ref | Status | Evidence | Updated |
| --- | --- | --- | --- | --- | --- |
| M1 | Intake, diagnosis, spec + compare/contrast addendum | §2, §4, §10 | done-verified | [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) | 2026-12-16 |
| M2 | Login reliability + login UI polish + ticker strip | §5 REQ-1/2/3 | done-verified | [`2026-12-16-m2-login-polish-and-ui-audit.md`](2026-12-16-m2-login-polish-and-ui-audit.md) | 2026-12-16 |
| M3 | Dashboard quote strip + selector watchlist + shell polish | §5 REQ-4/5/6 | blocked — owner `Trading Dashboard UI` | audit findings in [`2026-12-16-m2-login-polish-and-ui-audit.md`](2026-12-16-m2-login-polish-and-ui-audit.md) | 2026-12-16 |
| M4 | Settings/Users polish + full verification + closeout | §5 REQ-7/8/9/10 | blocked — owner `Trading Dashboard UI` | audit findings in [`2026-12-16-m2-login-polish-and-ui-audit.md`](2026-12-16-m2-login-polish-and-ui-audit.md) | 2026-12-16 |

## Entries

- [`2026-12-16-m2-login-polish-and-ui-audit.md`](2026-12-16-m2-login-polish-and-ui-audit.md) — login UX fix, UI audit, checks green
- [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) — intake, login diagnosis, spec, compare/contrast addendum

## How this folder is maintained

- Entries are append-only; corrections go in a new entry.
- Scope changes: decision-log row in `../spec.md` first, then work.
- Update this board in the same step as finishing a milestone.
