# Progress index — Gold (USD) historical data download via Databento

Folder: `docs/2026-12-16-gold-data-download/` · Spec: [`../spec.md`](../spec.md) · Request: [`../request.md`](../request.md)

**Overall status:** done-verified
**Current milestone:** M3 — Verification (done)
**Next action:** optional follow-up: load `data/gold/gold.sqlite` into the dashboard market-data layer
**Blockers:** none

## Milestone board

Statuses: `not-started` · `in-progress` · `blocked` · `done-verified` · `accepted-risk`.
`done-verified` requires an evidence link — file, test output, or check result.

| ID | Milestone | Spec ref | Status | Evidence | Updated |
| --- | --- | --- | --- | --- | --- |
| M1 | Docs, spec, `.env` key | §11, REQ-1 | done-verified | [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) | 2026-12-16 |
| M2 | Downloader script + data download | §11, REQ-2..REQ-6 | done-verified | [`2026-12-16-download-and-verify.md`](2026-12-16-download-and-verify.md) | 2026-12-16 |
| M3 | Verification (files, ranges, SQLite, `npm run check`) | §11, AC-1..AC-7 | done-verified | [`2026-12-16-download-and-verify.md`](2026-12-16-download-and-verify.md) | 2026-12-16 |

## Entries

- [`2026-12-16-download-and-verify.md`](2026-12-16-download-and-verify.md) — downloader built, data downloaded, verified
- [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) — intake, spec, `.env` key
