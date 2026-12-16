# 2026-12-16 — M2 login polish + read-only UI audit

| Field | Value |
| --- | --- |
| Milestone | M2 — Login reliability + login UI polish + ticker strip (audit addendum for M3/M4) |
| Spec refs | REQ-1/2/3, §4; AC-1/2; shared initiative `docs/2026-12-16-ui-refinement-login-sql/` |
| Status after this entry | M2 done-verified; M3/M4 handed to the frontend owner |
| Index | [`00-index.md`](00-index.md) |

## Done

- Rewrote `app/frontend/src/components/login-form.tsx`: prominent `role="alert"`
  error banner with title/icon, friendly mapping for invalid origin / backend
  unreachable / timeout / wrong credentials, 12s request timeout, no silent
  failure, field errors clearing on edit, password show/hide with tooltip and
  `aria-pressed`, Caps Lock hint, leading Mail/Lock icons, busy spinner +
  "Signing in…", ArrowRight CTA, `.env` footer hint.
- Refined `app/frontend/src/routes/login.tsx` and
  `app/frontend/src/components/market-ticker-strip.tsx`: centered brand lockup,
  Market snapshot strip with ticker/price/semantic change, 2-column grid.
- Added `app/frontend/src/lib/format.ts` (price/signed/percent formatting),
  `market-data.ts` quote helper, and `quote-strip.tsx` (local OHLC strip).
- Read the full skill set used by the repo (staff-engineer, corbi-ui,
  jakobs-law, ui-behavior, mermaid, svg) including their references/checklists,
  the live N=10 reports, brand kit, and the shared initiative spec/ledger.
- Read-only audit of the current dashboard in an isolated browser session:
  - 2:1 grid measured **786.66 px / 393.34 px** at 1440x900 (exactly 2fr/1fr).
  - Heading outline passes: H1 Market Dashboard → H2 Chart → H2 Symbols →
    H3 Stocks/Crypto/Forex/Futures.
  - Interval switch (4H) updates the lightweight chart aria-label to
    `NASDAQ:AAPL 4H price chart`; symbol switch (NVDA) updates header, quote,
    chart and `aria-pressed` selector row.
  - Settings/Users outlines intact; new admin has role Admin and one seeded user
    row.
  - Finding: at 1280x720 the main area scrolls (scrollHeight 950 vs clientHeight
    672) because the chart section keeps an 834 px height; the dashboard should
    fit the viewport or scale chart min-height responsively.
  - Finding: `ticker-tape.tsx` exists but no `<tv-ticker-tape>` is rendered on
    the dashboard (shared spec REQ-10 expects it).
- Coordination: frontend files are owned by `Trading Dashboard UI` in the shared
  ledger; findings and the files touched earlier were messaged to that session
  instead of editing its files.

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/src/components/login-form.tsx` | rewritten login UX/error handling |
| `app/frontend/src/routes/login.tsx` | refined auth page shell |
| `app/frontend/src/components/market-ticker-strip.tsx` | 2-column snapshot strip |
| `app/frontend/src/components/quote-strip.tsx` | local quote/OHLC strip |
| `app/frontend/src/lib/{format,market-data}.ts` | formatting + quote helpers |
| `docs/2026-12-16-login-fix-ui-polish/progress/2026-12-16-m2-login-polish-and-ui-audit.md` | created — this entry |
| `docs/2026-12-16-login-fix-ui-polish/progress/00-index.md` | modified — board update |

## Verification

```text
npm run check
  Structure OK: no apps/ directory.
  oxlint: 0 warnings, 0 errors (88 files, 101 rules)
  lint-plugin tests: 98 pass, 0 fail

bun run test:domain -> 9 pass, 0 fail, 25 expect() calls
bun run test:backend -> 10 pass, 0 fail, 41 expect() calls
bun run build:frontend -> vite 8.4.4 built in 3.94s (3361 modules); tsc --noEmit exit 0

Browser (isolated session audit-fs, headless Chrome, 1440x900):
  login snapshot: H1 "Sign in to Corbi", Email/Password fields, Show password,
    Sign in, .env hint, Market snapshot group (AAPL/NVDA/MSFT/BTC/EURUSD)
  signed in with env admin -> /dashboard
  gridTemplateColumns: "786.656px 393.344px"
  headings: H1 Market Dashboard, H2 Chart, H2 Symbols, H3 Stocks/Crypto/Forex/Futures
  interval 4H -> aria-label "NASDAQ:AAPL 4H price chart"
  symbol NVDA -> chart label "NASDAQ:NVDA 4H price chart", selector pressed NVDA
  1280x720 -> main scrollHeight 950 / clientHeight 672 (overflow finding)
```

## Decisions and blockers

- Decision: no further frontend edits while `Trading Dashboard UI` owns those
  files; audit findings are handed over via `send_message`.
- Blockers: M3/M4 polish items are owned by `Trading Dashboard UI`. Vertical-fit
  fix and rendering the ticker tape are the two open findings.

## Next

- Owner lands the vertical-fit fix (`main` should fit the viewport) and renders
  the ticker tape; then re-run the browser pass and close the shared M5.
