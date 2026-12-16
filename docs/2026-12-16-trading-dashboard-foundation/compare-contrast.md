# Compare/contrast — Corbi login + dashboard shell + API

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Surface | Login page, authenticated app shell, Market Dashboard (90/10 chart\|selector), Settings, Users (RBAC), REST API |
| Dashboard report | `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10, generated 2026-12-16T15:12:21Z) |
| Behavior report | `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10, generated 2026-12-16T15:12:44Z) |
| Brand kit | `docs/brand/brand-kit.md` (Step 0 checked: yes — user answered name/colors/fonts/tone) |
| Demo pass | 2026-12-16, headless Chrome 159 via `tools/browser/` (same canonical session, cleaned up): TradingView chart, Grafana Play (home, dashboards, dashboard), Metabase marketing, Superset docs |
| Reviewer | staff-engineer agent + research sub-agents |

Evidence classes: `default` (≥50% live adoption) · `common` (25–49%) ·
`deviation` (<25% or unmeasured — decision record required) · `hard`
(Corbi hard constraint + reason) · `manual` (dated live-demo observation,
no pipeline frequency). Offline synthetic samples are never evidence.

## UI patterns

| Reference product | Pattern observed (layout / color / type / components / states) | Report row / adoption or demo date | Class | Corbi adopts | Corbi differs (+ why) |
| --- | --- | --- | --- | --- | --- |
| Grafana / Metabase / Superset | Left sidebar navigation + top bar shell + dedicated auth page + settings + dashboard route | Dashboard report N=10: sidebar 10/10, topbar 10/10, auth pages 10/10, settings 7/10, dashboard route 6/10 | `default` | Sidebar (Dashboard/Settings/Users) + topbar (page title, role badge, user menu) + `/login` + `/settings` + `/dashboard` | 90/10 chart\|selector grid is user-stated (`hard`), record 05 |
| Grafana Play | 320px sidebar, 48px topbar with breadcrumbs/search, Sign in visible for anonymous; dark `#040608` body, `#111419` surfaces, `#c9ced4` text, 14px Inter | manual — 2026-12-16 demo | `manual` | Shell proportions adapted: compact ~220px sidebar, 44px topbar; dark surfaces from brand kit | Corbi uses TradingView palette (`#131722`/`#1E222D`) + Clash Display/Satoshi, not Grafana's Inter/colors |
| TradingView chart | 38px topbar, 56px left rail, canvas chart pane with right watchlist (~346px), OHLC legend, volume, date-range tabs, grouped watchlist rows, 14px base with 10–13px labels, blue `#2962ff`, up `#22ab94`, down `#f23645`, `#131722` dark hues in vars | manual — 2026-12-16 demo (`screenshot` + computed CSS vars) | `manual` | Chart-first dark workspace, grouped symbol rail with compact ~30px rows and semantic up/down text, tabular numerals for quotes, date-range/interval controls in chart header | Corbi chart:selector split is 90/10 (user-stated) rather than TradingView's inverse; Corbi has one H1 and accessible headings (TradingView chart page has 0 headings — a11y gap avoided) |
| TradingView chart (a11y) | `outline` found no H1/H2 (canvas app) | manual — 2026-12-16 demo | `hard` (avoid) | Corbi enforces one H1 per view + ordered outline | — |
| Metabase marketing | Light marketing site (`#fff`, Lato, `#509EE3` CTA); demo host unreachable | manual — 2026-12-16 demo | `manual` | No marketing chrome inside the app; dashboard is product UI only | Corbi has no marketing hero/essay copy (`hard` anti-slop) |
| Superset docs | Dark teal hero `#173036`/`#0d5262`, teal accent `#20a7c9`, Roboto; no live demo link found | manual — 2026-12-16 demo | `manual` | No direct visual copy; dashboard patterns echoed via report (filter bar, KPI cards) | Corbi uses its own brand kit |
| All | Chart libraries: Visx 3/10, ECharts 4/10, D3 4/10 — no majority | Dashboard report N=10 | `common` | TradingView lightweight-charts 5.4.0 + `<tv-advanced-chart>` web component | User-stated library choice; decision record 01 |
| All | UI libraries: Ant 2/10, MUI 2/10, shadcn 2/10, Mantine 1/10, Radix 1/10, Bootstrap 1/10 — no majority | Dashboard report N=10 | `hard` (Corbi policy) | shadcn/ui base + Stealth UI complex components | Repo lint policy + user request; decision record 03 |
| All | Design token / theme system | Behavior report N=10: 10/10 (100%) | `default` | Brand tokens in `src/styles.css` mapped to Tailwind v4 + component vars + `--tv-widget-*` tokens | Values from TradingView-inspired brand kit |

## Behavior patterns (Laws of UX)

Detailed rows: this table plus the states table below. All URLs at lawsofux.com.

| Law (URL) | Behavior observed | Reference products | Report adoption | Class | Corbi adopts / differs + why |
| --- | --- | --- | --- | --- | --- |
| Doherty Threshold — https://lawsofux.com/doherty-threshold/ | Spinner / busy indicators for async work | Grafana, Metabase, Superset + others | 10/10 (100%) | `default` | Immediate busy state on login, session check, instruments/users queries; skeletons matching panel shapes |
| Doherty Threshold | Skeleton loading placeholders | Grafana, Metabase, Superset | 9/10 (90%) | `default` | Chart panel + selector + users table skeletons while loading |
| Doherty Threshold | Motion with reduced-motion awareness | Grafana, Metabase, react-admin | 5/10 (50%) | `default` | Short 150–200ms transitions; `prefers-reduced-motion` disables them |
| Peak-End Rule — https://lawsofux.com/peak-end-rule/ | Inline field-level validation and errors | Grafana, Metabase, Superset | 10/10 (100%) | `default` | Login and role update validate inline; API 400 surfaced near the field/action |
| Peak-End Rule | Toast / snackbar confirmation | Grafana, Superset, Metabase, Refine/ToolJet | 7/10 (70%) | `default` | Toast on role update and sign-out outcome |
| Peak-End Rule | Guided empty states with next action | Grafana, Superset, Metabase | 9/10 (90%) | `default` | Empty selector search result ("No symbols match" + Clear action) |
| Peak-End Rule | Undo affordance for reversible actions | Metabase, Superset | 2/10 (20%) | `deviation` | Not built in v1 (no destructive reversible data edits; role change is confirmed and toast-reported) |
| Mental Model — https://lawsofux.com/mental-model/ | Confirmation dialog for destructive actions | Grafana, Superset, Metabase | 9/10 (90%) | `default` | Confirmation before changing a user's role; sign-out is a menu action |
| Hick's Law — https://lawsofux.com/hicks-law/ | Searchable typeahead / combobox selects + overflow menu for secondary actions | Grafana, Metabase, Superset | 10/10 (100%) searchable; 9/10 (90%) overflow | `default` | Symbol selector has visible search; user menu holds secondary actions (Settings, Sign out) |
| Hick's Law | Command palette / quick switcher | Grafana, Metabase, Refine, ToolJet, Budibase | 5/10 (50%) | `default` | Deferred: not load-bearing for one dashboard view; listed as manual gap/next iteration |
| Choice Overload — https://lawsofux.com/choice-overload/ | Visible filter/search controls + progressive disclosure | Grafana, Metabase, Superset | 10/10 (100%) visible filters; 8/10 (80%) disclosure | `default` | Selector search + category-grouped rows; no hidden filter menus |
| Miller's Law — https://lawsofux.com/millers-law/ | Tabs / segmented views to chunk related content | Grafana, Metabase, Superset | 9/10 (90%) | `default` | Chart panel tabs: TradingView (Advanced) / Lightweight |
| Von Restorff Effect — https://lawsofux.com/von-restorff-effect/ | Semantic status badges / pills | Grafana, Superset, Metabase, Kibana | 9/10 (90%) | `default` | Role badges (admin/analyst/viewer) with semantic colors; active nav distinct |
| Selective Attention — https://lawsofux.com/selective-attention/ | Explicit focus management + visible focus states | Grafana, Metabase, Superset | 8/10 (80%) | `default` | `focus-visible` rings from brand primary; dialog focus managed by component primitives |
| Working Memory — https://lawsofux.com/working-memory/ | Tooltips / help text for unfamiliar controls | Grafana, Superset, others | 10/10 (100%) | `default` | Tooltips on icon-only controls and permission hints on Settings |
| Postel's Law — https://lawsofux.com/postels-law/ | Lenient input normalization | Superset | 1/3 (33%) in earlier sample; not in N=10 behavior table row (unmeasured at N=10) | `manual` | Email trimmed + lowercased on login; strict validation of passwords/roles |
| Parkinson's Law — https://lawsofux.com/parkinsons-law/ | Debounced inputs / autosave | Grafana, Metabase, Redash, Superset | 7/10 (70%) | `default` | Selector search debounced 150ms |
| Zeigarnik Effect — https://lawsofux.com/zeigarnik-effect/ | Onboarding checklist / product tour | Grafana, Metabase, Kibana, ToolJet | 8/10 (80%) | `default` | Not needed for single-admin foundation; no sign-up/onboarding flow (manual gap) |
| Jakob's Law — https://lawsofux.com/jakobs-law/ | Keyboard shortcuts for core actions | Grafana, Metabase, Superset | 9/10 (90%) | `default` | Basic focus order + Escape for menus/dialogs via primitives; global shortcut palette deferred |
| Jakob's Law | URL-synced view state | Superset | 1/10 (10%) | `deviation` | Deferred in v1 (recorded in spec decision log); symbol selection is local state |
| Aesthetic-Usability Effect — https://lawsofux.com/aesthetic-usability-effect/ | Design tokens / theme system | Grafana, Metabase, Superset | 10/10 (100%) | `default` | Brand tokens in `src/styles.css`, values traced to brand kit |
| Law of Common Region — https://lawsofux.com/law-of-common-region/ | Bounded card / panel containers | Grafana, Metabase, Superset | 9/10 (90%) | `default` | Chart panel, selector panel, settings cards use 1px border + surface role |

## API patterns

| Reference product | Convention observed (URLs / verbs / errors / pagination / auth) | Report row / adoption | Class | Corbi adopts | Corbi differs (+ why) |
| --- | --- | --- | --- | --- | --- |
| Grafana, Metabase, Superset, Redash, etc. | REST API style | Dashboard report N=10: REST 9/10 (90%) | `default` | REST JSON under `/api/*` | None |
| Grafana, Metabase, Superset, react-admin, etc. | Validation with Zod | Dashboard report N=10: Zod 5/10 (50%) | `default` | Zod 4.6.7 validates request bodies at the edge | None |
| Metabase, Superset, Kibana, Budibase | Stateless JWT / auth-session layer | Dashboard report N=10: auth/session layer 4/10, stateless JWT 4/10 (no majority) | `common` | BetterAuth 1.7.30 session cookies (httpOnly, SameSite=Lax) + admin-plugin RBAC | User chose BetterAuth + RBAC + env-centric login; decision record 04 |
| Sampled repos | One error envelope, predictable paths/verbs | jakobs-law audit checklist; dashboard API section | `common` | `{ error: { code, message } }`; `GET /api/me`, `GET /api/market/instruments`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role` | No GraphQL/gRPC in v1; REST only (90% default) |
| — | OpenAPI/Swagger contracts | Dashboard report N=10: 4/10 (40%) | `common` | Typed shared domain contracts (`@corbi/domain`) consumed by backend/frontend; OpenAPI spec deferred | Trade-off: typed TS contracts instead of a served OpenAPI doc for the foundation |

## Live product pass (dated 2026-12-16, headless Chrome 159, 1440×900)

| Reference product | URL | Flow exercised | What happened (observed) | Class | Corbi response |
| --- | --- | --- | --- | --- | --- |
| TradingView | `https://www.tradingview.com/chart/` | Load chart workspace, inspect DOM outline, computed vars, screenshot | Loads unauthenticated with cookie card; **no H1/H2 headings** (canvas app, 26 canvases); 38px topbar, 56px left drawing rail, chart pane ~968px, right watchlist ~346px, far-right rail 45px; vars: `--color-tv-blue-500 #2962ff`, hover `#1e53e5`, up `#22ab94`/`#089981`, down `#f23645`, dark hues `#131722`/`#1e222d99`; body 14px with 10–13px labels; Apple-system/Trebuchet font stack; OHLC legend, volume, date-range tabs (1D…All), grouped watchlist rows | `manual` | Adopt dark chart-first workspace, palette, compact dense rows, tabular numerals; enforce one H1 (a11y fix); 90/10 grid per user |
| Grafana Play | `https://play.grafana.org/` → Home / Dashboards / dashboard page | Load SPA (loading state), inspect outline, shell, colors, panel page | Landed on Grafana Play Home; headings start H2 "Santa Tracker" → **H1 "Welcome to Grafana Play"** (H2 before H1 — violation Corbi avoids); 320px sidebar, 48px topbar with Search + Sign in; dark body `#040608`, surfaces `#111419`, text `#c9ced4`, accent `#e7935a` active nav, 14px Inter; SPA shows "Loading ..." then panels (stat/timeseries/table/bargauge, SVG charts); Dashboard page has H2 panel titles (no repeated H1 after H1) | `manual` | Adopt sidebar+topbar+sign-in placement, loading state, panel grouping; Corbi starts with H1 (no H2-before-H1), brand palette, compact 220px sidebar |
| Metabase | `https://demo.metabase.com/` (failed) → `https://www.metabase.com/` | Demo host resolution, marketing site outline | `demo.metabase.com` ERR_NAME_NOT_RESOLVED; marketing site: H1 "Open source AI analytics you can verify", H2 sections, 64px header, light theme, CTA `#509EE3`, Lato; embedded dashboard mockup with KPI/stacked bar; no app shell | `manual` | No marketing layout in Corbi product; KPI/panel imagery not copied; note demo unavailable (gap) |
| Apache Superset | `https://superset.apache.org/` | Docs/marketing outline + search for live demo | No live demo link found; marketing/docs site has no H1 (H2 "Find your documentation" first), dark teal hero `#173036`/`#0d5262`, accent `#20a7c9`, Roboto; embedded dashboard screenshot with filter bar + KPI "Paid Customers 6.19k accounts" + map/donut | `manual` | Adopt visible filter/control bar above data (report 10/10) within the 10% selector; no marketing hero; note no live demo available (gap) |

## States and interactions covered

| State / moment | Law(s) applied | Cited report row or law URL | Decision |
| --- | --- | --- | --- |
| Loading / async | Doherty Threshold | behavior report spinners 10/10, skeletons 9/10; https://lawsofux.com/doherty-threshold/ | Spinner/skeleton on session, login submit, instruments, users; panel-shaped skeletons |
| Empty | Peak-End Rule | behavior report empty states 9/10; https://lawsofux.com/peak-end-rule/ | Selector "No symbols match" with Clear search action; empty users state |
| Error / validation | Peak-End Rule, Postel's Law | inline validation 10/10; https://lawsofux.com/peak-end-rule/ | Inline email/password errors; form alert for API failure with actionable message |
| Success / ending | Peak-End Rule, Von Restorff | toasts 7/10, semantic badges 9/10; https://lawsofux.com/von-restorff-effect/ | Toast on role update; role badges; active nav indicator |
| Destructive action | Mental Model, Peak-End Rule | confirmation dialogs 9/10; https://lawsofux.com/mental-model/ | Confirm dialog before role change; sign-out in user menu |
| Multi-step / onboarding | Goal-Gradient, Zeigarnik | wizards 7/10, onboarding 8/10 | No multi-step flow in v1 (login-only, single admin); gap listed |
| Keyboard / focus | Selective Attention, Working Memory | focus 8/10, tooltips 10/10; https://lawsofux.com/selective-attention/ | `focus-visible` rings; labels + tooltips; no keyboard traps; command palette deferred |
| Motion | Doherty Threshold | reduced-motion 5/10 (50%); https://lawsofux.com/doherty-threshold/ | 150–200ms hover/feedback; `prefers-reduced-motion: reduce` disables transitions |

## Visual rules touched (from `corbi-ui`)

| Rule | Class (measured / hard constraint) | Evidence or reason |
| --- | --- | --- |
| One H1 per view, H1→H2→H3 outline, no H2→H1 sandwich | `hard` | Screen-reader navigation/scanning/anti-slop; `corbi-ui/references/typography-hierarchy.md`; observed Grafana/TradingView/Superset violations avoided |
| Product UI, not report/whiteboard (no hero prose, banners, essays) | `hard` | `corbi-ui` rule 10; copy = labels, values, states, actions |
| Brand colors/fonts/logo trace to brand kit | `hard` | `docs/brand/brand-kit.md` (TradingView-inspired palette, AA-verified; Clash Display + Satoshi; Corbi SVG logo) |
| Density, panel radius, tabular numerals | `manual` | 2026-12-16 TradingView/Grafana demo: 14px base, 10–13px labels, compact 28–32px rows, tabular numerals for quotes; recorded in brand kit |
| shadcn/ui + Stealth UI only via `@/components/ui/*` | `hard` | `docs/lint-policy.md` `corbi/ui-library-policy` + user request |
| 90% charts / 10% selector grid | `hard` (user) | User: "grid 2:1 = 90 \| 10 = charts \| selector!"; decision record 05 |
| Login-only, no sign-up; env-seeded admin | `hard` (user) | User: ".env centric. no sign up!"; decision record 04 |

## Heading outlines for these surfaces (TOC test)

```text
Login:          H1 Sign in to Corbi
Dashboard:      H1 Market Dashboard
                ├── H2 Chart
                └── H2 Symbols
Settings:       H1 Settings
                ├── H2 Profile
                └── H2 Session
Users:          H1 Users
                └── H2 Directory
Access denied:  H1 Access denied
```

All outlines pass: exactly one H1, no level skips, no H2 before H1, no repeated
decorative headings. Panels use their section H2 (top-level peer sections under
the page H1); chart figure carries `aria-label`.

## Verdict

- **Reports read:** `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10),
  `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10).
- **Measured defaults adopted:** sidebar 10/10, topbar 10/10, auth page 10/10,
  settings 7/10, dashboard route 6/10, REST 9/10, Zod 5/10, spinners 10/10,
  skeletons 9/10, inline validation 10/10, visible filters 10/10, searchable
  typeahead 10/10, tooltips 10/10, tabs 9/10, overflow menus 9/10, confirmation
  dialogs 9/10, semantic badges 9/10, bounded panels 9/10, empty states 9/10,
  focus 8/10, progressive disclosure 8/10, toasts 7/10, debounced input 7/10,
  motion 5/10, command palette 5/10 (deferred).
- **Common preferences adopted:** session JWT/cookie auth (8/10 combined) with
  BetterAuth + RBAC; OpenAPI deferred in favor of typed shared contracts
  (trade-off stated).
- **Hard constraints applied:** one H1/outline, anti-slop product UI, brand
  kit, shadcn + Stealth UI only, 90/10 chart|selector grid, login-only env-seeded
  admin (no sign-up), no comments/fallbacks/backward compat, no `apps/`.
- **Manual audit findings (dated 2026-12-16):** TradingView palette/heights/
  density; Grafana shell/sign-in/loading; Metabase demo host unreachable;
  Superset docs only (no live demo).
- **Deviations (decision records):**
  [`01-lightweight-charts-and-tradingview.md`](decisions/01-lightweight-charts-and-tradingview.md),
  [`02-tanstack-query-state.md`](decisions/02-tanstack-query-state.md),
  [`03-ui-library-shadcn-stealth.md`](decisions/03-ui-library-shadcn-stealth.md),
  [`04-login-only-no-signup.md`](decisions/04-login-only-no-signup.md),
  [`05-chart-selector-grid-90-10.md`](decisions/05-chart-selector-grid-90-10.md),
  [`06-tradingview-dark-palette.md`](decisions/06-tradingview-dark-palette.md).
- **Manual-audit gaps not yet verified:** command palette/keyboard shortcuts
  (deferred), onboarding checklist (no onboarding flow), URL-synced state
  (deferred), Doherty <400ms runtime timing (measure after build in M8),
  Metabase/Superset live app shells (demo hosts unavailable).
