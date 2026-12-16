# Decision 04 — Supersedes decision 03: `Advanced` (TradingView) is the default chart tab; verify in Chrome headless

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Status | accepted (supersedes decision 03) |
| Initiative | `docs/2026-12-16-dashboard-ui-improvement/` |

## Familiar convention

The user asked for the TradingView web component as the chart, so the
first tab should be the TradingView chart; the local `lightweight-charts`
view is the second tab.

## Why Corbi differs from decision 03

Decision 03 moved the default to the local chart because the
`<tv-advanced-chart>` embed showed its own error page in the Obscura
headless browser. Re-verified 2026-12-16 with **real Chrome headless**
(`CHROME_PATH=C:/Program Files/Google/Chrome/Application/chrome.exe`,
`tools/browser/bin/corbi-browser.mjs --engine chrome --mode headless`):

- `ui-chrome-dashboard.png` shows the TradingView chart with real
  candles, volume histogram, OHLC legend, price line, axes (Sep–Dec) and
  the "AAPL stock chart by TradingView" attribution.
- The Obscura-only failure is a headless engine artifact, not a product
  defect; Chrome is the engine the user runs.

## What users must relearn

Nothing: `Advanced` is again the first tab (as the peer M3/M4 pass landed
it), `Lightweight` stays the second tab. Tab labels stay
`Advanced` / `Lightweight`.

## How the transition is softened

Both views remain one click apart, share the interval control and symbol
selection, and the header quote is now view-aware (decision row in spec
§9) so the local price never contradicts the live widget.

## Evidence

- `tools/browser/artifacts/ui-chrome-dashboard.png` (2026-12-16, Chrome
  headless, 1264x625): TradingView candles + volume rendered.
- `tools/browser/artifacts/ui-before-dashboard-2.png` (Obscura): widget
  error page — the engine artifact this decision replaces.
