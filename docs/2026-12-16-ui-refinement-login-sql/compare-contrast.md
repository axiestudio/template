# Compare/contrast — Corbi UI refinement (2:1 dashboard, login, shell, auto-login)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Surfaces | Login, `/auto-login`, App shell, Market Dashboard (2:1 chart \| selector), Settings, Users |
| Dashboard report | `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10, generated 2026-12-16T15:12:21Z) |
| Behavior report | `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10, generated 2026-12-16T15:12:44Z) |
| Brand kit | `docs/brand/brand-kit.md` |
| Foundation evidence | `docs/2026-12-16-trading-dashboard-foundation/compare-contrast.md` (dated demo pass 2026-12-16) |
| Reviewer | staff-engineer main agent + subagents (dashboard / shell+auth) |

Evidence classes: `default` (≥50% live adoption) · `common` (25–49%) ·
`deviation` (<25% or unmeasured — decision record required) · `hard`
(Corbi hard constraint + reason) · `manual` (dated live-demo observation).

## UI patterns

| Reference product | Pattern observed | Report row / demo date | Class | Corbi adopts | Corbi differs (+ why) |
| --- | --- | --- | --- | --- | --- |
| TradingView chart (manual 2026-12-16) | Chart-first dark workspace, left nav rail, compact header controls, OHLC legend, volume, grouped symbol watchlist with price/change columns, tabular numerals, blue `#2962ff`, up `#22ab94`, down `#f23645`, `#131722` canvas + `#1e222d` surfaces | manual — 2026-12-16 demo (foundation compare/contrast) | `manual` | Full-height chart canvas, symbol header quote, interval pills (5m/15m/1H/4H/1D/1W), watchlist rows with ticker + label + price + signed change, dark palette tokens | TradingView has no H1 (a11y gap avoided) and inverse chart:watchlist proportions (~74/26); Corbi uses user-stated 2:1 and one H1/ordered outline |
| TradingView web components docs (2026-12-16) | `<tv-advanced-chart>` + `<tv-ticker-tape>` custom elements; live attribute updates; CSS token theming (`--tv-widget-*`); placeholder children until upgrade | vendored docs `docs/traidingview/` + loader inspection 2026-12-16 | `hard` (user) | `<tv-advanced-chart symbol interval theme>` in Advanced tab; `<tv-ticker-tape>` compact strip; CSS tokens in `.tv-widget-scope`; placeholder loading text | Corbi keeps lightweight-charts as a local second tab (library choice decision 01) |
| TradingView chart (manual 2026-12-16, headless Chrome 159, 1264x720) | Chart-first workspace: chart pane ~690px vs watchlist ~370px (~1.9:1, supports literal 2:1); watchlist columns Symbol/Last/Chg/Chg% with grouped INDICES/STOCKS rows and outlined selected row; interval pill "D"; computed vars `--color-tv-blue-500 #2962ff`, `--color-minty-green-400 #22ab94`, `--color-ripe-red-500 #f23645`; body 14px. Heading outline tool: "No headings found" (a11y gap Corbi avoids). Screenshot verified: `tools/browser/artifacts/tradingview-reference-2026-12-16.png` | manual — 2026-12-16 demo, subagent pass reported by `Trading Dashboard UI`, screenshot re-checked by `corbi-9e88` | `manual` | 2:1 chart \| selector grid, watchlist-style selector rows with price + signed change %, interval control, same blue/up/down palette | TradingView exposes no H1/outline; Corbi keeps one H1 + ordered outline |
| Grafana Play / Metabase / Superset (manual 2026-12-16) | Left sidebar + topbar shell, dedicated auth page, settings page, dashboard route, bounded panels (1px border), visible filters search controls | dashboard report N=10: sidebar 10/10, topbar 10/10, auth pages 10/10, settings 7/10, dashboard route 6/10; behavior report visible filters 10/10 | `default` | Same shell + routes; selector search visible; settings/users page containers | Corbi uses its TradingView-style 2:1 workspace and brand tokens |
| All sampled dashboards | Design token / theme system | behavior report N=10: 10/10 (100%) Aesthetic-Usability | `default` | All colors/spacing from `styles.css` brand tokens; no raw hex in components | — |
| All sampled dashboards | Chart libraries (Visx/ECharts/D3 common, no majority) | dashboard report N=10: ECharts 4/10, D3 4/10, Visx 3/10 | `common` | TradingView web components + lightweight-charts v5 (unchanged) | Library choice recorded in foundation decision 01 |
| All sampled dashboards | UI library: no majority (shadcn 2/10) | dashboard report N=10 | `hard` (Corbi policy) | shadcn/ui base + Stealth UI (`spinner`, `skeleton`, `empty-state`) via `@/components/ui/*` | Repo lint policy |

## Behavior patterns (Laws of UX)

| Law (URL) | Behavior | Adoption | Class | Corbi adopts |
| --- | --- | --- | --- | --- |
| Doherty Threshold — https://lawsofux.com/doherty-threshold/ | Spinners / busy states; skeletons; reduced-motion-aware transitions | 10/10 spinners; 9/10 skeletons; 5/10 motion | `default` | Login/auto-login busy spinner; dashboard 2:1 skeletons; skeleton for users; 150–200 ms transitions; reduced-motion global CSS |
| Peak-End Rule — https://lawsofux.com/peak-end-rule/ | Inline field validation; toast confirmation; guided empty states | 10/10 inline validation; 7/10 toasts; 9/10 empty states | `default` | Login inline errors + alert; role-change toast; selector/users empty states with Clear search action |
| Hick's Law — https://lawsofux.com/hicks-law/ | Searchable typeahead / combobox; overflow menu for secondary actions | 10/10 searchable; 9/10 overflow | `default` | Symbol search with debounce + clear; user menu holds Settings + Sign out |
| Choice Overload — https://lawsofux.com/choice-overload/ | Visible filter/search controls; progressive disclosure | 10/10 visible filters; 8/10 disclosure | `default` | Symbol search; Users directory filter; grouped selector categories |
| Miller's Law — https://lawsofux.com/millers-law/ | Tabs / segmented views | 9/10 | `default` | Chart view tabs (Advanced / Lightweight) + interval segmented control |
| Von Restorff Effect — https://lawsofux.com/von-restorff-effect/ | Semantic status badges / pills | 9/10 | `default` | Role badges; active nav item; active symbol row; up/down change colors with sign + icon (not color-only) |
| Selective Attention — https://lawsofux.com/selective-attention/ | Focus management + visible focus states | 8/10 | `default` | `focus-visible` rings on all controls; dialog focus via primitives |
| Working Memory — https://lawsofux.com/working-memory/ | Tooltips / help text | 10/10 | `default` | Tooltips on icon-only mobile nav and password toggle; titles/aria-labels |
| Parkinson's Law — https://lawsofux.com/parkinsons-law/ | Debounced inputs | 7/10 | `default` | Symbol search and users search debounced 120 ms |
| Mental Model — https://lawsofux.com/mental-model/ | Confirmation dialog for destructive actions | 9/10 | `default` | Role-change confirmation dialog (unchanged) |
| Postel's Law — https://lawsofux.com/postels-law/ | Lenient input normalization | 2/10 (`manual`) | `manual` | Login email trimmed + lowercased; search trimmed + case-insensitive |
| Law of Common Region — https://lawsofux.com/law-of-common-region/ | Bounded card / panel containers | 9/10 | `default` | Chart panel, selector panel, settings cards, users card with 1px border |

## API patterns

| Convention | Adoption | Class | Corbi |
| --- | --- | --- | --- |
| REST JSON under `/api/*`; one error envelope `{ error: { code, message } }` | REST 9/10 (90%) | `default` | Existing endpoints unchanged; new `POST /api/dev/auto-login` uses the same envelope for 403/500 |
| Zod validation at request edge | 5/10 (50%) | `default` | Existing role update unchanged; auto-login takes no body |
| Session cookies + RBAC | auth/session layer 4/10, stateless JWT 4/10 | `common` | BetterAuth cookie session + admin role unchanged; auto-login returns the same BetterAuth session cookie |
| Auth pages (login-only, env-seeded admin) | auth pages 10/10 | `hard` (user, login-only) | `/login` form + new dev `/auto-login` route guarded by `AUTO_LOGIN_ENABLED`; no sign-up |

## States and interactions covered

| State | Law(s) | Corbi |
| --- | --- | --- |
| Loading | Doherty Threshold | Dashboard 2:1 skeleton (chart + selector rows), login/auto-login spinner, users skeleton, chart placeholder inside `<tv-advanced-chart>` / `<tv-ticker-tape>` |
| Empty | Peak-End Rule | Symbols "No symbols match" + Clear search; Users "No users match" + Clear search; Users empty directory |
| Error | Peak-End Rule | Login inline errors + form alert; auto-login disabled/failed view with link to `/login`; instruments error empty state + Retry; role update toast error |
| Success | Peak-End Rule / Von Restorff | Toast on sign-in, role update, sign-out; semantic role badges; signed change with sign + arrow |
| Destructive | Mental Model | Role change confirmation dialog; sign-out in user menu |
| Keyboard / focus | Selective Attention / Working Memory | Focus rings, Escape closes menus/dialogs via primitives, tooltips on icon-only controls |
| Motion | Doherty Threshold | 150 ms transitions; `prefers-reduced-motion` disables animations/transitions globally (stealth.css) |

## Visual rules touched (from `corbi-ui`)

| Rule | Class | Evidence / reason |
| --- | --- | --- |
| One H1 per view; ordered H1→H2→H3 outline; no whiteboard/essay copy | `hard` | `corbi-ui` typography-hierarchy; product UI copy is labels/values/states/actions |
| Brand colors/fonts/logo from brand kit; flat surfaces, 1px borders, no gradients | `hard` | `docs/brand/brand-kit.md`; tokens in `app/frontend/src/styles.css` |
| shadcn + Stealth UI only via `@/components/ui/*` | `hard` | `docs/lint-policy.md` `corbi/ui-library-policy` |
| 2:1 charts \| selector desktop grid, stacked below `lg` | `hard` (user) | User: "2:1 grid design charts \| selector!" — decision record 01 (supersedes 90/10) |
| TradingView web components (`<tv-advanced-chart>`, `<tv-ticker-tape>`) | `hard` (user) | User: "we want the traiding view web component!"; docs/traidingview |
| Dense data rows, tabular numerals, compact chrome | `manual` | 2026-12-16 TradingView/Grafana demo observations in foundation compare/contrast + brand kit house style |
| Visible search filters on selector and users directory | `default` | behavior report: visible filters 10/10; searchable combobox 10/10 |

## Verdict

- Reports read: `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10),
  `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10); plus dated
  2026-12-16 TradingView/Grafana Play demo observations and TradingView
  web-component loader inspection on 2026-12-16.
- Measured defaults adopted: sidebar/topbar/auth/settings/dashboard routes,
  visible filters, searchable combobox, overflow menu, tabs, skeletons,
  spinners, inline validation, toasts, empty states, confirmation dialog,
  semantic badges, bounded panels, focus states, tooltips, debounced inputs,
  reduced-motion handling, design tokens.
- Hard constraints applied: one H1/outline, anti-slop product UI, brand kit,
  shadcn + Stealth UI only, 2:1 grid (user), TradingView web component (user),
  login-only env-seeded admin, no comments/fallbacks/backward-compat/`apps/`.
- Deviations/decisions: `decisions/01-chart-selector-grid-2-1.md`,
  `decisions/02-dev-auto-login.md`.
