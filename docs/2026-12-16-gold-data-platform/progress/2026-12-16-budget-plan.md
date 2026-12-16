# 2026-12-16 — Budget-constrained tier plan

| Field | Value |
| --- | --- |
| Milestone | M1 — Plan/spec written, tier selection |
| Spec refs | §6.1, §13, §15 |
| Status after this entry | blocked (awaiting go-ahead on tier) |
| Index | [`00-index.md`](00-index.md) |

## Done

- User reported account balance **$115**; ~$4.53 already spent → **~$110.47** available.
- Probed per-calendar-year costs for `ohlcv-1s` and `ohlcv-1m` (see spec §6.1):
  full-history `ohlcv-1s` = $391.39 (over budget), `ohlcv-1m` full = $20.94,
  `trades` full = $492.15 (over budget).
- Databento GLBX history starts `2010-06-06` → maximum 16.4 years, not 20.
- Designed budget-fit tier plans (spec §6.1):
  - Plan A: full 1m + 1y 1s → $49.15 (buffer $61.32)
  - **Plan B (recommended): full 1m ($20.94) + 1s from 2024-10-01 ($64.48) → $85.42 (buffer $25.05)**
  - Plan C: full 1m + 1s from 2024-07-01 → $98.95 (buffer $11.52)
  - Plan D: 1m only → $20.94 (buffer $89.53)
- Updated spec design for two base tiers (`gold_1s` recent + `gold_1m` full history)
  with derived aggregation preferring `gold_1s` where covered.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-gold-data-platform/spec.md` | §6.1 budget/tier plan, decision log, open questions |
| `docs/2026-12-16-gold-data-platform/progress/2026-12-16-budget-plan.md` | created |
| `docs/2026-12-16-gold-data-platform/progress/00-index.md` | board updated |

## Verification

```text
per-year get_cost probes (GC.v.0, GLBX.MDP3) — full output in spec §6.1
full 1m  $20.94 | full 1s $391.39 | full trades $492.15
1s 2024-10-01..2025-01-01 $6.71 | 1s 2025 $31.00 | 1s 2026(to Dec16) $26.77
Plan B total = 20.94 + 6.71 + 31.00 + 26.77 = $85.42
```

## Decisions and blockers

- Decision: budget cap $115 total drives two-tier base (spec §15).
- Blocker: user go-ahead on plan (B recommended). No funds spent in this step.

## Next

- On approval: M2 restructure + M3 CLI, pilot chunk, then Plan B backfill.
