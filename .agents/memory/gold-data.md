# Gold data platform memory (`data/gold/` + `tools/gold/`)

## Source + scope (2026-12-16)

- Provider: Databento historical API, dataset `GLBX.MDP3` (CME Globex / COMEX),
  symbol `GC.v.0` = volume-rolled front-month continuous gold futures
  (unadjusted), USD per troy ounce. **Not spot XAU/USD** (Databento has no spot gold).
- Keys: `DATABENTO_API_KEY` in `.env` (key 1, never echo the value) and
  `DATABENTO_API_KEY_2` (key 2, added 2026-12-16, verified HTTP 200). Use
  `--key 2` on `backfill` or `sync` to spend key 2's credit.
- Credits (2026-12-16): key 1 spent $90 of $120 trial (~$30 left; our ledger
  tracks $85.42 + earlier $4.53 of that); key 2 has ~$120 untouched.
- History available from **2010-06-06** (~16.4 years max; "20 years" is impossible).
- Databento has **no ms-bar schema**: finest bar is `ohlcv-1s`; finer = `trades`
  (tick, nanosecond timestamps, no quotes) or `mbp-*`/`mbo` (huge cost).

## Plan B (user-approved, in progress as of 2026-12-16)

- Decision: full-history `ohlcv-1m` (2010-06-06 → latest) **plus** `ohlcv-1s`
  from 2024-10-01 → latest. Derived 5m/15m/1h/4h/1d/1w by UTC aggregation.
- Cost: tracked ledger **$85.423374** (1m $20.94 + 1s $64.48); earlier one-shot
  10y download cost $4.53 separately → ~$89.95 of $115 used, **~$25 left**
  (≈ 10–12 monthly syncs at ~$2.2/month for 1s).
- Full 1s history would be $391; full trades $492; mbp-1 ~$11k (all rejected).
- Per-year 1s cost (for future upgrades): 2024 full $26.35 (H2 $13.53), 2025
  $31.00, 2026 partial (to Dec 16) $26.77. 1m ≈ $1.27/year.

## Layout

```text
data/gold/
├── manifest.json            # coverage, counts, tracked spend, base tiers
├── sqlite/gold.sqlite       # ~1.2 GB (WAL checkpointed on close)
├── raw/ohlcv-1m/GC_v_0/YYYY/YYYY-MM_from-YYYY-MM-DD.csv.gz   # 200 chunks, 61 MB
├── raw/ohlcv-1s/GC_v_0/YYYY/YYYY-MM_from-YYYY-MM-DD.csv.gz   # 28 chunks, 132 MB
├── exports/                 # on-demand CSV exports
└── archive/legacy-2016-2026/  # earlier 4-timeframe download (read-only, validation)
```

## SQLite tables (data/gold/sqlite/gold.sqlite)

- `gold_1m` — base, full history. 5,732,522 rows (2010-06-07 → 2026-12-16 09:40Z).
- `gold_1s` — base, recent. 17,653,447 rows (2024-10-01 → 2026-12-16 09:40Z).
- Base tables columns: `ts INTEGER PRIMARY KEY` (unix seconds UTC), `open`,
  `high`, `low`, `close` (REAL, USD/oz), `volume` (INTEGER), `instrument_id`.
- Derived (aggregated from `gold_1m`, UTC buckets, Monday 00:00 for 1w):
  `gold_5m` (1,165,923), `gold_15m` (389,937), `gold_1h` (98,679), `gold_4h`
  (26,347), `gold_1d` (5,131), `gold_1w` (863).
- Ledgers: `ingest_log` (chunk coverage: `ohlcv-1m:YYYY-MM`, `ohlcv-1s:YYYY-MM`;
  226 rows), `cost_ledger` (230 entries), `meta` (dataset/symbol/stype_in).

## CLI (`tools/gold/bin/gold.mjs`, run via `npm run gold -- <cmd>`)

- `backfill [--max-cost 90] [--schemas 1m,1s] [--from …] [--to …] [--key 1|2]` — monthly
  chunks, `get_cost` pre-check, abort before spend if over cap, resumable via
  `ingest_log`, saves raw gzip before parsing, derives + writes manifest.
- `sync [--max-cost 5] [--key 1|2]` — incremental monthly update: reads `MAX(ts)`, fetches
  only newer bars (60 s overlap, `INSERT OR REPLACE`), rebuilds derived (~15 s),
  updates manifest. Prints `nothing new; no cost` if current.
- `derive --tf all|5m,15m,…`; `export --tf 15m --from 2026-01-01 --to 2026-12-16`;
  `status` (JSON summary); `verify` (integrity checks, exit non-zero on failure).
- Library: `tools/gold/lib/{databento,store,timeframes,csv}.mjs`; docs in
  `tools/gold/README.md`.

## Gotchas learned

- **Licensed end**: `metadata.get_cost` / raw data end is ahead of the license;
  historical license lags ~8 h and `timeseries.get_range` returns HTTP 422
  ("requires a subscription and/or license") past it. Use
  `metadata.get_dataset_range` → `schema[schema].end` as the end bound.
  Live data would need a live subscription (not purchased).
- `GC.c.0` (calendar roll) was stale in the delivery month (volumes 2–142);
  `GC.v.0` liquid (90k–190k) → always use `.v.0`.
- Databento CSV: `ts_event` nanoseconds → seconds; prices in nanodollars → ÷1e9;
  columns include `instrument_id`, `rtype`, `publisher_id`.
- 1s→1m aggregation verified exact (775,278 minutes, 0 mismatches, 0 missing);
  derived 1d matched archived native 1d exactly (3,109/3,109) and gold_1m matched
  archived native 1m (351,032/351,032) → derived from `gold_1m` is safe.
- Continuous series is unadjusted → roll gaps exist; `instrument_id` per bar
  lets you detect rolls.
- Monthly chunks were reliable; the one failed run (422 past license) cost nothing.
- API cost probes are free: `metadata.get_cost`, `get_record_count`,
  `get_billable_size`, `get_dataset_range`.

## Validation + docs

- Evidence: `docs/2026-12-16-gold-data-platform/` (spec, spec §6.1 budget plan,
  progress entries with all numbers).
- Predecessor one-shot download: `docs/2026-12-16-gold-data-download/`.
- To load into the dashboard: SQLite tables above; app's
  `app/frontend/src/lib/market-data.ts` is still synthetic.
- GitHub (2026-12-16): raw chunks + manifest + archive pushed to the public
  `axiestudio/template` repo; `data/gold/sqlite/` (1.2 GB) is gitignored because
  GitHub rejects files >100 MB. Rebuild the DB from raw after cloning: the raw
  gzip CSVs are complete source data (ingest via `gold.mjs` or convert).
