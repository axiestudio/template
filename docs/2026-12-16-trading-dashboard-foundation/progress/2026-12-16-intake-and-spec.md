# 2026-12-16 — intake, spec, brand kit, research

| Field | Value |
| --- | --- |
| Milestone | M1 — Founding docs, brand kit, SVG skill + logo assets, compare/contrast + decision records |
| Spec refs | §2, §4, §8.2, §10, REQ-1/2/10/11 |
| Status after this entry | in-progress |
| Index | [`00-index.md`](00-index.md) |

## Done

- Read the cascading prompt (`AGENTS.md`, skills, `docs/lint-policy.md`,
  `tools/README.md`, layer READMEs, browser tool README).
- Verified repo gate green at intake: `npm run check` → structure OK, 0
  warnings/0 errors (19 files), 98/98 lint-plugin tests pass.
- Installed Bun 1.4.5 globally (`npm install -g bun@latest`).
- Launched three research sub-agents: latest stack versions/docs, live
  compare/contrast pipeline run, repo hard constraints.
- Refreshed live pipeline reports with `--source curated --limit 10`
  (dashboard report generated 2026-12-16T15:12:21Z; UI-behavior report
  2026-12-16T15:12:44Z; N=10 each, no quota errors).
- Recorded brand intake answers: app name Corbi, SVG skill + SVG logo,
  TradingView design direction, Fontshare fonts (agent picks: Clash Display +
  Satoshi, verified HTTP 200 on api.fontshare.com), login-only RBAC env-centric
  auth, no sign-up, 90/10 charts|selector grid, TradingView web components.
- Created staff-engineer folder, `request.md` (verbatim), `spec.md`,
  `compare-contrast.md`, 6 decision records, brand kit, SVG skill, and 4 Corbi
  SVG logo variants.
- Computed WCAG AA contrast ratios for the TradingView-derived palette; adjusted
  dark muted text to `#8E93A3` (5.84:1) and dark links to `#6B94FF` (6.23:1).

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-trading-dashboard-foundation/request.md` | created — verbatim request + metadata |
| `docs/2026-12-16-trading-dashboard-foundation/spec.md` | created — implementation-ready spec |
| `docs/2026-12-16-trading-dashboard-foundation/compare-contrast.md` | created — UI/behavior/API compare/contrast |
| `docs/2026-12-16-trading-dashboard-foundation/decisions/*.md` | created — 6 decision records |
| `docs/2026-12-16-trading-dashboard-foundation/progress/00-index.md` | created — milestone board |
| `docs/2026-12-16-trading-dashboard-foundation/progress/2026-12-16-intake-and-spec.md` | created — this entry |
| `docs/brand/brand-kit.md` | created — colors, fonts, logo, tokens |
| `docs/brand/assets/corbi-{icon,logo,logo-reversed,logo-mono}.svg` | created — logo variants |
| `.agents/skills/svg/{SKILL.md,references/svg-checklist.md,templates/logo.svg}` | created — local SVG skill |
| `tools/reports/2026-12-16-{dashboard,ui-behavior}-benchmark.{md,json}` | refreshed — live N=10 reports |

## Verification

```text
npm run check (intake)
  Structure OK: no apps/ directory. Application code stays under app/.
  oxlint: Found 0 warnings and 0 errors. Finished in 284ms on 19 files
  tests 98 | pass 98 | fail 0

npm install -g bun@latest && bun --version
  added 2 packages in 7s
  1.4.5

TradingView widget loader check (curl):
  200 text/javascript https://widgets.tradingview-widget.com/w/en/tv-advanced-chart.js
  200 text/javascript https://widgets.tradingview-widget.com/w/en/tv-mini-chart.js
  200 text/javascript https://widgets.tradingview-widget.com/w/en/tv-ticker-tape.js

Fontshare API check (web_fetch):
  200 Satoshi 400/500/700 font-face rules
  200 Clash Display 600/700 font-face rules

WCAG contrast (node script):
  #D1D4DC on #131722 = 12.07 | #8E93A3 on #131722 = 5.84
  #FFFFFF on #2962FF = 4.90 | #6B94FF on #131722 = 6.23
  #26A69A on #131722 = 5.97 | #EF5350 on #131722 = 5.13
```

## Decisions and blockers

- Decisions: RBAC replaces ABAC (user); TradingView dark-first palette + AA
  adjustment; Fontshare Clash Display + Satoshi; Bun 1.4.5 workspaces; 90/10
  chart|selector grid; lightweight-charts 5.4.0 + TradingView web component
  tabs; shadcn + Stealth UI policy. Logged in spec §15 + decision records.
- Blockers: none. Browser demo pass for compare/contrast is running; M1 closes
  once those observations are recorded and logos are rendered.

## Next

- Record dated browser observations in `compare-contrast.md`, render logo SVGs,
  mark M1 `done-verified`, then start M2 (Bun workspace scaffold).
