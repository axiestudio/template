# 2026-12-16 — Full backfill, validation, sync, close-out

| Field | Value |
| --- | --- |
| Milestone | M5 — Full backfill; M6 — Derive + validate; M7 — sync/status/verify/check; M8 — close-out |
| Spec refs | §6.1, §8.3–§8.6, §12, AC-1..AC-9 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- First full run ingested 197 of 198 pending 1m months ($20.76), then failed on the
  last 1m chunk: HTTP 422 "requires a subscription and/or license ... try end
  before 2026-12-16T09:32:57Z". Root cause: `metadata.get_cost` exposes raw
  available end, but licensed historical end is ~8 h behind and is exposed by
  `metadata.get_dataset_range` per schema.
- Fixed `resolveAvailableEnd(schema)` to return `dataset_range.schema[schema].end`;
  reran backfill (resumable: 199 chunks skipped).
- Remaining run: 27 pending chunks (1m 2026-12 + 26 × 1s), estimate $62.0980,
  cap $90 → spent $62.0980.
- Tracked spend total: **$85.423374** (matches Plan B estimate $85.42).
- Sync run 1: fetched 6 × 1m + 144 × 1s new bars, $0.0008; sync run 2: 30 bars,
  $0.0014 (license end moves in real time; PK + INSERT OR REPLACE keeps idempotent).
- Validation against archived previous download:
  - `gold_1m` vs archive `gc_v0_ohlcv_1m.csv`: 351,032/351,032 identical, 0 diff.
  - derived `gold_1d` vs archive `gc_v0_ohlcv_1d.csv`: 3,109/3,109 identical, 0 diff.
- Export tested: `15m 2026-12-10..2026-12-16` → 407 rows CSV; `1s 2026-12-15`
  → 23,896 rows (test file removed after check).
- `npm run check` passes.

## Changed

| Path | Change |
| --- | --- |
| `tools/gold/lib/databento.mjs` | `resolveAvailableEnd` uses dataset range (licensed end); removed dead probe helper |
| `tools/gold/bin/gold.mjs` | call sites updated for new `resolveAvailableEnd(schema)` |
| `data/gold/sqlite/gold.sqlite` | populated: gold_1s, gold_1m, gold_5m/15m/1h/4h/1d/1w, ledgers |
| `data/gold/raw/ohlcv-1s/…` | 28 gzip chunks (132 MB) |
| `data/gold/raw/ohlcv-1m/…` | 200 gzip chunks (61 MB) |
| `data/gold/manifest.json` | coverage + costs + base tiers |
| `data/gold/exports/15m_2026-12-10_2026-12-16.csv` | sample export |
| `tools/gold/README.md` | documented licensed-end ~8 h behavior |

## Verification

```text
$ backfill --max-cost 90 (run 2)
chunks: 27 pending, 199 already covered
estimated cost for 27 chunks: $62.0980 (cap $90.00)
[26/26] ohlcv-1s:2026-12 ... rows=327920 cost=$1.2342 total=$62.03
derived 5m: 1165921 · 15m: 389937 · 1h: 98679 · 4h: 26347 · 1d: 5131 · 1w: 863
backfill done: spent=$62.0980 new_rows=16997289 tracked_spend=$85.421187

$ verify (final, exit 0)
rows: 1s=17,653,447  1m=5,732,522  5m=1,165,923  15m=389,937
      1h=98,679  4h=26,347  1d=5,131  1w=863
1s coverage: 2024-10-01T00:00:00Z -> 2026-12-16T09:40:00Z
1m coverage: 2010-06-07T00:00:00Z -> 2026-12-16T09:40:00Z
invalidRows: 0 on every table
derivedChecks: 5m/15m/1h/4h/1d/1w mismatches=0
secondVsMinute: compared=775,278 mismatches=0 missingMinutes=0
largestDailyGaps: 4 days (2014-09-26), 3 days holiday gaps
tracked_spend_usd: 85.423374
failures: []

$ archive comparison
gold_1m archive rows=351032 same=351032 diff=0 missing=0
gold_1d archive rows=3109 same=3109 diff=0 missing=0

$ sync --max-cost 1 (twice)
tier 1m: ... rows=6 cost=$0.0000 | tier 1s: ... rows=144 cost=$0.0008
derived rebuilt in 2-5 s each; exit 0

$ export --tf 15m --from 2026-12-10 --to 2026-12-16
exported 407 rows 2026-12-10T00:00:00Z -> 2026-12-16T09:30:00Z (25030 bytes)

$ npm run check
Structure OK: no apps/ directory.
Found 0 warnings and 0 errors.
# tests 98 # pass 98 # fail 0

Storage: data/gold = 1.5 GB total (sqlite 1.2 GB, raw 1s 132 MB, raw 1m 61 MB,
archive 92 MB, exports 28 KB); DB WAL checkpointed on close (only gold.sqlite present).
```

## Decisions and blockers

- Decision: `resolveAvailableEnd` relies on `metadata.get_dataset_range` (licensed
  end, ~8 h behind real time); live subscription not purchased, so `sync` tops up
  to the moving licensed end.
- Decision: derived tables built from `gold_1m`; verified 1s→1m aggregation is
  identical (775,278 minutes, 0 mismatches), so derived 1m from 1s would be redundant.
- Risk accepted: unadjusted continuous `GC.v.0` has roll gaps; `instrument_id` kept
  in base tables for roll analysis.
- Account note: Databento spend tracked in ledger = $85.42; earlier $4.53 (prior
  one-shot download) is separate → ~$89.95 of $115 used, ~$25 left.

## Next

- Handoff complete. Optional future work: load `data/gold/sqlite/gold.sqlite`
  into the dashboard, or upgrade 1s coverage further back within remaining budget.
