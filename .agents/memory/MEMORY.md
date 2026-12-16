# MEMORY — hot index (Corbi)

Read this after `AGENTS.md`. Details: [`README.md`](README.md) · [`user.md`](user.md) · [`project.md`](project.md) · [`gold-data.md`](gold-data.md) · [`log.md`](log.md)

## Top facts (2026-12-16)

- **User style**: ultra-organized; plan/spec before code; verify with evidence;
  budget-aware — probe cost with `metadata.get_cost` and report before spending;
  prefers rich base granularity (filters derive 5m/15m/1h/1d from it).
- **Repo gate**: `npm run check` (structure + oxlint `corbi/*` no-comments,
  no-fallbacks, no-backward-compat + plugin tests). No git commands unless the
  user explicitly asks.
- **Structure**: `app/{frontend,backend,domain}`, `tools/`, `docs/<date>-<focus>/`
  initiatives (staff-engineer skill), `data/` gitignored runtime data.
- **Gold data (Databento)** lives in `data/gold/`; CLI `tools/gold/bin/gold.mjs`
  (`npm run gold -- <cmd>`). Base tiers: `gold_1m` 2010-06→now (5.73M rows),
  `gold_1s` 2024-10-01→now (17.65M rows); derived 5m/15m/1h/4h/1d/1w.
- **Databento keys/credits**: two keys in `.env` — `DATABENTO_API_KEY` (key 1,
  $90 of $120 trial spent → ~$30 left) and `DATABENTO_API_KEY_2` (key 2, fresh
  $120, verified HTTP 200). CLI: `backfill`/`sync --key 2` uses key 2.
  Monthly update: `gold.mjs sync --max-cost 5`.
- **Secrets rule**: never echo keys or write values into memory/logs; name the env var.
- **Git/GitHub (2026-12-16)**: repo `github.com/axiestudio/template` (PUBLIC),
  branch `main`. `.env` is intentionally tracked and pushed with real values by
  explicit user decision (informed of public exposure). `data/gold/raw`,
  `manifest.json`, `archive/`, `exports/` are pushed; `data/gold/sqlite/` and
  runtime `*.sqlite*` stay ignored (1.2 GB > GitHub 100 MB file limit; rebuild
  from raw with `gold.mjs derive` / re-ingest).
- **Hide facts**:
  - Licensed historical end = `metadata.get_dataset_range` (~8 h behind real
    time); `get_cost` raw end is NOT licensed (HTTP 422 past license).
  - No millisecond-bar schema; finest bar = `ohlcv-1s`; `trades` = tick (ns).
  - Databento GLBX gold history starts 2010-06-06 (max ~16.4 years).
  - `GC.v.0` (volume-rolled continuous, unadjusted) chosen over `GC.c.0`
    (calendar roll was stale in delivery month).
  - 1s→1m aggregation is exact vs native 1m (775,278 minutes, 0 mismatches);
    derived 1d matches native 1d exactly; weeks bucket Monday 00:00 UTC.
- **Dashboard gap**: `app/frontend/src/lib/market-data.ts` is still synthetic
  seeded data — real gold DB is not wired into the UI yet.

## Active initiatives

- `docs/2026-12-16-gold-data-platform/` — done-verified (gold platform).
- `docs/2026-12-16-agent-memory/` — done-verified (memory system).
- `docs/2026-12-16-github-publish-wrapup/` — done-verified (key 2, memory update, push to GitHub).

## Next likely work

- Wire `data/gold/sqlite/gold.sqlite` into the dashboard market-data layer.
- Optional: spend key 2 credit on older `gold_1s` months (`--key 2`).
- If `.env` exposure becomes a concern: rotate both Databento keys + admin
  password + BetterAuth secret (they are in public git history).
