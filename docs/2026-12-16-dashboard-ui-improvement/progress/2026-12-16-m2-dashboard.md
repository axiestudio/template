# 2026-12-16 — M2 dashboard: 2:1 grid, chart header/controls, ticker strip, watchlist, quick switcher

| Field | Value |
| --- | --- |
| Milestone | M2 — Dashboard UI |
| Spec refs | REQ-2–5, REQ-10, AC-1–AC-4 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- `_app.dashboard.tsx` rewritten: page H1 + instrument caption, market
  snapshot tape, literal 2:1 grid `lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`
  with both panels stretching to the main area height; skeleton mirrors the
  new layout.
- Chart panel: header row with H2 "Chart", ticker, label · exchange, quote
  price + signed change badge (`ChangeIndicator`); second row with interval
  segmented control (5m, 15m, 1H, 4H, 1D, 1W), Search-symbols button with
  Ctrl K hint, and view tabs **Local** (default) / **TradingView**
  (decision 03). Local view shows `QuoteStrip` OHLC + OHLC data + local
  canvases; TradingView view renders `<tv-advanced-chart>` with
  `symbol`/`interval` mapped to widget resolutions (5, 15, 60, 240, D, W).
- `TradingViewChart` takes `interval`, fills the panel via absolute inset
  inside a relative scope (measured 450/452 px — previously 349/452 with
  a 190 px dead band); `LightweightChart` takes `interval`, rebuilds the
  series per interval anchored to the same daily close, mounts via
  absolute inset (canvas 602x378 in a 660x406 mount at 1280x720).
- `market-data.ts`: interval catalogue (`INTERVALS`), deterministic
  interval-aware `buildMarketSeries(symbol, interval, palette)` anchored to
  the daily series' last close, `buildQuote` unchanged in meaning.
- `MarketTickerStrip` now takes `variant: "grid" | "tape"`; dashboard tape
  shows 5 instruments (ticker, price, signed change) in one row; login
  keeps the 2x2 grid.
- `SymbolSelector`: H2 + count badge, search with debounce (120 ms) +
  clear button, category H3 groups, 40 px watchlist rows with ticker,
  label, price and signed change % (tabular, arrow + sign, flat state for
  zero change), active row primary tint + left accent + `aria-pressed`,
  internal scroll with `scrollbar-gutter: stable`, empty state with Clear
  search.
- `SymbolSwitcher`: Ctrl/Cmd+K dialog (also the Search button in the chart
  toolbar), debounced filter, prices/changes per row, Enter picks the
  first match, Escape closes. `/` focuses the watchlist search.
- `ChangeIndicator` shared component: up/down/flat tone from
  `changeDirection()` in `format.ts`, so zero-change values no longer show
  a misleading up/down color or arrow.

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/src/routes/_app.dashboard.tsx` | rewritten dashboard workspace |
| `app/frontend/src/components/tradingview-chart.tsx` | interval prop + full-height mount |
| `app/frontend/src/components/lightweight-chart.tsx` | interval prop + absolute mount |
| `app/frontend/src/components/quote-strip.tsx` | shared ChangeIndicator, Prev stat |
| `app/frontend/src/components/market-ticker-strip.tsx` | `variant` grid/tape |
| `app/frontend/src/components/symbol-selector.tsx` | watchlist rows, quotes, clear search |
| `app/frontend/src/components/symbol-switcher.tsx` | new quick switcher dialog |
| `app/frontend/src/components/change-indicator.tsx` | new shared change badge/value |
| `app/frontend/src/lib/market-data.ts` | intervals + interval-aware series |
| `app/frontend/src/lib/format.ts` | `changeDirection` |

## Verification

```text
browser (Obscura headless, 1280x720, /auto-login -> /dashboard):
  chart panel 680x556, symbols panel 340x556 -> 2.00:1, same top/bottom (148..704)
  watchlist list scrollHeight 747 > clientHeight 469 (internal scroll)
  canvas 602x378 inside 660x406 mount (chart renders candles + volume, ui-after-dashboard.png)
  tape cells: 5
  outline: H1 Market Dashboard -> H2 Chart, H2 Symbols -> H3 Stocks/Crypto/Forex/Futures
  interval 1H click: aria-pressed ["1H"], chart label "NASDAQ:AAPL 1H price chart"
  NVDA row click: header NVDA, badge "+0.86 +0.50%", active row NVDA, chart label "NASDAQ:NVDA 1H price chart"
  TradingView tab: tv-advanced-chart present, symbol NASDAQ:NVDA, interval "60"
  watchlist search "zzz": "No symbols match" + 1 Clear search button -> clear restores 15 rows + focus
  Ctrl+K dialog: H2 Search symbols, textbox; "zzz" -> No symbols match; "btc" + Enter -> BTCUSDT selected, dialog closed
  look_at_image reviews: ui-after-dashboard.png (candles + volume visible), ticks/alignment checked
npm run check -> structure OK; oxlint 0 warnings 0 errors; lint tests 98/98
build:frontend -> vite built in 3.31s, tsc --noEmit clean
```

## Decisions and blockers

- Decisions: 03 (chart tabs Local default / TradingView, tab rename).
- Notes: the TradingView widget embed returns HTTP 200 but its iframe shows
  its own error page in the headless session; the local chart is the
  verified default. The ticker tape is the local snapshot strip
  (decision 01). Headless canvas axis glyphs look coarse in screenshots
  (Obscura text rasterization) — not a code path difference.
- Blockers: none.

## Next

- M3: shell, login, `/auto-login`, settings, users polish.
