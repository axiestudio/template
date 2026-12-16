# Spec — Gold data platform (single base timeframe, full history, incremental sync)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-gold-data-platform/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |
| Predecessor | `docs/2026-12-16-gold-data-download/` |

## 1. Summary

Replace the ad-hoc 4-timeframe CSVs in `data/gold` with one organized store: a single
base timeframe of COMEX gold futures (`GLBX.MDP3`, `GC.v.0`, volume-rolled front-month
continuous, unadjusted, USD/oz) covering **all available Databento history
(2010-06-06 → latest available)**, stored once in SQLite plus compressed raw chunks,
with every higher timeframe (1m, 5m, 15m, 1h, 4h, 1d, 1w) produced on demand by UTC-bucket
aggregation from the base. A CLI (`tools/gold/bin/gold.mjs`) provides
`backfill`, `sync` (incremental update), `derive`, `export`, `status`, `verify`.

## 2. Problem and evidence

- Existing `data/gold` mixes 4 independently downloaded timeframes (`gc_v0_ohlcv_1d/1h/1m/15m.csv`),
  `raw/` flat files, a SQLite DB, and a manifest — overlapping, duplicated data, no
  single source of truth, no update path.
- Databento `metadata.get_dataset_range` for `GLBX.MDP3`: start `2010-06-06` (so the
  maximum possible history is ~16.4 years, not 20). Per-schema end is "latest published bar".
- Full-range probe on 2026-12-16 with `GC.v.0`, `stype_in=continuous`
  (`metadata.get_record_count`, `metadata.get_billable_size`, `metadata.get_cost`):

| schema | records (full) | billable DBN | est. cost | estimated local size | notes |
| --- | ---: | ---: | ---: | --- | --- |
| `ohlcv-1d` | 38,620 | 2.2 MB | $0.38 | < 5 MB | aggregate only |
| `ohlcv-1h` | 101,692 | 5.7 MB | $1.01 | < 15 MB | aggregate only |
| `ohlcv-1m` | 5,734,962 | 321 MB | $20.94 | ~1.5 GB | finest pre-aggregated bar |
| `ohlcv-1s` | 107,206,444 | 6.0 GB | $391.39 | ~6 GB raw / ~1.5 GB gz / ~9 GB SQLite | **finest OHLCV bar** |
| `trades` | 393,185,118 | 18.9 GB | $492.15 | ~20 GB raw / ~40 GB SQLite | tick-level, ns timestamps, no quotes |
| `mbp-1` | — | — | ~$11,000+ (1d = $2.72) | 100+ GB | top-of-book quotes, rejected |

- Databento has **no millisecond-bar schema**. Finer than 1-second bars means `trades`
  (every trade with nanosecond time) or `mbp-*`/`mbo` (quotes/book).
- Disk free on C: 60 GB (88% used) — relevant for the `trades` option.
- Prior spend this date: ~$4.53 (two runs of the 10-year 1d/1h/1m download).
- Validation asset: existing `gc_v0_ohlcv_1m.csv` (351,032 rows, 2025-12-16 → 2026-12-16)
  and `gc_v0_ohlcv_1d.csv` can be compared against bars derived from the new base.

## 3. Goals and non-goals

**Goals**

- Single base table `gold_1s` (1-second OHLCV, 2010-06 → latest) = single source of truth.
- All higher timeframes = derived (aggregation from base); no duplicate per-timeframe raw data.
- Resumable, budget-guarded backfill (monthly chunks, ledger, idempotent).
- Incremental `sync` for future updates (monthly/weekly/daily) that only fetches new bars.
- Export any timeframe/range to CSV on demand.
- Ultra-organized `data/gold/` layout + `tools/gold/` code + docs/progress.

**Non-goals**

- No tick/quote data (`trades`, `mbp-*`) in this iteration.
- No dashboard/UI wiring.
- No live streaming feed.
- No spot XAU/USD (Databento GLBX has COMEX futures only).
- No roll back-adjustment (continuous series stays unadjusted, as published).

## 4. Users and mental models

Developer/analyst in this repo. Follows existing repo conventions: tools in `tools/`,
runtime data in `data/` (gitignored), CLI with explicit flags, fail-loud on missing
input/cost cap (see `docs/lint-policy.md`).

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| Restructure `data/gold/` (archive old exports, new SQLite + raw chunk tree) | Real-time/live ingestion |
| `tools/gold/` CLI (`backfill`, `sync`, `derive`, `export`, `status`, `verify`) | App/backend API routes |
| Full-history `ohlcv-1s` backfill of `GC.v.0` (2010-06 → latest) | Other instruments |
| Derived tables `gold_1m`, `gold_5m`, `gold_15m`, `gold_1h`, `gold_4h`, `gold_1d`, `gold_1w` | Tick-level storage |
| Cost ledger, ingest ledger, manifest | Paying for re-downloads after success |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Reorganize `data/gold/` into `sqlite/`, `raw/`, `exports/`, `archive/`, `manifest.json` | user-stated ("ultra organize") |
| REQ-2 | One base timeframe only: `gold_1s` (ohlcv-1s bars, UTC seconds) covering 2010-06-06 → latest available | user-stated ("one timeframe", "all the gold data") |
| REQ-3 | Higher timeframes derived from base by UTC bucketing: 1m, 5m, 15m, 1h, 4h, 1d, 1w | user-stated ("filter") |
| REQ-4 | `sync` command: reads `MAX(ts)` of base, fetches only newer bars, appends, refreshes derived | user-stated ("update in a month") |
| REQ-5 | `backfill` command: monthly chunks, resumable via `ingest_log`, skips paid/completed chunks | derived |
| REQ-6 | Cost guard: price each chunk via `metadata.get_cost` before download; hard `--max-cost` cap (default $1 for `sync`, required/default $400 for `backfill`); abort before spend when exceeded; ledger every charge | derived + repo no-fallbacks |
| REQ-7 | Raw chunk persistence: each chunk saved gzipped under `raw/ohlcv-1s/GC_v_0/YYYY/YYYY-MM.csv.gz` BEFORE parsing; re-derivable without re-paying | derived from prior failure |
| REQ-8 | `export --tf <tf> --from <date> --to <date> [--out <path>]` writes CSV from base/derived | user-stated ("apply filter") |
| REQ-9 | `status` and `verify` commands (coverage, gaps, counts, OHLC sanity, derived-vs-base) | derived |
| REQ-10 | Key only from `DATABENTO_API_KEY` env (`.env` via `bun --env-file`); never printed or written to manifest | derived |

## 6.1 Budget constraint and tier plan (2026-12-16 update)

User stated account balance is **$115** with ~$4.53 already spent → **~$110.47 available**.
Hard requirement: total new spend under $115 including a buffer for future `sync` updates.
Databento history starts `2010-06-06`, so "20 years" is impossible; max is ~16.4 years.
Measured per-calendar-year cost (2026-12-16 probes, `GC.v.0`, `ohlcv-1s` / `ohlcv-1m`):

| Year | `ohlcv-1s` | `ohlcv-1m` |
| --- | ---: | ---: |
| 2010 (from Jun) | $9.48 | $0.72 |
| 2011 | $21.62 | $1.28 |
| 2012 | $19.28 | $1.26 |
| 2013 | $20.08 | $1.24 |
| 2014 | $16.15 | $1.22 |
| 2015 | $16.45 | $1.25 |
| 2016 | $21.76 | $1.27 |
| 2017 | $23.82 | $1.27 |
| 2018 | $24.88 | $1.27 |
| 2019 | $26.03 | $1.27 |
| 2020 | $33.39 | $1.28 |
| 2021 | $25.88 | $1.27 |
| 2022 | $24.60 | $1.28 |
| 2023 | $23.80 | $1.27 |
| 2024 | $26.35 | $1.28 |
| 2025 | $31.00 | $1.28 |
| 2026 (to Dec 16) | $26.77 | $1.24 |
| **Total** | **$391.39** | **$20.94** |

Sub-ranges: 1s 2024-07-01→2025-01-01 $13.53; 1s 2024-10-01→2025-01-01 $6.71;
1s 2025-01-01→2026-01-01 $31.00; 1s 2026-01-01→now $26.77; 1s 2025-12-16→now $28.21.

### Tier options under budget

| Plan | Coverage | Est. cost | Buffer left (of $110.47) |
| --- | --- | ---: | ---: |
| A — full history 1m + recent 1y 1s | 1m 2010-06→now; 1s 2025-12-16→now | $49.15 | $61.32 |
| **B — recommended** | 1m 2010-06→now ($20.94) + 1s 2024-10-01→now ($64.48) | **$85.42** | **$25.05** |
| C — max rich | 1m 2010-06→now + 1s 2024-07-01→now ($78.01) | $98.95 | $11.52 |
| D — 1m only | 1m 2010-06→now | $20.94 | $89.53 |
| — 1s full | everything at 1s | $391.39 | over budget (rejected) |
| — trades | tick data | $492.15 | over budget (rejected) |

Plan B delivers: 16.4 years of 1-minute history (5.7M bars, ~0.5 GB) plus 2.2 years
of 1-second bars (~2.5M+ rows), every higher timeframe derived by aggregation, and
~$25 left ≈ 10 monthly `sync` runs at the current 1s rate (~$2.2/month).

Design consequence: **two base tiers in one SQLite** — `gold_1s` (base for
2024-10-01→now) and `gold_1m` (base for 2010-06→now). Derived tables always aggregate
from `gold_1s` where 1s coverage exists for the bucket, else from `gold_1m`;
1s/5s/15s/30s exports are served only for the 1s window and fail loudly outside it.
Chunk keys: `ohlcv-1s:2024-10`, `ohlcv-1m:2010-06`, … in `ingest_log`.

## 7. Non-functional requirements

- Lint-clean under `npm run check` (no comments, no fallbacks/defaults in code).
- Backfill chunk = 1 calendar month; ~184 chunks for 2010-06..2026-12; each chunk ~$2-4.
- Progress logs written per chunk with running cost total; failures keep completed chunks.
- Full backfill download expected < 60 min on this connection; DB ~9-10 GB; disk free 60 GB.
- Idempotent: rerunning `sync` or `backfill` never pays twice for completed chunks.

## 8. Design

### 8.1 Layout

```text
data/gold/
├── manifest.json                  coverage, schema, totals, file hashes, derived list
├── sqlite/
│   └── gold.sqlite                gold_1s (base) + derived tables + meta + ingest_log + cost_ledger
├── raw/
│   └── ohlcv-1s/GC_v_0/YYYY/YYYY-MM.csv.gz
├── exports/                       on-demand CSV exports (timestamped)
└── archive/legacy-2016-2026/      previous 4-timeframe CSVs + old sqlite/raw (read-only history)

tools/gold/
├── README.md                      usage, layout, cost model, update runbook
├── bin/gold.mjs                   CLI dispatcher: backfill | sync | derive | export | status | verify
└── lib/
    ├── databento.mjs              API client (dataset_range, cost, record_count, get_range CSV)
    ├── store.mjs                  SQLite open/init, chunk ledger, inserts, meta
    ├── timeframes.mjs             timeframe table + aggregation SQL/JS
    └── csv.mjs                    parse Databento CSV, format export CSV
```

### 8.2 SQLite schema

```sql
CREATE TABLE gold_1s (
  ts INTEGER PRIMARY KEY,          -- unix seconds UTC, bar open
  open REAL NOT NULL, high REAL NOT NULL, low REAL NOT NULL, close REAL NOT NULL,
  volume INTEGER NOT NULL, instrument_id INTEGER NOT NULL
);
CREATE TABLE gold_1m (ts INTEGER PRIMARY KEY, open REAL NOT NULL, high REAL NOT NULL,
  low REAL NOT NULL, close REAL NOT NULL, volume INTEGER NOT NULL);
-- same shape for gold_5m, gold_15m, gold_1h, gold_4h, gold_1d, gold_1w
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE ingest_log (
  chunk TEXT PRIMARY KEY,          -- e.g. 'ohlcv-1s:2010-06'
  schema TEXT NOT NULL, symbol TEXT NOT NULL,
  covered_start TEXT NOT NULL, covered_end TEXT NOT NULL,   -- ISO UTC, end exclusive
  rows INTEGER NOT NULL, cost_usd REAL NOT NULL,
  file TEXT NOT NULL, sha256 TEXT NOT NULL, ingested_at TEXT NOT NULL
);
CREATE TABLE cost_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL,
  purpose TEXT NOT NULL, chunk TEXT NOT NULL, est_cost_usd REAL NOT NULL, rows INTEGER NOT NULL
);
```

### 8.3 Backfill flow

1. `GET /metadata.get_dataset_range?dataset=GLBX.MDP3` → per-schema available end.
2. Build month chunks from `2010-06-01` (clamped to available start) to available end.
3. For each chunk: if `ingest_log` row covers `chunk_end` → skip (or fetch only uncovered tail).
4. Price pending chunks with `metadata.get_cost`; sum; if > `--max-cost` → abort before any download.
5. Per chunk: POST `/timeseries.get_range` (`encoding=csv`), save gzip raw first, parse,
   `INSERT OR REPLACE` into `gold_1s` in one transaction, insert `ingest_log` + `cost_ledger`,
   log progress `[n/total] chunk rows cost elapsed`.
6. After download: run `derive` for all timeframes, write `manifest.json`.

### 8.4 Sync flow (future updates)

1. `last = SELECT MAX(ts) FROM gold_1s`.
2. `end = available_end(ohlcv-1s)` from dataset range (floored to second).
3. If `end <= last + 1` → print `up to date` and exit 0 (no cost).
4. `start = last + 1 - 60` (60 s overlap, `INSERT OR REPLACE`) → chunk into ≤ 31-day pieces.
5. Price via `get_cost`; if > `--max-cost` (default 5.00 USD) → abort loudly.
6. Download, save raw chunk, insert, ledger.
7. Incremental derive: for each derived table, delete buckets `>= floor((start - bucket)/bucket)*bucket`
   and recompute from base from that point; update `meta`/manifest coverage.

### 8.5 Aggregation rule (base → derived)

UTC floor bucketing: `bucket_ts = floor(ts / seconds) * seconds`;
`open` = first bar's open (lowest ts), `high` = max, `low` = min, `close` = last bar's close,
`volume` = sum. Implemented streaming from SQLite ordered by ts (single pass per timeframe).

### 8.6 CLI contract

- `bun --env-file=.env tools/gold/bin/gold.mjs backfill [--max-cost 400] [--from 2010-06-01] [--to <iso>]`
- `... sync [--max-cost 5]`
- `... derive [--tf 1m,5m,15m,1h,4h,1d,1w|all]`
- `... export --tf 15m --from 2026-01-01 --to 2026-12-16 [--out path.csv]`
- `... status` (JSON summary: coverage per table, last ts, gaps, costs, chunks)
- `... verify` (integrity checks; exit non-zero on failure)

All commands fail loudly (non-zero exit, thrown Error) on missing key, missing table,
bad args, or exceeded cost cap.

## 9. Interface contracts

- Export CSV header: `ts_utc,open,high,low,close,volume`.
- Databento CSV input columns used: `ts_event` (ns), `instrument_id`, `open/high/low/close`
  (nanodollars → ÷1e9, 2 dp), `volume`.
- Derived tables store `ts` unix seconds + OHLCV reals/ints (no text timestamp per row).
- `manifest.json`: `provider, dataset, symbol, stype_in, base_schema, coverage{start,end},
  counts{...}, costs{backfill_est_usd, spent_usd}, derived[], raw_chunks[], updated_at`.

## 10. UI/UX conventions

N/A — CLI/data only.

## 11. Milestones

- [x] M1 — Plan/spec written, base tier confirmed (Plan B: 1m full + 1s from 2024-10-01, $85.42)
- [x] M2 — Restructure `data/gold` (archive legacy files), create dirs
- [x] M3 — Implement `tools/gold` CLI (databento/store/timeframes/csv + bin) lint-clean
- [x] M4 — Pilot: 2024-10 chunks for 1m + 1s, verify rows + 1s→1m consistency
- [x] M5 — Full `backfill` all chunks (1m 2010-06→now, 1s 2024-10→now, cap $90)
- [x] M6 — `derive` all timeframes; validate derived 1d + 1m vs archived prior download
- [x] M7 — `sync` run + `status` + `verify` + `npm run check`
- [x] M8 — README + progress entries + close-out

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified |
| --- | --- | --- |
| AC-1 | `gold_1s` rows total ≈ `get_record_count` for full range (107,206,444 at 2026-12-16 16:30) | SQL COUNT vs metadata endpoint |
| AC-2 | Coverage starts at 2010-06-06/07 and ends at latest available | status/min/max ts |
| AC-3 | Derived 1m for 2025-12-16..2026-12-16 matches archived prior ohlcv-1m (same source) | compare rows/values |
| AC-4 | Derived 1d matches archived prior daily download | compare |
| AC-5 | `sync` right after backfill reports up to date, cost $0 | command output |
| AC-6 | `export --tf 15m` writes valid CSV for requested range | head/tail/row count |
| AC-7 | `verify` passes: 0 dup, 0 invalid OHLC rows, no gaps in expected session dates | command output |
| AC-8 | `npm run check` passes; cost ledger sums equal manifest spend | outputs |
| AC-9 | No secret printed in logs/manifest | grep logs/manifest |

## 13. Risks, tradeoffs, and alternatives

| Risk | Impact | Mitigation / alternative |
| --- | --- | --- |
| $391 spend on 1s bars (key credits unknown) | request may fail with 402 mid-way | monthly chunks + resumable; pre-check `get_cost`; pilot chunk first |
| `ohlcv-1s` 107M rows in SQLite (~9-10 GB) | disk/speed | WAL off during bulk insert, single transaction per chunk, indexed PK only |
| `trades` (tick) would be exact "ms" data but 19 GB raw / ~40 GB DB | 60 GB free is tight | rejected for this iteration; if approved later, separate tiered store |
| Continuous `GC.v.0` unadjusted | roll gaps | documented; `instrument_id` kept per bar for roll analysis |
| Changes in Databento availability for old months | some chunks fail | retry/log; `status` reports gaps |

## 14. Rollout and compatibility

Old `data/gold` contents moved to `data/gold/archive/legacy-2016-2026/`; new files
take the canonical paths. `download-gold.mjs` (old one-shot) is replaced by the new
CLI; old npm script updated to point at the platform CLI.

## 15. Open questions and decision log

**Open questions**

- Resolved: user approved Plan B ($85.42) on 2026-12-16; tracked spend ended at $85.423374.
- Optional future: load `gold.sqlite` into the dashboard; extend 1s coverage further back with the ~$25 remaining.

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Single base `ohlcv-1s` | Finest OHLCV schema; 1m/5m/15m/1h/4h/1d/1w all derived; ~6 GB fits 60 GB free; `trades` doubles storage | spec + probes |
| 2026-12-16 | Budget cap $115 total → two-tier plan B: full 1m + 1s from 2024-10-01 ($85.42, ~$25 buffer) | User stated $115 balance; full 1s = $391, trades = $492; max history starts 2010-06-06 so 20 years impossible | user reply + per-year cost probes |
| 2026-12-16 | Monthly chunks + `ingest_log` + `cost_ledger` | Resumable, no double-pay, auditable spend | prior failure |
| 2026-12-16 | Keep `GC.v.0` continuous, unadjusted | Matches prior 10y download; liquid price; user asked to expand same series | predecessor spec |
| 2026-12-16 | Derived timeframes aggregate `gold_1m`; `gold_1s` kept for sub-minute exports | Verified 1s→1m aggregation matches native 1m exactly (775,278 minutes, 0 mismatches); `gold_1m` covers full history | verify output |
| 2026-12-16 | `resolveAvailableEnd` uses `metadata.get_dataset_range` per-schema end | Licensed historical end is ~8 h behind `get_cost` raw end; requests past license fail HTTP 422 | backfill failure |
| 2026-12-16 | Weekly buckets Monday 00:00 UTC (345,600 s offset) | Epoch-floor weeks started Thursday; Monday is the market convention | verify catch |

## 16. Definition of done

- [x] Every AC verified with evidence in `progress/`
- [x] All milestones `done-verified`
- [x] README + manifest + spec agree
- [x] Closing progress entry with handoff
