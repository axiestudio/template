# 2026-12-16 — M4/M5 verification and closeout

| Field | Value |
| --- | --- |
| Milestone | M4 verification + M5 closeout |
| Spec refs | REQ-11, REQ-12, AC-1–AC-8 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Final gate run from the repo root: structure check, oxlint (0 warnings /
  0 errors), lint-plugin tests 98/98, domain tests 9/9, backend tests 10/10,
  Vite build + `tsc --noEmit` exit 0.
- Clean browser pass (new session, 1280x720 Obscura headless):
  - `/login` screenshot + outline + placeholder.
  - `POST /api/dev/auto-login` → 200 → `/dashboard`; metrics, outline,
    screenshot.
  - Settings and Users reached via the sidebar links (client-side nav) and
    by reload; outlines extracted; Users filter tested; no errors, no
    console output, no 5xx, only the expected pre-login `/api/me` 401.
- `look_at_image` reviews of `ui-after-dashboard.png` (candles + volume
  visible, 2:1 panels, tape, watchlist rows) and `ui-after-login.png`,
  `ui-after-users.png`; the remaining flagged items (headless canvas axis
  glyph rasterization, "Stefan" read from avatar+name glyph cluster —
  DOM measures avatar x=1099 w=21, name x=1128 w=108, no overlap) were
  checked against DOM metrics and are not layout bugs.
- README updated (status + dashboard description).
- Browser session closed.

## Changed

| Path | Change |
| --- | --- |
| `README.md` | status line + dashboard/tab description |
| `docs/2026-12-16-dashboard-ui-improvement/**` | progress entries, decision 03, board, spec decision log, compare/contrast notes |

## Verification

```text
npm run check         -> Structure OK; oxlint 0 warnings 0 errors; lint tests 98
bun run test:domain   -> 9 pass, 0 fail
bun run test:backend  -> 10 pass, 0 fail
bun run build:frontend-> vite build 2.58s; tsc --noEmit exit 0
browser (1280x720):
  dashboard  chart 680x556 | symbols 340x556  (2.00:1, equal height/top/bottom)
  dashboard  list scroll 747 > client 469    (internal scroll)
  dashboard  canvas 602x378 in 660x406 mount (candles + volume)
  dashboard  tape 5 cells
  outline    H1 Market Dashboard -> H2 Chart, H2 Symbols -> H3 Stocks/Crypto/Forex/Futures
  outline    H1 Settings -> H2 Profile -> H3 Permissions -> H2 Session
  outline    H1 Users -> H2 Directory
  outline    H1 Sign in to Corbi
  errors []  console []  network 5xx []  4xx [pre-login GET /api/me 401]
screenshots: tools/browser/artifacts/ui-after-{dashboard,login,settings,users,empty-search}.png
```

## Acceptance criteria

| AC | Result | Evidence |
| --- | --- | --- |
| AC-1 | pass | 680/340 = 2.00:1 at 1280x720; both panels 556 px tall ending at y=704 (main bottom); list scrolls internally (747 > 469) |
| AC-2 | pass | header ticker/quote/badge; intervals switch (1H → chart label + tv interval 60); Local/TradingView tabs; canvas fills 602x378 of 660x406 |
| AC-3 | pass | rows show ticker, label, price, signed change; active row distinct; search/clear/no-results verified; quick switcher verified |
| AC-4 | pass | tape renders 5 cells on dashboard; 2x2 grid on login |
| AC-5 | pass | topbar "Workspace › Settings"; sidebar active state; role badge + user menu unchanged |
| AC-6 | pass | `/auto-login` → `/dashboard`; login placeholder `name@company.com` |
| AC-7 | pass | check 98/98, domain 9/9, backend 10/10, build exit 0 |
| AC-8 | pass | outlines recorded; errors/console/5xx clean |

## Decisions and blockers

- Decisions: 01 (local tape), 02 (no URL sync), 03 (Local default /
  TradingView tab labels).
- Remaining risks: the TradingView web component embed renders its own
  error page inside the headless Obscura session (HTTP 200 requests, no
  candles); it is kept as the `TradingView` tab and the local chart is the
  default. The visual tape depends on deterministic local quotes, labelled
  "local market data"/"Local series" in the UI.
- Manual-audit gaps: Doherty <400ms measured only as synchronous local
  render (no network request on symbol/interval change); no onboarding
  checklist (no multi-step setup flow exists).

## Next

- Optional follow-up: verify `<tv-advanced-chart>` and `<tv-ticker-tape>`
  rendering in a headed Chrome session once Chrome is installed for
  `tools/browser`, then decide whether to switch the default chart tab or
  replace the local tape.
