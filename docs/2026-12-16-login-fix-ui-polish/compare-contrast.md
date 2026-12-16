# Compare/contrast addendum — login reliability + UI polish

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Surface | Login page, app shell, Market Dashboard (quote strip, selector watchlist, chart tabs), Settings, Users |
| Foundation evidence | `docs/2026-12-16-trading-dashboard-foundation/compare-contrast.md` — dashboard report N=10, behavior report N=10, dated demo pass 2026-12-16 |
| Brand kit | `docs/brand/brand-kit.md` (Step 0 checked: yes) |
| Current screenshots | `tools/browser/artifacts/corbi-login.png`, `corbi-dashboard.png`, `corbi-lightweight.png` (foundation pass) |

Evidence classes: `default` (≥50% live adoption) · `common` (25–49%) ·
`deviation` (<25% or unmeasured — decision record) · `hard` (Corbi constraint) ·
`manual` (dated demo observation). Offline samples are never evidence.

## Changes vs. foundation evidence

| Element | Reference / evidence | Class | Corbi change |
| --- | --- | --- | --- |
| Login feedback | Behavior report: spinners 10/10, inline validation 10/10; Peak-End Rule https://lawsofux.com/peak-end-rule/ | `default` | Immediate spinner + label, inline field errors, prominent `role="alert"` banner with icon, friendly network/origin messages, error clears on edit |
| Login layout | Dashboard report: auth pages 10/10; foundation login card | `default` | Keep centered card; add brand mark header, leading field icons, password reveal, caps-lock hint, CTA arrow; add compact local ticker strip below the card (data, not marketing) |
| Watchlist selector | 2026-12-16 TradingView demo: grouped watchlist rows with symbol/last/chg/chg%, active row highlight, 14px UI / 10–13px labels, tabular numerals | `manual` | Rows show ticker + local change% (semantic up/down), count badge, active primary tint + left accent, search, category H3 groups, tooltip with label/exchange. Label local change as local feed |
| Quote / OHLC context | 2026-12-16 TradingView demo: OHLC legend, symbol header, market status labels | `manual` | Quote strip (price, change badge, O/H/L/C, tabular) inside Lightweight view from the same deterministic series as the chart; TradingView widget keeps its live OHLC legend |
| Segmented chart tabs | Behavior report: tabs 9/10; Miller's Law https://lawsofux.com/millers-law/ | `default` | Styled pill tabs in chart panel header |
| Loading states | Behavior report: skeletons 9/10, spinners 10/10; Doherty Threshold https://lawsofux.com/doherty-threshold/ | `default` | Skeleton mirrors header, quote/selector, chart |
| Shell | Grafana/TradingView 2026-12-16 demo; sidebar 10/10, topbar 10/10 | `default` + `manual` | 216px sidebar with workspace section label, active nav accent, data block; 48px topbar with breadcrumb label and refined role/user menu |
| Semantic status colors | Behavior report: semantic badges 9/10; Von Restorff | `default` | Change badges/pills use brand `up`/`down` tokens (`#22AB94`/`#F23645`) |
| Headings | corbi-ui rules 1–10 | `hard` | Outlines unchanged: one H1 per view; no headings added for ticker/quote strips |
| Grid | Foundation decision record 05 | `hard` | Keep 90% charts \| 10% selector (`9fr / 1fr`), stacked below 1024px |
| Brand tokens | `docs/brand/brand-kit.md` | `hard` | Brand colors/fonts only, flat surfaces, 1px borders, no gradients |

## Heading outline check

```text
Login:     H1 Sign in to Corbi
Dashboard: H1 Market Dashboard → H2 Chart → H2 Symbols → H3 Stocks/Crypto/Forex/Futures
Settings:  H1 Settings → H2 Profile → H3 Permissions → H2 Session
Users:     H1 Users → H2 Directory
```

No H2-before-H1, no level skips, no repeated decorative headings.

## Known deviations / gaps

- None new. The local deterministic quote series differs from TradingView live
  data by design; it is shown only in the Lightweight view and selector change%
  is labelled local so numbers are never presented as live TradingView quotes.
- Password reveal and Caps Lock hint are conventional usability aids recorded as
  `manual` (no pipeline frequency claimed).
