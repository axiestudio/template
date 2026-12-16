# Request — 2026-12-16 · gold-data-platform

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-gold-data-platform/` |
| Topic (one sentence) | Rebuild `data/gold` as an organized gold-data platform: one base timeframe covering all available Databento history, higher timeframes derived as filters, plus a repeatable incremental update system. |
| Type | feature |

## Verbatim request

> Now i want you to plan first! plan this properly! re run it again = "C:\Users\mist24lk\Downloads\corbi\data\gold" <-- be fuucking organize please! i want you to be ultra organize. so we have done 10 years! i want you to expand this and download more = 10 years more further = or can you download all the gold data? and you must have a system in which we can call the api = maybe we want to update in a month! and update the gold price for this month etc etc! i beleive we should have proper data =per seconds so that we can simply applly filter becuase it is nonsense if we download 5 10 30 or even 1 hour or what not as this is a filter! download all data but in one timeframe =milliseconds? download all = I APPROVE! PLEASE BE ORGANIZE!

## Context as stated by the user

- Previous download (10 years, 4 timeframes) exists in `data/gold`.
- Wants it re-run, expanded back "10 years more" or all available gold data.
- Wants a system to call the API again later (e.g., update this month next month).
- Wants one base timeframe, with 5m/15m/1h/etc. treated as filters derived from it.
- Asks about "per seconds" / "milliseconds" granularity.
- States approval to download all data.

## Constraints and preferences stated

- Plan first; ultra-organized output under `data/gold`.
- Single base timeframe; no storing multiple raw timeframes.
- Re-callable API workflow for incremental updates.
- Data downloaded locally.

## Acceptance hints stated

- All (or ~10 more years) gold data present locally.
- One base granularity; derived timeframes by filtering/aggregation.
- An update mechanism exists for future months.
