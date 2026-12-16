# Decision record — 90/10 charts|selector dashboard grid

## The convention and its evidence class

- **Convention:** dashboards rarely expose a fixed 90/10 split with a narrow
  selector rail; top dashboards place a left navigation sidebar and use
  responsive grid panels (sidebar navigation 10/10; topbar 10/10; dashboard
  route 6/10). Filter/search controls are visible (10/10) and searchable
  comboboxes 10/10.
- **Class:** `hard` user constraint / `deviation` from common dashboard grid
  layouts (unmeasured split ratio).
- **Evidence:** `tools/reports/2026-12-16-dashboard-benchmark.md`, Layout
  pattern section (N=10); `tools/reports/2026-12-16-ui-behavior-benchmark.md`,
  Choice Overload visible filters 10/10, Hick's Law searchable combobox
  10/10, Choice Overload progressive disclosure 8/10.
- **User direction:** "grid 2:1 = 90 | 10 = charts | selector!".

## Corbi's deviation

Desktop dashboard content is a two-column CSS grid: charts area `9fr`
(~90%), selector column `1fr` with a 168 px minimum (~10%), separated by a
1 px border. Below 1024 px the grid stacks: charts first, selector below.
The selector is a compact searchable list of instruments grouped by category.

## Why

Explicit user layout direction ("grid 2:1 = 90 | 10 = charts | selector!").
The chart is the primary work surface; the selector is a persistent rail so
symbol switching never covers the chart (Working Memory / Fitts's Law).

## Cost to users

The 10% rail is narrow on smaller laptops; symbol labels are compact and
searchable to compensate. Users expecting a full-width filter card (common in
BI dashboards) see a slim rail instead.

## Softening the change

Keep the selector searchable (visible filter input, 10/10 default), show
semantic category grouping, and maintain a visible active state; stack it
below the chart on narrow screens so it stays usable.

## Review trigger

After the first screenshot review with the user; revisit if the rail drops
below ~140 px effective width at 1280 px or if the user clarifies "2:1" as the
intended ratio instead of 90/10.
