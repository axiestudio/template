# Decision record — 2:1 charts | selector dashboard grid

## The convention and its evidence class

- **Convention:** dashboards use responsive grid panels around a chart area;
  no top-starred sample pins a literal 2:1 chart|selector split (grid ratio
  is unmeasured in `tools/reports/2026-12-16-dashboard-benchmark.md`).
- **Class:** `hard` user constraint (explicit layout direction), superseding
  foundation decision 05 (90/10 assumption, whose review trigger asked the
  user to confirm whether "2:1" was literal).
- **Evidence:** `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10
  layout patterns: sidebar 10/10, topbar 10/10, dashboard route 6/10);
  `tools/reports/2026-12-16-ui-behavior-benchmark.md` (visible filters 10/10,
  searchable combobox 10/10); dated TradingView chart demo 2026-12-16
  (chart workspace + watchlist rail).
- **User direction:** "grid 2:1 = 90 | 10 = charts | selector!" (foundation)
  then "2:1 grid design charts | selector!" (this request).

## Corbi's decision

Desktop dashboard content grid is `minmax(0, 2fr) minmax(0, 1fr)` — charts
column twice the selector column (~66.7% / 33.3%), `gap-2`. Below the `lg`
breakpoint the grid stacks: chart first, selector below with its own max
height. The selector uses the wider column to show watchlist rows (ticker,
label, price, signed change).

## Why

The repeated user request ("2:1 grid design charts | selector") clarifies the
foundation's open question. The 90/10 rail measured ~127 px at 1440 and left
no room for quote data; 2:1 matches the TradingView chart|watchlist mental
model (~74/26 measured 2026-12-16) and gives the selector a usable watchlist
width while the chart remains the primary surface.

## Cost to users

The chart column is ~67% instead of ~90%; the full TradingView toolbar still
fits at 1440. Very narrow desktop widths stack the selector below the chart.

## Softening the change

Chart remains the first grid item and primary focus; selector stays a
persistent rail on desktop and stacks below on smaller screens; both panels
fill viewport height; skeleton mirrors the same 2:1 geometry.

## Review trigger

User screenshot review; revisit if the chart width at 1280 px feels too
narrow for the trading workspace.
