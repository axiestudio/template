# Session log (append-only)

Newest at the bottom. One entry per session: `## YYYY-MM-DD — <topic>`.

## 2026-12-16 — Gold 10-year download (first pass)

- Built `tools/gold/download-gold.mjs` (later deleted): Yahoo probe rejected;
  Databento key added to `.env` as `DATABENTO_API_KEY`.
- Downloaded 10y of `GC.v.0` 1d/1h + 1y of 1m + 15m (resampled) in 4 CSVs +
  SQLite + manifest under `data/gold/`; total ~$4.53 (one failed run after paid
  download, raw CSV caching added; manifest mapping bug fixed).
- Verified vs Yahoo `GC=F` closes (avg diff $6.95). Docs:
  `docs/2026-12-16-gold-data-download/`.

## 2026-12-16 — Gold data platform (Plan B)

- Planned properly first (`docs/2026-12-16-gold-data-platform/`), probed per-schema
  and per-year costs (full 1s $391, trades $492, 1m $20.94).
- User budget: $115 account balance → chose Plan B: full-history 1m + 1s from
  2024-10-01 = $85.42, leaving ~$25.
- Reorganized `data/gold/`: old files → `archive/legacy-2016-2026/`; new
  `sqlite/`, `raw/`, `exports/`, `manifest.json`.
- Created `tools/gold/` CLI (`bin/gold.mjs` + `lib/{databento,store,timeframes,csv}.mjs`
  + `README.md`); `package.json` script `gold`; removed old downloader.
- Features: monthly chunks, resumable `ingest_log`, `cost_ledger`, raw gzip
  chunks saved before parse, `--max-cost` guard, `sync` for monthly updates,
  `derive`, `export`, `status`, `verify`; weekly buckets Monday UTC.
- Fixed: licensed end must come from `metadata.get_dataset_range` (~8 h behind);
  `get_cost` end gave HTTP 422 on the last month.
- Result: gold_1m 5,732,522 rows (2010-06-07→), gold_1s 17,653,447 rows
  (2024-10-01→), derived 5m/15m/1h/4h/1d/1w; tracked spend $85.423374;
  all checks 0 mismatches; archive comparisons identical; `npm run check` green.

## 2026-12-16 — Agent memory system

- Added `.agents/memory/` (README protocol, MEMORY.md hot index, user.md,
  project.md, gold-data.md, this log).
- Wired `AGENTS.md`: memory read is cascading-prompt step 2; standing rule to
  update memory at end of substantive sessions.
- Docs: `docs/2026-12-16-agent-memory/`.

## 2026-12-16 — Wrap-up: key 2, memory update, GitHub push

- Added `DATABENTO_API_KEY_2` to `.env` (+ placeholder in `.env.example`);
  verified key 2 with `metadata.list_datasets` → HTTP 200. Gold CLI now accepts
  `--key 2` on `backfill`/`sync` to bill key 2 (README updated).
- Updated memory: keys/credits, git state, secret-exposure decision.
- `.gitignore`: removed `.env` and `data/` ignores; kept `data/gold/sqlite/`
  and runtime `data/*.sqlite*` ignored (1.2 GB DB exceeds GitHub 100 MB limit);
  raw gzip chunks + manifest + archive + exports pushed.
- Repo `axiestudio/template` is PUBLIC; user explicitly chose to push real
  `.env` as-is after being warned (both Databento keys, admin password,
  BetterAuth secret are now in public history — rotate if needed).
- Docs: `docs/2026-12-16-github-publish-wrapup/`.

- Push complete: commit `2970334` (566 files, imports 884,775 lines) pushed to
  `origin main` of public `axiestudio/template`; `.env`, 228 `data/gold/raw/`
  chunks, `manifest.json`, archive and exports are on GitHub (verified via
  raw.githubusercontent.com HTTP 200). Follow-up commit added sierrachart
  context edit. Local tree clean.
