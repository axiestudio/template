# User memory

Observed preferences and stated constraints. Most recent first.

- 2026-12-16: **Budget-aware.** Checked API costs with `metadata.get_cost` and
  reported options before spending; set a hard ceiling ($115 account balance) and
  asked for a plan under it. Always probe cost + report before large spend.
- 2026-12-16: **Single base data, filters above it.** Wants one fine-grained base
  timeframe (seconds/tick) and treats 5m/15m/30m/1h/1d as filters derived from
  it — dislikes storing multiple raw timeframes.
- 2026-12-16: **Ultra-organized, no clutter.** "be fucking organize" about
  `data/gold/`: explicit subfolders, manifest, archive, exports, raw chunks,
  readme, clear naming. No stray files at root or in data dirs.
- 2026-12-16: **Plan first, then execute.** Asked to plan properly before
  building; wants design/spec written, then implementation.
- 2026-12-16: **Detail + verification.** Wants scripts double-checked, local
  folders inspected, results proven (row counts, ranges, cross-checks).
- 2026-12-16: **Incremental updates matter.** Wants a repeatable API system to
  refresh data later (monthly updates), not a one-off download.
- 2026-12-16: Wants memory persisted in `.agents/` as markdown files and kept
  updated.
- 2026-12-16: Wants `.env` committed and pushed to GitHub even though the repo
  is public — explicitly confirmed after being warned it exposes both Databento
  keys and app secrets. Do not re-ask; do warn once if it comes up again. Also
  wants the gold data pushed to GitHub.
- 2026-12-16: Keeps trial credits per account; key 2 is a fresh Databento
  account (~$120). Do not spend on key 1 without checking its ~$30 remainder.
- Standing (from `.commandcode/taste/taste.md`): prefers Bun, Hono backend,
  React + TanStack + Vite frontend, latest versions, strict layer isolation
  (frontend/backend/domain); plans under `docs/`; compare-and-contrast against
  top open-source implementations; prefers autonomy (keep executing instead of
  stopping to report and wait).
