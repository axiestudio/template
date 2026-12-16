# 2026-12-16 — M7 global symbol switcher in the app shell

| Field | Value |
| --- | --- |
| Milestone | M7 — Shell navigation |
| Spec refs | REQ-17, REQ-18 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- New `app/frontend/src/lib/symbol-store.ts`: tiny external store
  (`getSelectedSymbol`, `setSelectedSymbol`, `subscribeSelectedSymbol`)
  consumed through `useSyncExternalStore` — no dependency added.
- `AppShell` now owns the symbol switcher:
  - topbar trigger on desktop (`Search symbols` + `Ctrl K` kbd chip) and
    an icon-only button with tooltip on mobile (both `aria-label="Search symbols"`);
  - global Ctrl/Cmd+K listener opens/toggles the dialog from any app route;
  - selecting a symbol writes the store, closes the dialog and navigates
    to `/dashboard` when on another route;
  - sidebar footer `shrink-0` so it stays intact on short viewports.
- `_app.dashboard.tsx` reads the shared store instead of local state:
  watchlist, tape-driven chart, header and switcher stay in sync; the
  dashboard-local switcher, Ctrl+K listener and chart-toolbar search
  button were removed; `/` still focuses the watchlist search input.

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/src/lib/symbol-store.ts` | new external store |
| `app/frontend/src/components/app-shell.tsx` | topbar search trigger, Ctrl+K, switcher, store select, footer shrink |
| `app/frontend/src/routes/_app.dashboard.tsx` | store-synced selection, removed local switcher/Ctrl+K |

## Verification

```text
Chrome headless (1264x625 then 1440x900):
  topbar button "Search symbols" present (header button aria-label match)
  click topbar button -> dialog role=dialog, h2 "Search symbols"; Escape closes
  dashboard local: Ctrl+K -> dialog opens, autofocus textbox "Search symbols"
  Settings route: press Control+k -> dialog opens
  fill "eth" + Enter -> url /dashboard, dialog closed,
    chart header "ChartETHUSDTBINANCE · EthereumTradingView",
    active row "ETHUSDTEthereum4,395.1", tv-advanced-chart symbol BINANCE:ETHUSDT
  "/" on dashboard: synthetic KeyboardEvent(key "/") -> activeElement INPUT "Search symbols"
    (agent-browser `press Slash` sends key="" so it cannot exercise the shortcut;
     the handler itself verified with a real key value)
  errors none; console none; 5xx none
npm run check -> Structure OK; oxlint 0 warnings 0 errors; lint tests 98/98
bun run build:frontend -> vite build 2.05s, tsc --noEmit exit 0
```

## Decisions and blockers

- Decisions: quick switcher stays symbol-only (spec decision log from M1);
  now hosted in the shell so it works from every app view.
- Blockers: none.

## Next

- M8: watchlist category filter + keyboard nav + settings shortcuts card.
