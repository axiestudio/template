# Decision record — lightweight-charts + TradingView web-component charts over Visx/ECharts

## The convention and its evidence class

- **Convention:** top dashboards chart with Visx (3/10), ECharts (4/10), or D3
  (4/10). Charts in `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10):
  Visx 30%, ECharts 40%, D3 40% — each below the 50% measured-default line;
  Visx at 30% is `common` (25–49%), ECharts/D3 at 40% are `common`.
- **Class:** `deviation` for choosing `lightweight-charts` (unmeasured in the
  report) and TradingView web-component widgets (unmeasured).
- **Evidence:** `tools/reports/2026-12-16-dashboard-benchmark.md`, Chart
  library section (N=10); `tools/reports/2026-12-16-ui-behavior-benchmark.md`
  tabs 9/10 (90%) for the tabbed chart switcher.
- **User direction:** "we will be using https://github.com/tradingview/lightweight-charts
  install this library"; "web component https://www.tradingview.com/widget-docs/widget-formats/#how-to-identify-the-widget-type";
  "https://www.tradingview.com/chart/".

## Corbi's deviation

The chart panel uses TradingView's `<tv-advanced-chart>` Web Component as the
default view and a lightweight-charts v5 candlestick + volume view as a second
tab. Both share the selected symbol from the selector column.

## Why

Explicit user decision: TradingView is the reference product for this trading
dashboard (Jakob's Law — traders already know its chart interaction model), and
the user required `lightweight-charts` plus the Web Component widget format.
Neither library appears in the sampled open-source dashboards, so this is
recorded as a deviation from the report's majorities.

## Cost to users

None for the target trader: TradingView chart behavior is the mental model
they arrive with. Engineering cost is an external widget script dependency
(handled with a loading placeholder and the local lightweight-charts tab) and
closed-shadow-DOM theming limited to documented CSS tokens.

## Softening the change

Both chart views live behind standard Tabs (Miller's Law, 90% adoption); the
TradingView widget gets a visible loading placeholder and CSS token theming
from the brand kit; symbol changes update the widget in place via attributes.

## Review trigger

Re-assess after the first dashboard review (2026-12-16 direction: "focus on
the looks first"); if the external widget is blocked or fails in the browser
audit, make the lightweight-charts tab the default.
