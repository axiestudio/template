# tools/gold — Databento gold data platform

Single-source-of-truth gold price history for Corbi, stored under `data/gold/`.

- Provider: Databento historical API (`https://databento.com/docs`), dataset
  `GLBX.MDP3` (CME Globex / COMEX), symbol `GC.v.0` (volume-rolled front-month
  continuous gold futures, unadjusted), USD per troy ounce.
- Keys: `DATABENTO_API_KEY` (default key 1) and `DATABENTO_API_KEY_2` (key 2)
  in `.env` (loaded via `bun --env-file=.env`). Pass `--key 2` to `backfill` or
  `sync` to bill requests to key 2.

## Base tiers (Plan B, budget $115)

| Tier | Table | Schema | Coverage | Note |
| --- | --- | --- | --- | --- |
| 1m | `gold_1m` | `ohlcv-1m` | 2010-06-06 → latest | full available Databento history (~16.4y) |
| 1s | `gold_1s` | `ohlcv-1s` | 2024-10-01 → latest | finest: 1-second bars |

Derived tables (`gold_5m`, `gold_15m`, `gold_1h`, `gold_4h`, `gold_1d`, `gold_1w`)
are aggregated from `gold_1m` in UTC buckets. Sub-minute exports come from `gold_1s`.
No per-timeframe raw data is stored.

## Layout

```text
data/gold/
├── manifest.json                  coverage, counts, costs, base tier definitions
├── sqlite/gold.sqlite             gold_1s, gold_1m, derived tables, meta, ingest_log, cost_ledger
├── raw/ohlcv-1m/GC_v_0/YYYY/…csv.gz
├── raw/ohlcv-1s/GC_v_0/YYYY/…csv.gz
├── exports/                       CSV exports on demand
└── archive/legacy-2016-2026/      earlier 4-timeframe download (read-only, for validation)
```

Raw chunks are gzipped Databento CSV saved before parsing; they can rebuild the DB
without paying again.

## Commands

Run from repo root:

```bash
bun --env-file=.env tools/gold/bin/gold.mjs status
bun --env-file=.env tools/gold/bin/gold.mjs backfill --max-cost 90 --schemas 1m,1s
bun --env-file=.env tools/gold/bin/gold.mjs sync --max-cost 5
bun --env-file=.env tools/gold/bin/gold.mjs derive --tf all
bun --env-file=.env tools/gold/bin/gold.mjs export --tf 15m --from 2026-01-01 --to 2026-12-16
bun --env-file=.env tools/gold/bin/gold.mjs verify
```

Or `npm run gold -- <command> [flags]`.

### What each command does

- `backfill` — prices every pending monthly chunk with `metadata.get_cost` first,
  aborts before spending if the total exceeds `--max-cost` (default 90), downloads
  CSV, saves gzip raw chunk, inserts `INSERT OR REPLACE` into the base table,
  records `ingest_log` + `cost_ledger`, then derives all timeframes and rewrites
  `manifest.json`. Reruns skip already-covered chunks (resumable, no double-pay).
- `sync` — incremental update: reads `MAX(ts)` per base table, fetches only newer
  bars (60 s overlap, `INSERT OR REPLACE`), respects `--max-cost` (default 5),
  refreshes derived tables + manifest. Prints `nothing new; no cost` when current.
  The end bound is the licensed end from `metadata.get_dataset_range` (Databento
  licenses historical GLBX data ~8 hours behind real time; newer data needs a
  live subscription — requests past the licensed end fail with HTTP 422).
- `derive` — rebuilds derived tables from `gold_1m` (UTC bucket aggregation:
  open = first, high = max, low = min, close = last, volume = sum).
- `export` — filters any timeframe to CSV (`--from`/`--to` are inclusive dates in
  UTC; pass full ISO timestamps for sub-day bounds). Default output
  `data/gold/exports/<tf>_<from>_<to>.csv`.
- `status` — JSON summary of every table (rows, first, last), ingest coverage,
  tracked spend, meta.
- `verify` — integrity checks: non-empty tables, OHLC sanity, derived vs base
  recomputation, 1s→1m consistency, largest daily gaps, cost total. Non-zero exit
  on failure.

## Monthly update runbook

1. `bun --env-file=.env tools/gold/bin/gold.mjs sync --max-cost 5`
2. Check output: exit 0, no errors; `tracked_spend` updated ~$2/month for 1s + ~$0.10 for 1m.
3. `bun --env-file=.env tools/gold/bin/gold.mjs status` to confirm coverage end moved.

## Budget notes (2026-12-16 prices)

- Plan B total ≈ $85.42: full `ohlcv-1m` $20.94 + `ohlcv-1s` from 2024-10-01 $64.48.
- Tracked spend is in `cost_ledger` and `manifest.json` (`costs.tracked_spend_usd`).
  Earlier $4.53 from the predecessor 10-year download is not in this ledger.
- `ohlcv-1s` full history would be $391; `trades` $492 — over budget.
