# 2026-12-16 — Restructure, CLI build, pilot

| Field | Value |
| --- | --- |
| Milestone | M2 — Restructure; M3 — CLI; M4 — Pilot |
| Spec refs | §8.1, §8.2, §8.6, REQ-1, REQ-2, REQ-5, REQ-6, REQ-7 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Confirmed Plan B with user ($85.42: full 1m + 1s from 2024-10-01).
- M2: reorganized `data/gold/`:
  - moved prior 4-timeframe CSVs, old `gold.sqlite`, old `manifest.json`, old `raw/`
    into `data/gold/archive/legacy-2016-2026/` (kept for validation);
  - created `sqlite/`, `raw/`, `exports/`.
- M3: implemented `tools/gold/`:
  - `bin/gold.mjs` — CLI: `backfill`, `sync`, `derive`, `export`, `status`, `verify`;
  - `lib/databento.mjs` — API client (dataset range, cost, record count, CSV range);
  - `lib/store.mjs` — SQLite schema (`gold_1s`, `gold_1m`, derived tables, `meta`,
    `ingest_log`, `cost_ledger`), inserts, derived rebuild, manifest writer;
  - `lib/timeframes.mjs` — tier/timeframe tables, month chunking, UTC/Monday bucket alignment;
  - `lib/csv.mjs` — Databento CSV parser, export CSV writer;
  - `README.md` — usage, layout, monthly update runbook, budget notes.
  - deleted old `tools/gold/download-gold.mjs`; `package.json` script is now
    `"gold": "bun --env-file=.env tools/gold/bin/gold.mjs"`.
- Fixed lint issues (catch binding, ternaries on null checks) → 0 errors.
- Fixed weekly bucket alignment to Monday UTC (`bucketStart`, 345,600 s offset).
- M4 pilot:
  - 1m 2024-10: 31,653 rows, $0.1156
  - 1s 2024-10: 671,780 rows, $2.4525
  - `verify` on pilot: 0 invalid rows, derived checks 0 mismatches,
    1s→1m comparison: 31,652 minutes compared, 0 mismatches, 0 missing.

## Changed

| Path | Change |
| --- | --- |
| `data/gold/archive/legacy-2016-2026/` | prior CSVs/sqlite/manifest/raw moved here |
| `data/gold/{sqlite,raw,exports}/` | created |
| `tools/gold/bin/gold.mjs` | created |
| `tools/gold/lib/{databento,store,timeframes,csv}.mjs` | created |
| `tools/gold/README.md` | created |
| `tools/gold/download-gold.mjs` | deleted (replaced by CLI) |
| `package.json` | `download:gold` replaced by `gold` |

## Verification

```text
$ bun --env-file=.env tools/gold/bin/gold.mjs backfill --schemas 1m --from 2024-10-01 --to 2024-11-01 --max-cost 1
estimated cost for 1 chunks: $0.1156 (cap $1.00)
[1/1] ohlcv-1m:2024-10 rows=31653 cost=$0.1156
derived 5m: rows=6348 · 15m: 2116 · 1h: 529 · 4h: 142 · 1d: 27 · 1w: 6

$ bun --env-file=.env tools/gold/bin/gold.mjs backfill --schemas 1s --from 2024-10-01 --to 2024-11-01 --max-cost 2.5
estimated cost for 1 chunks: $2.4525 (cap $2.50)
[1/1] ohlcv-1s:2024-10 rows=671780 cost=$2.4525

$ bun --env-file=.env tools/gold/bin/gold.mjs verify (pilot)
secondVsMinute: compared=31652 mismatches=0 missingMinutes=0
derivedChecks: 5m/15m/1h/4h/1d/1w all mismatches=0
failures: []

$ npx oxlint tools/gold/bin/gold.mjs tools/gold/lib/*.mjs
Found 0 warnings and 0 errors.
```

## Decisions and blockers

- Decisions: derived timeframes aggregate `gold_1m`; 1s is kept for sub-minute
  exports and 1s→1m consistency checked; weekly buckets start Monday UTC.
- Blocker found later during full run: `get_cost` reports raw data end, but
  licensed historical end is ~8 h behind (HTTP 422 license error). Fixed in
  `resolveAvailableEnd` to use `metadata.get_dataset_range` per-schema end.

## Next

- M5: full backfill of remaining chunks.
