# Request — 2026-12-16 · gold-data-download

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-gold-data-download/` |
| Topic (one sentence) | Download roughly 10 years of USD gold price data locally, accepting ~15-minute delayed data, using the Databento API with the key the user supplied. |
| Type | feature |

## Verbatim request

### Message 1 (2026-12-16)

> i need you to help me! i want to download GOLD = usd gold price for the last year or if we can latest 15 minutes delay is okay! probably 10 years worth of gold data

### Message 2 (2026-12-16)

> use this api db-REfDAhUTVhX6Y37QRkN5YR9ciQvUt =add this in .env! https://databento.com/docs be detail and download it locally!

## Context as stated by the user

- Wants GOLD = USD gold price.
- "last year" and "probably 10 years worth" both mentioned.
- 15-minute delayed data is acceptable.
- Databento is the chosen provider; the user supplied an API key string and asked for it to be added to `.env`.
- Databento docs: https://databento.com/docs
- Wants the data downloaded locally and the work done in detail.

## Constraints and preferences stated

- Use Databento (`https://databento.com/docs`).
- Put the supplied API key in `.env`.
- Store the data locally in the project.
- 15-minute delayed (i.e., not necessarily real-time) data is fine.

## Acceptance hints stated

- Data exists locally on disk after the work.
- `.env` contains the Databento API key.
