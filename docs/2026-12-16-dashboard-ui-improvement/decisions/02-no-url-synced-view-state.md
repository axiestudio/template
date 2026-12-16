# Decision 02 — Symbol and interval state stay in component state (no URL sync)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Status | accepted |
| Initiative | `docs/2026-12-16-dashboard-ui-improvement/` |

## Familiar convention

Some dashboards sync filters/paging into URL query params so a reload or
the back button restores the same view (Superset's
`useAdvancedDataTypes.ts -> queryParams`).

## Why Corbi differs

The live behavior report (`tools/reports/2026-12-16-ui-behavior-benchmark.md`,
`Jakob's Law` section) detects URL-synced view state in 1/10 (10%) of the
sampled dashboards — a `deviation` below the 25% threshold. The workspace
has a single dashboard route with a small deterministic instrument catalog;
the selected symbol/interval is ephemeral view state with no shareable or
navigational link requirement stated by the user.

## What users must relearn

A reload resets the chart to the default symbol (`NASDAQ:AAPL`) and the
`1D` interval, as before this change.

## How the transition is softened

Component state is lifted in `_app.dashboard.tsx` so a future URL-sync
change touches only that route; no API or component contract changes.

## Evidence

- `tools/reports/2026-12-16-ui-behavior-benchmark.md` — Jakob's Law:
  "URL-synced view state (filters / paging survive back button)" — 1/10
  (10%), deviation.
- https://lawsofux.com/jakobs-law/
