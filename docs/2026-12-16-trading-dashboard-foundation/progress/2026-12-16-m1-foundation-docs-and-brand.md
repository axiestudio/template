# 2026-12-16 — M1 founding docs, brand kit, SVG skill + logo, compare/contrast

| Field | Value |
| --- | --- |
| Milestone | M1 — Founding docs, brand kit, SVG skill + logo assets, compare/contrast + decision records |
| Spec refs | §2, §4, §8.2, §10, REQ-1/10/11; AC-1/2/3 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Created local SVG skill `.agents/skills/svg/` (SKILL.md, checklist, logo template)
  using `skill-creator` structure; created 4 Corbi SVG logo variants in
  `docs/brand/assets/` (icon, primary lockup, reversed lockup, monochrome lockup).
- Wrote `docs/brand/brand-kit.md`: TradingView-inspired dark-first palette,
  Fontshare fonts (Clash Display 600/700 + Satoshi 400/500/700, both verified
  HTTP 200 on `api.fontshare.com/v2/css`), AA contrast measurements, logo rules,
  type scale, house style, token mapping.
- Reconciled palette with the dated live TradingView browser observation:
  success/up `#22AB94`, error/down `#F23645` (live `--color-minty-green-400` /
  `--color-ripe-red-500`), error text on dark surface `#FF6B6B` (5.72:1),
  border-strong `#3A4152`; updated compare/contrast and decision record 06.
- Filled `compare-contrast.md` with UI, behavior, API tables and the dated
  2026-12-16 live product pass (TradingView chart, Grafana Play, Metabase
  marketing/no demo, Superset docs/no demo) using live N=10 reports.
- Wrote 6 decision records under `decisions/` (charts, TanStack state, UI
  library policy, login-only no sign-up, 90/10 grid, TradingView palette).

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-trading-dashboard-foundation/{request,spec,compare-contrast}.md` | created |
| `docs/2026-12-16-trading-dashboard-foundation/decisions/*.md` | created — 6 decision records |
| `docs/brand/brand-kit.md` | created + palette reconciled to live TradingView vars |
| `docs/brand/assets/corbi-{icon,logo,logo-reversed,logo-mono}.svg` | created |
| `.agents/skills/svg/{SKILL.md,references/svg-checklist.md,templates/logo.svg}` | created |
| `app/frontend/public/brand/{corbi-icon,corbi-logo-reversed}.svg` | copied for runtime use |

## Verification

```text
Fontshare API (web_fetch 2026-12-16):
  Clash Display 600/700 -> HTTP 200 font-face rules
  Satoshi 400/500/700   -> HTTP 200 font-face rules

Contrast (node script):
  #D1D4DC/#131722 12.07 | #8E93A3/#131722 5.84 | #FFFFFF/#2962FF 4.90
  #22AB94/#131722 6.24 | #F23645/#131722 4.59 | #FF6B6B/#1E222D 5.72

Browser demo pass (2026-12-16, headless Chrome 159, 1440x900):
  TradingView chart loaded unauthenticated; computed vars --color-tv-blue-500 #2962ff,
  up #22ab94, down #f23645, dark hues #131722/#1e222d99; no H1/H2 (a11y gap avoided).
  Grafana Play: H1 "Welcome to Grafana Play" after an H2 (violation avoided);
  320px sidebar, 48px topbar, Sign in, dark #040608/#111419 surfaces.
  demo.metabase.com ERR_NAME_NOT_RESOLVED; superset.apache.org docs only (no live demo).

Logo render: reversed logo + icon visible in browser login screenshot
  tools/browser/artifacts/corbi-login.png (observed 2026-12-16).
```

## Decisions and blockers

- Decisions: palette reconciled to live TradingView vars (#22AB94/#F23645);
  muted text/links AA-adjusted; logo mark = three ascending candlesticks forming
  a wing; Fontshare Clash Display + Satoshi chosen under user authorization.
- Blockers: none.

## Next

- M2 — Bun workspace scaffold.
