# Decision 06 — Mobile: full-viewport chart, Symbols panel becomes a bottom-sheet picker

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Status | accepted |
| Initiative | `docs/2026-12-16-dashboard-ui-improvement/` |

## Familiar convention

- **TradingView mobile** (dated demo 2026-12-16): chart-first screen; the
  symbol list is not permanently stacked under the chart — it opens from a
  symbol/search action; intervals sit directly under the chart header.
- **Grafana / Superset mobile** (dated demo 2026-12-16 + behavior report
  `Choice Overload` — progressive disclosure 8/10, visible filters 10/10):
  filter panels collapse behind one button and open as an overlay/sheet.
- **Fitts's Law** (https://lawsofux.com/fittss-law/): touch controls need
  comfortable hit areas (rows 44 px, inputs 40 px, buttons 32–40 px).

## Why Corbi differs from the desktop layout

The desktop 2:1 grid (charts | selector) stacked the Symbols panel below the
chart on a 390x844 viewport: it took 320 px, forced the page to scroll, and
left the chart at 506 px (~60% of the viewport). At 390 px the panel is an
intrusive second screen rather than a side rail.

## What Corbi does on mobile (`< lg`)

- App shell uses `h-dvh`; the dashboard is `h-full min-h-0 flex-col`.
- Page title compacts to `text-heading`, the caption and the TradingView
  ticker tape are hidden below `sm`.
- The grid collapses to the single chart panel, which is `flex-1 min-h-0`:
  the chart panel spans the viewport below the topbar (748 px of 844 px at
  390x844) and the chart fills it (TradingView widget 620 px tall); the page
  does not scroll.
- The Symbols panel is `hidden lg:flex` (kept mounted on desktop only); in
  its place the chart header shows a 36 px symbol button (`ticker + chevron`,
  `aria-label="Select symbol, current <ticker>"`).
- The button opens a bottom sheet (`components/ui/sheet.tsx`, shadcn-style
  Base UI dialog primitives) at `78dvh` / max 660 px with a drag handle,
  dimmed backdrop, 40 px close button, and the full `SymbolSelector`
  (embedded variant: search 40 px, 32 px category chips, 44 px rows).
- Selecting a row closes the sheet and updates the chart; Escape and the
  close button dismiss it; `/` opens the sheet on mobile (focuses the
  search on desktop).
- Desktop (`lg`+) is unchanged: 2:1 grid, Symbols panel visible, mobile
  button hidden, tape visible.

## What users must relearn

Nothing outside this breakpoint: the same watchlist (search, chips, rows,
prices, changes) is one tap away from the chart header, and desktop is
untouched.

## How the transition is softened

The sheet reuses the existing `SymbolSelector` component (`embedded` prop)
and the same selection store, so behaviour is identical; reverting is a
class change on the grid + removing `MobileSymbolSheet`.

## Evidence

- Chrome headless 390x844 (2026-12-16): chart panel 374x748 at y=88..836,
  main scroll 796 = client 796, tape wrapper `display: none`, symbol button
  AAPL 72x32 visible, TV widget 620 px tall; sheet 390x658 anchored bottom,
  close 40x40, chips 32 px, input 40 px, rows 44 px; backdrop
  `rgba(0,0,0,0.6)`; Crypto chip → 3 rows; ETHUSDT → sheet closes, button
  ETHUSDT, `tv-advanced-chart` symbol `BINANCE:ETHUSDT`.
- Chrome headless 1440x900 (2026-12-16): chart 795x742 | symbols 397x742
  (2.00:1), mobile button `display: none`, tape 48 px, chips 24 px, main
  scroll 852 = client 852.
- Screenshots: `tools/browser/artifacts/ui-mobile-chart-full.png`,
  `ui-mobile-sheet.png`, `ui-chrome-dashboard-1440.png`.
