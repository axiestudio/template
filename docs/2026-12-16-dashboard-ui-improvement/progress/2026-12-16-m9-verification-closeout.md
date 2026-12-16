# 2026-12-16 — M9 final verification and continuation closeout

| Field | Value |
| --- | --- |
| Milestone | M9 — Verification + closeout (continuation pass) |
| Spec refs | REQ-21, §9, AC-1–AC-8 + AC-9 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Reconciled the peer `Trading Dashboard UI` M3/M4 pass that landed after
  the first pass; re-verified the app in **real Chrome headless** (the
  engine the user runs) and recorded why decisions 01/03 were superseded
  (04/05).
- Ran the full gate and the browser verification matrix in Chrome at
  1440x900, 1264x625 and 390x844.
- Closed the Chrome/Obscura browser sessions.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-dashboard-ui-improvement/**` | request message 2, spec §9, decisions 04–05, progress M6–M9, board, compare/contrast addendum |

## Verification

```text
npm run check          -> Structure OK; oxlint 0 warnings 0 errors; lint tests 98/98
bun run test:domain    -> 9 pass, 0 fail (25 expect)
bun run test:backend   -> 10 pass, 0 fail (41 expect)
bun run build:frontend -> vite build 2.22s; tsc --noEmit exit 0

Chrome headless 1440x900 (/auto-login -> /dashboard):
  chart panel 795x742 | symbols panel 397x742 -> 2.00:1, equal top/bottom (150..892)
  watchlist internal scroll 747 > 623; tape 48 px; tv-advanced-chart 791x660
  tv attributes: hide-top-toolbar, symbol, interval (1D -> 60 when 1H)
  outline: H1 Market Dashboard -> H2 Chart, H2 Symbols -> H3 Stocks/Crypto/Forex/Futures
  Advanced tab: candles + volume rendered; header shows "TradingView" tag (no local price)
  Lightweight tab: header local price + badge, QuoteStrip, legend
    "AAPLO 257.54H 258.77L 255.85C 257.530.00%", canvas 696x592
  category chips: All 15/Stocks 6/Crypto 3/Forex 3/Futures 3; Crypto -> 3 rows
  search zzz -> H3 "No symbols match" + Clear filters -> restores 15 rows + focus
  row keyboard: ArrowDown/ArrowUp/Home/End move focus across visible rows
  topbar "Search symbols" + Ctrl+K dialog -> "eth" + Enter -> /dashboard ETHUSDT
  Settings outline: H1 Settings -> H2 Profile -> H3 Permissions -> H2 Session -> H2 Shortcuts
  Users outline: H1 Users -> H2 Directory (filter tested in first pass)
Chrome headless 390x844 (mobile):
  chart 374x506; symbols 374x320 below (top 688); main scroll 960 > 796;
  doc scrollWidth 390 (no horizontal overflow); mobile nav labels Dashboard/Settings/Users
Errors: none. Console: none (Vite debug only). 5xx: none.
4xx: only the pre-login GET /api/me 401 recorded before auto-login.
Screenshots: tools/browser/artifacts/ui-chrome-dashboard-1440.png,
  ui-chrome-lightweight-final.png, ui-chrome-mobile.png, ui-chrome-settings.png,
  ui-chrome-dashboard-3.png (1264x625), ui-chrome-lightweight.png
look_at_image reviews: 1440 dashboard (single interval row, neutral 0.00%,
  clean alignment), Lightweight view (quote strip/legend consistent), mobile 390.
```

## Acceptance criteria (continuation)

| AC | Result | Evidence |
| --- | --- | --- |
| AC-1 (2:1 grid) | pass | 795/397 = 2.00:1 at 1440x900; both panels 742 px tall ending at y=892 |
| AC-2 (chart panel) | pass | view-aware header, intervals sync widget (`1H` → tv interval `60`), toolbar dedupe, local legend overlay |
| AC-3 (watchlist) | pass | chips/filters/keyboard/scroll-into-view/active row/local tag verified |
| AC-4 (tape) | pass | `<tv-ticker-tape>` renders live cards in Chrome (48 px strip) |
| AC-5 (shell) | pass | topbar search trigger, Ctrl+K dialog from Settings, breadcrumb label, sidebar active state |
| AC-6 (auth) | pass | `/auto-login` → `/dashboard`; login placeholder `name@company.com` |
| AC-7 (gate) | pass | check 98/98, domain 9/9, backend 10/10, build exit 0 |
| AC-8 (outline/a11y) | pass | outlines listed above; flat change no longer glyph-signed; focus rings preserved |
| AC-9 (continuation) | pass | mobile 390x844 no overflow; keyboard row nav; global switcher from any route; settings shortcuts |

## Decisions and blockers

- Decisions: 04, 05 (supersede 01/03), view-aware header quote, flat
  indicator glyph removal.
- Remaining limits (documented, not bugs): TradingView tape shows live
  prices while the watchlist is deterministic local data (labelled
  `LOCAL` + caption + tooltip); the tape is a third-party marquee whose
  cards scroll past its edges; `<tv-advanced-chart>` internals are
  cross-origin and cannot be inspected for automated assertions beyond
  rendered screenshot review.
- Manual-audit gaps: Doherty <400 ms verified only as coarse local
  rendering; no onboarding checklist (no multi-step setup flow exists).

## Next

- Optional: verify in headed Chrome at the user's real window size and
  consider syncing the watchlist with TradingView live quotes (data-layer
  work, out of scope for this UI pass).
