# Decision 05 — Supersedes decision 01 for the dashboard: the tape is the TradingView `<tv-ticker-tape>` web component

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Status | accepted (supersedes decision 01 for the dashboard surface) |
| Initiative | `docs/2026-12-16-dashboard-ui-improvement/` |

## Familiar convention

TradingView's ticker tape web component above a chart workspace; the
prior initiative's REQ-10 asked for `<tv-ticker-tape>`, and the peer
M3/M4 pass added `components/ticker-tape.tsx` + script tag +
`.tv-ticker-scope` tokens.

## Why Corbi differs from decision 01

Decision 01 replaced the widget with a local snapshot strip because the
element rendered nothing after 9 s in the Obscura headless browser.
Re-verified 2026-12-16 in **real Chrome headless**: the widget renders
live symbol cards (logo, ticker, price in USD, signed change %, sparkline)
inside the 40 px strip (`ui-chrome-dashboard.png`). The `tv-ticker-tape`
script is loaded in `index.html` and the element is styled through
`.tv-ticker-scope`.

The dashboard passes a curated 8-symbol list (stocks, crypto, forex,
futures) rather than all 15 instruments so the tape cycles faster and
shows one card per market category. The login page keeps the local 2x2
snapshot strip so it stays deterministic without third-party content.

## What users must relearn

Nothing; the tape keeps the standard TradingView tape grammar.

## How the transition is softened

The local snapshot strip (`market-ticker-strip.tsx`) stays for the login
page; changing the dashboard tape back is a one-line component swap in
`_app.dashboard.tsx`.

## Evidence

- `tools/browser/artifacts/ui-chrome-dashboard.png` (2026-12-16): tape
  cards visible with logos, prices, changes.
- `tools/browser/artifacts/ui-before-dashboard-2.png` (Obscura): empty
  placeholder — engine artifact.
