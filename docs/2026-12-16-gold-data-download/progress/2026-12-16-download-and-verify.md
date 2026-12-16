# 2026-12-16 — Downloader built, data downloaded, verified

| Field | Value |
| --- | --- |
| Milestone | M2 — Downloader script + data download; M3 — Verification |
| Spec refs | REQ-2..REQ-7, AC-2..AC-7 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Wrote `tools/gold/download-gold.mjs` (Bun + `fetch`, `bun:sqlite`, no deps):
  reads `DATABENTO_API_KEY`, reads available end per schema from
  `metadata.get_dataset_range`, prices each request with `metadata.get_cost`,
  downloads CSV via `timeseries.get_range` (`encoding=csv`), saves raw responses
  under `data/gold/raw/`, parses nanodollar prices → USD/oz, resamples 1m → 15m
  in UTC, writes CSVs, `gold.sqlite`, and `manifest.json`.
- Added npm script `download:gold` (`bun --env-file=.env tools/gold/download-gold.mjs`);
  `--reuse-raw` re-processes saved raw CSVs without paying again.
- Fixed one bug after the first run: manifest mapped `plan` instead of
  `downloads` (`item.bars` undefined). Re-ran after fix; raw CSV caching added
  in the same change.
- Ran the download: 3 schemas, total estimated cost **$2.2668**.

## Changed

| Path | Change |
| --- | --- |
| `tools/gold/download-gold.mjs` | created |
| `package.json` | added `download:gold` script |
| `data/gold/gc_v0_ohlcv_1d.csv` | created, 3,109 rows |
| `data/gold/gc_v0_ohlcv_1h.csv` | created, 59,057 rows |
| `data/gold/gc_v0_ohlcv_1m.csv` | created, 351,032 rows |
| `data/gold/gc_v0_ohlcv_15m.csv` | created (derived), 23,610 rows |
| `data/gold/gold.sqlite` | created, tables `gold_1d`, `gold_1h`, `gold_15m`, `gold_1m`, `meta` |
| `data/gold/manifest.json` | created, provenance + sha256 |
| `data/gold/raw/*.csv` | raw Databento CSV responses |

## Verification

```text
$ bun --env-file=.env tools/gold/download-gold.mjs
cost ohlcv-1d 2016-12-16T00:00:00.000Z -> 2026-12-16T00:00:00Z: $0.3627
cost ohlcv-1h 2016-12-16T08:50:16.000Z -> 2026-12-16T08:50:16Z: $0.6150
cost ohlcv-1m 2025-12-16T08:50:16.000Z -> 2026-12-16T08:50:16Z: $1.2891
total estimated cost: $2.2668
downloaded ohlcv-1d: 3109 bars
downloaded ohlcv-1h: 59057 bars
downloaded ohlcv-1m: 351032 bars
gc_v0_ohlcv_1d.csv: rows=3109 first=2016-12-16T00:00:00.000Z last=2026-12-15T00:00:00.000Z
gc_v0_ohlcv_1h.csv: rows=59057 first=2016-12-16T09:00:00.000Z last=2026-12-16T08:00:00.000Z
gc_v0_ohlcv_1m.csv: rows=351032 first=2025-12-16T08:51:00.000Z last=2026-12-16T08:50:00.000Z
gc_v0_ohlcv_15m.csv: rows=23610 first=2025-12-16T08:45:00.000Z last=2026-12-16T08:45:00.000Z

$ bun query gold.sqlite
gold_1d  {"n":3109,"first":"2016-12-16T00:00:00.000Z","last":"2026-12-15T00:00:00.000Z","minlow":1127.3,"maxhigh":5586.2,"vol":497978461}
gold_1h  {"n":59057,"first":"2016-12-16T09:00:00.000Z","last":"2026-12-16T08:00:00.000Z","minlow":1127.3,"maxhigh":5586.2,"vol":497966419}
gold_15m {"n":23610,"first":"2025-12-16T08:45:00.000Z","last":"2026-12-16T08:45:00.000Z","minlow":3425.2,"maxhigh":5586.2,"vol":36287308}
gold_1m  {"n":351032,"first":"2025-12-16T08:51:00.000Z","last":"2026-12-16T08:50:00.000Z","minlow":3425.2,"maxhigh":5586.2,"vol":36287308}
invalid 15m rows (high < low or non-positive prices): 0
volume conservation 1m vs 15m: {"v1m":36287308,"v15m":36287308}

$ cross-check vs Yahoo GC=F daily closes (2514 common days)
2016-12-16 databento=1136.8 yahoo=1135.30
2020-08-06 databento=2082   yahoo=2069.40
2023-03-20 databento=1980.6 yahoo=1982.80
2026-12-15 databento=3715.5 yahoo=3738.10
avg abs diff $6.95, max $196.70 (2026-01-28 roll timing difference)

$ npm run check
Structure OK: no apps/ directory. Application code stays under app/.
Found 0 warnings and 0 errors.
# tests 98 # pass 98 # fail 0

$ grep -c '^DATABENTO_API_KEY=db-' .env -> 1
$ du -sh data/gold -> 92M
```

## Decisions and blockers

- Decisions: raw CSV caching + `--reuse-raw` added so re-processing never
  re-bills; documented in manifest (`raw_file`).
- Blocker resolved: first run crashed on manifest mapping after data was paid
  for and not yet saved to disk → raw CSV is now written before parsing.
- Cost note: first failed run still incurred ~$2.27 because Databento bills at
  request time; total spent for this initiative ≈ $4.53.
- Risk noted: Databento continuous `GC.v.0` is unadjusted (roll gaps), and it
  is COMEX futures, not spot XAU/USD.

## Next

- Handoff complete. Next action (separate initiative): decide whether to load
  `data/gold/gold.sqlite` into the dashboard's market-data layer.
