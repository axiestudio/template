# Decision 01 — Ticker strip uses the local deterministic snapshot instead of `<tv-ticker-tape>`

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Status | accepted |
| Initiative | `docs/2026-12-16-dashboard-ui-improvement/` |

## Familiar convention

TradingView's ticker tape / watchlist strip above a chart workspace shows a
horizontal row of symbols with last price and signed change, and the prior
initiative (`docs/2026-12-16-ui-refinement-login-sql/spec.md` REQ-10)
proposed the `<tv-ticker-tape>` web component for it.

## Why Corbi differs

Verified 2026-12-16 in the project browser (Obscura headless, viewport
1440x900) against `http://localhost:5173/dashboard`:

- `https://widgets.tradingview-widget.com/w/en/tv-ticker-tape.js` returns
  HTTP 200 and `customElements.get("tv-ticker-tape")` is defined.
- After injecting `<tv-ticker-tape symbols="NASDAQ:AAPL, NASDAQ:NVDA,
  BINANCE:BTCUSDT" theme="dark" item-size="compact">` with a sized container
  (1000x44) and waiting 9 s, the element's `innerHTML` is empty and it
  renders no rows, with no console error and no additional widget network
  request.
- The `<tv-advanced-chart>` embed returns its own "Something went wrong"
  page in the same headless session even though its embed request is 200,
  so widget rendering in this environment is unreliable; the chart keeps
  the web component (user request) while the strip must not ship as an
  empty band.

## What users must relearn

Nothing: the strip keeps the TradingView watchlist grammar (ticker, last
price, signed change %, tabular numerals, semantic up/down with arrow +
sign) and is bounded like every other panel.

## How the transition is softened

The component (`market-ticker-strip.tsx`, `variant="tape"`) takes the
instrument list as a prop. If `<tv-ticker-tape>` renders reliably in a
future live-demo pass, it can replace the inner markup without changing
the surrounding layout or the login strip.

## Evidence

- 2026-12-16 browser eval output: `defined: true`, `html: ""` after 9 s.
- Live report rows: semantic badges 9/10 (`Von Restorff Effect`
  https://lawsofux.com/von-restorff-effect/), bounded panels 9/10
  (`Law of Common Region` https://lawsofux.com/law-of-common-region/).
