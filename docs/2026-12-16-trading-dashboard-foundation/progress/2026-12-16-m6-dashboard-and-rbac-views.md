# 2026-12-16 — M6 dashboard, charts, selector, settings + users RBAC

| Field | Value |
| --- | --- |
| Milestone | M6 — Dashboard + admin: 90/10 grid, TradingView web component, lightweight-charts, selector, settings/users RBAC views |
| Spec refs | §6 REQ-8, §9.4, §10; AC-7/8/11 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Dashboard (`/_app/dashboard`): H1 "Market Dashboard", H2 "Chart" panel with
  Tabs (Advanced / Lightweight), H2 "Symbols" selector rail; desktop grid
  `lg:grid-cols-[9fr_1fr]` (measured 1061px / 127px at 1440 viewport), stacked
  on narrow screens.
- TradingView `<tv-advanced-chart>` web component loaded from
  `https://widgets.tradingview-widget.com/w/en/tv-advanced-chart.js` via
  `index.html`; brand `--tv-widget-*` CSS tokens; symbol/interval/theme live
  attributes; loading placeholder; widget renders live AAPL chart + OHLC +
  volume canvas.
- lightweight-charts 5.4 custom candlestick + volume view (`chart.addSeries`,
  brand palette read from CSS tokens, deterministic per-symbol OHLC series,
  `chart.remove()` cleanup).
- Symbol selector: debounced search, category groups (Stocks/Crypto/Forex/Futures),
  active state, Stealth `EmptyState` for no results; updates both charts.
- Settings (`/_app/settings`): H1 Settings, H2 Profile + H3 Permissions
  (server permissions list), H2 Session (id, expiry, sign out).
- Users (`/_app/users`): H1 Users, H2 Directory, RBAC-gated (nav hidden and
  Access denied H1 for viewer); shadcn Table + RoleBadge + Select (label
  renderer) + AlertDialog confirmation; role mutation via API + toast +
  query invalidation.

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/src/routes/{_app.dashboard,_app.settings,_app.users}.tsx` | created |
| `app/frontend/src/components/{tradingview-chart,lightweight-chart,symbol-selector}.tsx` | created |
| `app/frontend/src/lib/{chart-theme,market-data}.ts` | created |
| `app/frontend/src/types/tradingview-elements.d.ts` | created |
| `app/frontend/src/routes/_app.users.tsx` | Select label renderer + Base UI dialog flow |

## Verification

```text
bun run build (app/frontend): vite build + tsc --noEmit -> exit 0

Browser (headless Chrome 159, 1440x900):
  /dashboard snapshot:
    headings: H1 "Market Dashboard", H2 "Chart", H2 "Symbols",
      H3 STOCKS/CRYPTO/FOREX/FUTURES
    TradingView widget: customElements.get('tv-advanced-chart') = true;
      rendered toolbar, "Apple Inc", 1D, 15 min delayed, OHLC,
      Canvas "Chart for BATS_DLY:AAPL, 1 day"
  layout eval:
    chartRect width 1060.98, symbolsRect width 127.02 (9fr/1fr + 12px gap)
    bodyBg rgb(19, 23, 34) = #131722; h1 list = ["Market Dashboard"]
  selector: clicked NVDA -> chart label "NASDAQ · NVIDIA";
    Lightweight tab -> tab "Lightweight", lightweight canvas present (7 canvases)
  screenshots: tools/browser/artifacts/corbi-dashboard.png,
    tools/browser/artifacts/corbi-lightweight.png
  /settings snapshot: H1 Settings, H2 Profile, H3 Permissions, H2 Session;
    permissions dashboard view / chart view,configure / settings view,manage /
    user list,update shown.
  /users snapshot (admin): H1 Users, H2 Directory, table with Corbi Admin + demo
    viewer; changed Viewer Demo role -> confirm dialog -> toast
    "Viewer Demo is now analyst." and badge updated; restored viewer via API 200.
  viewer login: sidebar hides Users; /users -> H1 "Access denied".
  Screenshots were captured with headless Chrome; session cleaned up.
```

## Decisions and blockers

- Decisions: chart tabs default to TradingView Advanced; lightweight chart
  palette read at runtime from brand CSS vars (missing token throws loudly).
- Blockers: none.

## Next

- M7 — shadcn + Stealth lint cleanup and verification.
