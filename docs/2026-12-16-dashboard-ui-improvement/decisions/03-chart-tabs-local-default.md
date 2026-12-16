# Decision 03 — Chart tabs are `Local` (default) and `TradingView` (web component)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Status | accepted |
| Initiative | `docs/2026-12-16-dashboard-ui-improvement/` |

## Familiar convention

Trading dashboards open on a chart that already shows data; the prior
initiative (`docs/2026-12-16-ui-refinement-login-sql/spec.md` REQ-9) had
tabs labeled "Advanced" (TradingView `<tv-advanced-chart>`) and
"Lightweight" (local `lightweight-charts`) with Advanced first.

## Why Corbi differs

Verified 2026-12-16 in the project browser against
`http://localhost:5173/dashboard`:

- `<tv-advanced-chart>` script + embed requests return HTTP 200, but the
  embed renders its own error page ("Something went wrong" / "Track all
  markets on TradingView") with no candles in the headless session — the
  same empty result appears in the earlier dated screenshot
  `tools/browser/artifacts/corbi-dashboard.png`.
- The local `lightweight-charts` view renders candles + volume reliably
  (canvas 602x378 inside a 660x406 mount on 2026-12-16).
- Tab labels "Advanced"/"Lightweight" describe the implementation, not
  what the user gets; "Local" and "TradingView" name the data source.

So the dashboard opens on `Local` (data visible immediately) and keeps
the TradingView web component as the second tab — the user's request for
the web component is preserved, one click away.

## What users must relearn

Nothing outside this screen; both views stay, the interval control and
symbol selection drive both, and the tab order simply puts the view that
always renders first.

## How the transition is softened

The web component tab keeps the `<tv-advanced-chart>` markup and the
symbol/interval attributes; switching the default back is a one-line
`useState` change in `_app.dashboard.tsx`.

## Evidence

- `tools/browser/artifacts/ui-before-dashboard-2.png` (2026-12-16): widget
  shows "Something went wrong", no chart.
- `tools/browser/artifacts/corbi-dashboard.png` (prior dated pass): blank
  chart panel, OHLC 0.
- `tools/browser/artifacts/ui-after-dashboard.png` (2026-12-16): local
  canvas with candlesticks + volume.
- Behavior report: tabs/segmented views 9/10 (`Miller's Law`
  https://lawsofux.com/millers-law/), skeletons 9/10 (`Doherty Threshold`
  https://lawsofux.com/doherty-threshold/).
