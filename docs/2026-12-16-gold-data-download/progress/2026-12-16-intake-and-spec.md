# 2026-12-16 — Intake, spec, and `.env` key

| Field | Value |
| --- | --- |
| Milestone | M1 — Docs, spec, `.env` key |
| Spec refs | §1, §6 REQ-1 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Probed Databento with the supplied key: `metadata.list_datasets` returned
  `GLBX.MDP3`; `metadata.get_dataset_range` starts `2010-06-06`; OHLCV schemas
  `ohlcv-1m`, `ohlcv-1h`, `ohlcv-1d` all cover the full range.
- Compared roll rules on 2026-12-10..15 daily bars:
  - `GC.c.0` volumes 2–142 contracts, stale delivery-month prints.
  - `GC.v.0` volumes ~90k–190k, price ~$3,700/oz → chosen.
- Quoted costs via `metadata.get_cost`: `ohlcv-1d` 10y $0.363, `ohlcv-1h` 10y
  $0.615, `ohlcv-1m` 1y $1.293 → total ≈ $2.27.
- Confirmed `encoding=csv` works on `timeseries.get_range` (header
  `ts_event,rtype,publisher_id,instrument_id,open,high,low,close,volume`,
  prices in nanodollars, `ts_event` in nanoseconds).
- Wrote `request.md` and `spec.md`.
- Appended `DATABENTO_API_KEY` to `.env` and placeholder to `.env.example`.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-gold-data-download/request.md` | created |
| `docs/2026-12-16-gold-data-download/spec.md` | created |
| `docs/2026-12-16-gold-data-download/progress/00-index.md` | created |
| `docs/2026-12-16-gold-data-download/progress/2026-12-16-intake-and-spec.md` | created |
| `.env` | appended `DATABENTO_API_KEY` (value not echoed) |
| `.env.example` | appended `DATABENTO_API_KEY=` placeholder |

## Verification

```text
$ grep -c '^DATABENTO_API_KEY=' .env .env.example
.env:1
.env.example:1

$ curl metadata.list_datasets -> HTTP 200, includes "GLBX.MDP3"
$ curl metadata.get_cost ohlcv-1d GC.v.0 10y -> 0.362669453025
$ curl metadata.get_cost ohlcv-1h GC.v.0 10y -> 0.615167617798
$ curl metadata.get_cost ohlcv-1m GC.v.0 1y  -> 1.292680725455
```

## Decisions and blockers

- Decisions: `GC.v.0` volume-rolled continuous contract; 10y for 1d/1h, 1y for
  1m/15m (spec §15 decision log).
- Blockers: none.

## Next

- M2: implement `tools/gold/download-gold.mjs` and run the download.
