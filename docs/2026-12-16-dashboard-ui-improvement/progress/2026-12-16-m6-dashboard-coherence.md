# 2026-12-16 — M6 dashboard coherence (peer state reconciled, view-aware header, tape, selector height, local chart legend)

| Field | Value |
| --- | --- |
| Milestone | M6 — Dashboard coherence |
| Spec refs | REQ-13–16, §9 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Re-read the peer `Trading Dashboard UI` pass that landed after M5
  (`_app.dashboard.tsx` 17:51, `ticker-tape.tsx`, `app-shell.tsx`,
  `settings-security.tsx`, `login-form.tsx`) and verified it in **real
  Chrome headless** (`CHROME_PATH=C:/Program Files/Google/Chrome/Application/chrome.exe`,
  `--engine chrome --mode headless`): `<tv-advanced-chart>` renders candles
  + volume, `<tv-ticker-tape>` renders live cards. Decisions 04/05
  supersede 01/03 for the dashboard.
- `_app.dashboard.tsx`: kept the peer structure (p-2 page padding,
  `TickerTape`, `Advanced` default / `Lightweight` tabs, `rounded-sm`
  panels) and added:
  - selector wrapper `flex min-h-0 max-h-[340px] flex-col lg:max-h-none`
    with the Symbols section `flex-1` so it fills the grid row in both
    Chrome and Obscura (was 344x95 clipped in Obscura);
  - view-aware header quote: `Lightweight` shows local price + change
    badge (matches the local series + QuoteStrip); `Advanced` shows a
    `TradingView` tag instead of the local deterministic price (removed
    the 257.53 header vs 324.79 chart contradiction seen in Chrome);
  - curated 8-symbol tape list (stocks/crypto/forex/futures filtered to
    the instrument catalog);
  - chart-toolbar search button removed (global switcher lives in the
    topbar now — M7).
- `TickerTape` strip height `h-10` → `h-12` (48 px) so the widget's own
  pagination badge is no longer clipped.
- `TradingViewChart`: `hide-top-toolbar="true"` on `<tv-advanced-chart>`
  (typed in `tradingview-elements.d.ts`) so the widget's native
  `1m 30m 1h D` toolbar no longer duplicates Corbi's interval control;
  verified hidden in Chrome + chart still renders legend/candles/axes.
- `LightweightChart`: per-symbol price precision + `priceFormatter`
  localization, `fontSize: 11`, `minimumWidth: 64` price scale, hovered
  candle OHLC legend overlay (symbol + O/H/L/C + change) that resets to
  the last bar on leave.
- `ChangeIndicator`: flat (0.00%) state drops the Minus glyph so it no
  longer reads as "-0.00%" in the watchlist/tape/header (AAPL/EUR-USD).

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/src/routes/_app.dashboard.tsx` | store sync, view-aware header, curated tape, selector wrapper, toolbar cleanup |
| `app/frontend/src/components/ticker-tape.tsx` | 48 px strip height + overflow hidden |
| `app/frontend/src/components/tradingview-chart.tsx` | `hide-top-toolbar` |
| `app/frontend/src/types/tradingview-elements.d.ts` | typed `hide-top-toolbar` |
| `app/frontend/src/components/lightweight-chart.tsx` | OHLC legend overlay, price formatting, fontSize |
| `app/frontend/src/components/change-indicator.tsx` | flat state has no glyph |

## Verification

```text
Chrome headless (1440x900):
  chart 795x742 | symbols 397x742 (2.00:1, top 150 bottom 892 both)
  watchlist list scroll 747 > client 623; tape height 48; tv 791x660 in panel
  tv attrs: hide-top-toolbar, symbol NASDAQ:AAPL, interval 1D
  AAPL active row text "AAPLApple257.530.00%" (flat, no glyph)
  Lightweight tab: header "ChartAAPLNASDAQ · Apple257.53-0.01 0.00%",
    legend "AAPLO 257.54H 258.77L 255.85C 257.530.00%", canvas 696x592
  mobile 390x844: chart 374x506, symbols 374x320 below (top 688),
    main scroll 960 > 796, doc scrollWidth 390 (no horizontal overflow)
  errors none; console none; 5xx none; 4xx only pre-login /api/me 401
  screenshots: tools/browser/artifacts/ui-chrome-dashboard-1440.png,
    ui-chrome-lightweight-final.png, ui-chrome-mobile.png
  look_at_image: toolbar hidden, flat 0.00% neutral, layout clean
```

## Decisions and blockers

- Decisions: 04 (Advanced default restored, Chrome is the verification
  engine), 05 (dashboard tape = `<tv-ticker-tape>`), view-aware header
  quote (spec §9 decision log).
- Remaining note: the TradingView tape shows live prices while the
  Symbols panel shows deterministic local quotes — labelled `LOCAL` chip
  with tooltip + page caption "local quotes · TradingView chart".
- Blockers: none.

## Next

- M7: global symbol switcher in the shell.
