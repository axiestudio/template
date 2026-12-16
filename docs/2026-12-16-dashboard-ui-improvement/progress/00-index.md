# Progress index — Dashboard UI improvement

Folder: `docs/2026-12-16-dashboard-ui-improvement/` · Spec: [`../spec.md`](../spec.md) · Request: [`../request.md`](../request.md) · Compare/contrast: [`../compare-contrast.md`](../compare-contrast.md)

**Overall status:** done-verified (continuation pass complete)
**Current milestone:** complete
**Next action:** optional: sync watchlist/labels with live TradingView quotes (data-layer work)

## Milestone board

Statuses: `not-started` · `in-progress` · `blocked` · `done-verified` · `accepted-risk`. `done-verified` requires an evidence link.

| ID | Milestone | Spec ref | Status | Evidence | Updated |
| --- | --- | --- | --- | --- | --- |
| M1 | Intake, spec, compare/contrast, decision records, progress board | REQ-1 | done-verified | [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) | 2026-12-16 |
| M2 | Dashboard: 2:1 grid, chart panel (quote header, intervals, tabs), ticker strip, watchlist rows, quick switcher | REQ-2–5, REQ-10 | done-verified | [`2026-12-16-m2-dashboard.md`](2026-12-16-m2-dashboard.md) | 2026-12-16 |
| M3 | Shell, login, `/auto-login`, settings, users polish | REQ-6–9 | done-verified | [`2026-12-16-m3-shell-auth-pages.md`](2026-12-16-m3-shell-auth-pages.md) | 2026-12-16 |
| M4 | Verification: check, tests, build, browser flow + metrics + screenshots + outline | REQ-11, AC-1–AC-8 | done-verified | [`2026-12-16-m4-verification.md`](2026-12-16-m4-verification.md) | 2026-12-16 |
| M5 | Closeout: progress entries, board, README/docs touch-ups | REQ-12 | done-verified | [`2026-12-16-m4-verification.md`](2026-12-16-m4-verification.md) | 2026-12-16 |
| M6 | Dashboard coherence (peer state reconciled, Chrome verification, view-aware header, tape, selector height, local legend, flat glyph) | REQ-13–16 | done-verified | [`2026-12-16-m6-dashboard-coherence.md`](2026-12-16-m6-dashboard-coherence.md) | 2026-12-16 |
| M7 | Global symbol switcher in the shell (topbar trigger, Ctrl+K, store sync) | REQ-17, REQ-18 | done-verified | [`2026-12-16-m7-shell-navigation.md`](2026-12-16-m7-shell-navigation.md) | 2026-12-16 |
| M8 | Watchlist category chips, keyboard navigation, settings shortcuts card | REQ-19, REQ-20 | done-verified | [`2026-12-16-m8-watchlist-settings.md`](2026-12-16-m8-watchlist-settings.md) | 2026-12-16 |
| M9 | Continuation verification (Chrome 1440/1264/390), gate, closeout | REQ-21 | done-verified | [`2026-12-16-m9-verification-closeout.md`](2026-12-16-m9-verification-closeout.md) | 2026-12-16 |
| M10 | Mobile: full-viewport chart, Symbols panel -> bottom-sheet picker, touch targets | REQ-22–25, AC-12/13 | done-verified | [`2026-12-16-m10-mobile.md`](2026-12-16-m10-mobile.md) | 2026-12-16 |
| M11 | Mobile polish: 36 px touch floor, topbar room, users cards, safe-area hygiene | REQ-26–29, AC-14/15 | done-verified | [`2026-12-16-m11-mobile-polish.md`](2026-12-16-m11-mobile-polish.md) | 2026-12-16 |

## Entries

- [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) — intake, live baseline measurements, spec, compare/contrast, decisions
- [`2026-12-16-m2-dashboard.md`](2026-12-16-m2-dashboard.md) — dashboard 2:1 grid, chart panel, tape, watchlist, quick switcher
- [`2026-12-16-m3-shell-auth-pages.md`](2026-12-16-m3-shell-auth-pages.md) — shell, login, `/auto-login`, settings, users
- [`2026-12-16-m4-verification.md`](2026-12-16-m4-verification.md) — final gate, browser verification, AC table, closeout
- [`2026-12-16-m6-dashboard-coherence.md`](2026-12-16-m6-dashboard-coherence.md) — Chrome verification, view-aware header, tape, selector height, local legend
- [`2026-12-16-m7-shell-navigation.md`](2026-12-16-m7-shell-navigation.md) — global symbol switcher in the shell
- [`2026-12-16-m8-watchlist-settings.md`](2026-12-16-m8-watchlist-settings.md) — watchlist chips, keyboard navigation, settings shortcuts
- [`2026-12-16-m9-verification-closeout.md`](2026-12-16-m9-verification-closeout.md) — final Chrome verification matrix, mobile check, closeout
- [`2026-12-16-m10-mobile.md`](2026-12-16-m10-mobile.md) — mobile full-viewport chart + bottom-sheet symbol picker, dev servers stopped
- [`2026-12-16-m11-mobile-polish.md`](2026-12-16-m11-mobile-polish.md) — mobile touch floor, topbar room, users cards, safe-area hygiene

## How this folder is maintained

- Entries are append-only; corrections go in a new entry.
- Scope changes: decision-log row in `../spec.md` first, then work.
- Update this board in the same step as finishing a milestone.
