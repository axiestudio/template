# 2026-12-16 — intake, live baseline, spec, compare/contrast

| Field | Value |
| --- | --- |
| Milestone | M1 — intake/spec/docs |
| Spec refs | REQ-1 |
| Status after this entry | in-progress (M2–M3 next) |
| Index | [`00-index.md`](00-index.md) |

## Done

- Read `AGENTS.md`, `README.md`, `.agents/skills/{staff-engineer,jakobs-law,corbi-ui,ui-behavior}`
  plus the `jakobs-law` audit checklist and dashboard conventions, and
  `corbi-ui` typography + research-compare references.
- Read the live reports: `tools/reports/2026-12-16-dashboard-benchmark.md`
  (N=10, generated 2026-12-16T15:12:21Z) and
  `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10, generated
  2026-12-16T15:12:44Z) — both fresh from today's pipeline run.
- Read the brand kit (`docs/brand/brand-kit.md`) and prior initiative
  `docs/2026-12-16-ui-refinement-login-sql/` (M3/M4 still `not-started` on
  disk: dashboard still `9fr_1fr`, no `/auto-login` route, no interval
  control, no quote/change in the selector).
- Dated demo review: Grafana Play opened live 2026-12-16 (344 KB shell
  loaded, SPA; screenshots `grafana-dashboard.png` from the prior dated
  pass), TradingView reference `tradingview-reference-2026-12-16.png`,
  Metabase/Superset screenshots from the prior dated pass.
- Browser baseline on `http://localhost:5173/dashboard` (Obscura headless,
  viewport 1440x900, authenticated via `POST /api/dev/auto-login` with the
  env-gated dev endpoint — no password typed):
  - `section[Chart]` = 949x770, `section[Symbols]` = 239x99 → ratio 3.97:1,
    selector clipped; grid class still `lg:grid-cols-[9fr_1fr]`.
  - `tv-advanced-chart` height 484 inside a 719 px tab panel (≈190 px dead
    band); tabs both underlined in the screenshot.
  - `errors` empty; `console` only Vite debug; 4xx only the pre-login
    `/api/me` 401.
  - `tv-ticker-tape` probe: script 200, element defined, empty innerHTML
    after 9 s (decision 01).
- Created `request.md` (verbatim prompt), `spec.md` (REQ-1..12, AC-1..8,
  decision log), `compare-contrast.md` (UI, behavior, API, outlines),
  decision records 01–02, and this board + entry.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-dashboard-ui-improvement/**` | created — request, spec, compare/contrast, decisions, progress |

## Verification

```text
browser (Obscura headless, 1440x900, http://localhost:5173/dashboard):
  {"w":1440,"h":900,"chart":{"w":949,"h":770},"sel":{"w":239,"h":99},"doc":900,"tv":true}
  tvRect: 929x484 inside panel 947x719
  errors: (none)   console: [vite] connecting…  4xx: GET /api/me 401 (pre-login)
screenshots: tools/browser/artifacts/ui-before-dashboard.png, ui-before-dashboard-2.png
tv-ticker-tape probe: defined=true, html="" after 9000 ms, html 200 script
```

## Decisions and blockers

- Decisions: decision 01 (local ticker snapshot instead of
  `<tv-ticker-tape>`), decision 02 (no URL-synced symbol/interval state);
  carried-forward prior REQ-6..13 mapped to this spec's REQ-2..9.
- Blockers: none.

## Next

- M2: rewrite `_app.dashboard.tsx` + dashboard components (2:1 grid,
  chart header/intervals/tabs, ticker strip, watchlist rows, quick
  switcher); verify metrics in the browser.
