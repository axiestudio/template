# Spec — Gold (USD) historical data download via Databento

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-gold-data-download/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

Download USD gold futures data from Databento (`GLBX.MDP3`, COMEX gold, symbol
`GC.v.0` — volume-rolled front-month continuous contract, unadjusted) into
`data/gold/` as CSV files plus a SQLite database, with a reproducible script
`tools/gold/download-gold.mjs`. Deliverables: 10 years of daily bars, 10 years of
hourly bars, 1 year of 1-minute bars, and 1 year of 15-minute bars derived from
the 1-minute bars. The Databento API key is stored in `.env` as
`DATABENTO_API_KEY`.

## 2. Problem and evidence

- The dashboard's market data module is synthetic seeded randomness
  (`app/frontend/src/lib/market-data.ts`, `seededRandom` / `basePriceFor`); no
  real gold series exists in the repo.
- `data/` contains only the app SQLite DB (`corbi.sqlite`); no price history.
- Probe results (2026-12-16):
  - Databento `metadata.list_datasets` returns `GLBX.MDP3` (CME Globex, includes
    COMEX gold futures).
  - `metadata.get_dataset_range` for `GLBX.MDP3` starts `2010-06-06`; every
    OHLCV schema is available from that date.
  - `GC.c.0` (calendar roll) on 2026-12-10..15 sat in the delivery month with
    volumes of 2–142 contracts → stale prints. `GC.v.0` (volume roll) showed
    volumes of ~90k–190k and prices in line with the market (~$3,700/oz) →
    `GC.v.0` chosen.
  - Quoted cost (`metadata.get_cost`): `ohlcv-1d` 10y = $0.363,
    `ohlcv-1h` 10y = $0.615, `ohlcv-1m` 1y = $1.293 → total ≈ $2.27.

## 3. Goals and non-goals

**Goals**

- Real local gold price history covering ~10 years, with 15-minute granularity
  for the latest year.
- One reproducible command to refresh the data.
- Provenance manifest (dataset, symbol, schema, range, row count, cost, hashes).

**Non-goals**

- No UI wiring, charts, or API endpoints in the dashboard (separate initiative).
- No real-time / live feed (historical is ~2–15 min behind and acceptable).
- No spot XAU/USD series; Databento GLBX covers COMEX gold futures only.
- No back-adjustment of roll gaps (Databento continuous is unadjusted by design).
- No 10 years of 1-minute bars (cost $12.75; last year only).

## 4. Users and mental models

The user is the Corbi developer/analyst who asked for locally stored gold
history usable for analysis. File layout follows the repo's existing `data/`
convention (local, gitignored runtime data).

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| `.env` key storage + `.env.example` placeholder | Changes to backend `env.ts` boot requirements |
| `tools/gold/download-gold.mjs` download + SQLite/CSV writer | Dashboard integration |
| `data/gold/` CSV + SQLite + manifest | Live streaming feed |

## 6. Requirements

| ID | Requirement | Source (user-stated / derived) |
| --- | --- | --- |
| REQ-1 | `DATABENTO_API_KEY` added to `.env`; placeholder added to `.env.example` | user-stated |
| REQ-2 | Fetch `GLBX.MDP3` `ohlcv-1d` `GC.v.0` for the last 10 years | derived from "10 years worth of gold data" |
| REQ-3 | Fetch `ohlcv-1h` `GC.v.0` for the last 10 years | derived |
| REQ-4 | Fetch `ohlcv-1m` `GC.v.0` for the last 1 year | derived from "last year" + "15 minutes delay is okay" |
| REQ-5 | Derive 15-minute OHLCV bars from 1-minute bars for the last 1 year | derived |
| REQ-6 | Write CSV files + `gold.sqlite` + `manifest.json` under `data/gold/` | user-stated "download it locally" |
| REQ-7 | Script fails loudly when the key is missing; records cost estimate before download | repo rule no-fallbacks |

## 7. Non-functional requirements

- Reproducible: `npm run download:gold` (or `bun --env-file=.env tools/gold/download-gold.mjs`).
- No secret printed to stdout or written into the manifest.
- Lint-clean under `npm run check` (no comments, no fallbacks).
- Total spend ≤ ~$3 with the supplied key (verified by `metadata.get_cost` first).

## 8. Design

### 8.1 Architecture overview

1. Read `DATABENTO_API_KEY` from env (loaded by `--env-file=.env`).
2. `GET /v0/metadata.get_dataset_range?dataset=GLBX.MDP3` → per-schema available end.
3. For each of 3 schemas: `POST /v0/metadata.get_cost` → sum cost, print.
4. For each schema: `POST /v0/timeseries.get_range` with `encoding=csv` → parse
   rows (`ts_event` ns → UTC seconds; prices nanodollars → dollars).
5. Resample 1-minute → 15-minute locally (UTC bucket `floor(ts/900)*900`).
6. Write CSVs, build `gold.sqlite` via `bun:sqlite`, write `manifest.json` with
   sha256 per file.

### 8.2 File and folder plan

| Path | Purpose |
| --- | --- |
| `tools/gold/download-gold.mjs` | Downloader/writer script |
| `data/gold/gc_v0_ohlcv_1d.csv` | 10y daily bars |
| `data/gold/gc_v0_ohlcv_1h.csv` | 10y hourly bars |
| `data/gold/gc_v0_ohlcv_15m.csv` | 1y 15-minute bars (derived) |
| `data/gold/gc_v0_ohlcv_1m.csv` | 1y 1-minute bars |
| `data/gold/gold.sqlite` | Tables `gold_1d`, `gold_1h`, `gold_15m`, `gold_1m`, `meta` |
| `data/gold/manifest.json` | Provenance: dataset, symbol, range, rows, cost, sha256 |
| `.env` / `.env.example` | `DATABENTO_API_KEY` |

### 8.3 Key decisions

See decision log §15.

## 9. Interface contracts

CSV header: `ts_utc,open,high,low,close,volume` (UTC ISO-8601 timestamps,
USD per troy ounce, 2 decimals; `volume` in contracts, integer).

SQLite schema: `gold_<tf>(ts INTEGER PRIMARY KEY, ts_utc TEXT, open REAL,
high REAL, low REAL, close REAL, volume INTEGER)` plus `meta(key TEXT PRIMARY KEY,
value TEXT)`.

## 10. UI/UX conventions

N/A — no UI changes.

## 11. Milestones

- [x] M1 — Docs, spec, `.env` key (REQ-1)
- [x] M2 — Downloader script + data download (REQ-2..REQ-6)
- [x] M3 — Verification: files, ranges, row counts, SQLite queries, `npm run check`

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | `.env` has `DATABENTO_API_KEY` (not echoed) | `grep -c '^DATABENTO_API_KEY=' .env` | progress entry |
| AC-2 | 1d CSV covers ~10 years | head/tail rows + row count | progress entry |
| AC-3 | 1h CSV covers ~10 years | head/tail rows + row count | progress entry |
| AC-4 | 1m and 15m CSVs cover ~1 year | head/tail rows + row count | progress entry |
| AC-5 | `gold.sqlite` queryable, tables populated | sqlite query via bun | progress entry |
| AC-6 | `manifest.json` records cost + hashes | cat manifest (no secrets) | progress entry |
| AC-7 | `npm run check` passes | command output | progress entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| Futures (GC) not spot XAU/USD | price differs from spot by basis | documented; Databento has no spot XAU/USD |
| Unadjusted continuous rolls | price gaps at rolls | documented; standard for OHLCV history |
| Volume-roll 1m costs 28× calendar-roll | $1.29 vs $0.04 per year | accepted: `GC.c.0` proved stale in delivery month |
| API spend | ~$2.27 | cost checked before download |
| 10y 1m not downloaded | only 1y 15m/1m | cost ($12.75) deferred; can extend later |

## 14. Rollout and compatibility

N/A — additive data/tooling only. `data/` is gitignored.

## 15. Open questions and decision log

**Open questions**

- Should `data/gold` be loaded into the dashboard's market data layer? (future initiative)

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Use Databento `GLBX.MDP3` `GC.v.0` (volume-rolled front month) | Provider chosen by user; calendar roll `GC.c.0` showed stale delivery-month prices with volumes 2–142 vs ~90k–190k for `GC.v.0` | user + probe |
| 2026-12-16 | 10y for 1d + 1h, 1y for 1m + derived 15m | Matches "10 years worth" and "last year / 15-min"; avoids $12.75 for 10y of 1m | spec |
| 2026-12-16 | Prices from nanodollars to USD/oz (÷1e9) | Databento fixed-point price convention in CSV output | probe |
