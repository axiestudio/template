# Compare/contrast — Dashboard UI improvement

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Surface | Dashboard workspace (2:1 chart \| watchlist), ticker strip, app shell, login, settings, users, `/auto-login` |
| Dashboard report | `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10, generated 2026-12-16T15:12:21Z) |
| Behavior report | `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10, generated 2026-12-16T15:12:44Z) |
| Brand kit | `docs/brand/brand-kit.md` (Step 0 checked: yes) |
| Prior compare/contrast | `docs/2026-12-16-ui-refinement-login-sql/compare-contrast.md`, `docs/2026-12-16-trading-dashboard-foundation/compare-contrast.md` |
| Dated demo pass | 2026-12-16 — TradingView chart workspace, Grafana Play, Metabase, Superset (later session; screenshots in `tools/browser/artifacts/`) |
| Baseline browser evidence | `tools/browser/artifacts/ui-before-dashboard.png`, `ui-before-dashboard-2.png` (2026-12-16, measure: chart 949 px \| selector 239 px, selector 99 px tall clipped) |

Evidence classes: `default` (≥50% live adoption) · `common` (25–49%) ·
`deviation` (<25% or unmeasured — decision record) · `hard` (Corbi
constraint + reason) · `manual` (dated live-demo observation, no
pipeline frequency). Offline samples are never evidence.

## UI patterns

| Reference product | Pattern observed | Report row / demo date | Class | Corbi adopts | Corbi differs (+ why) |
| --- | --- | --- | --- | --- | --- |
| Grafana Play / Metabase / Superset (demo 2026-12-16) | Left sidebar + topbar shell, breadcrumb/page context in the topbar, bounded panels separated by 1px borders, dense content, global controls above the data | dashboard report N=10: left sidebar 10/10, topbar 10/10, dashboard route 6/10; behavior report: bounded panels 9/10 (`Law of Common Region` https://lawsofux.com/law-of-common-region/) | `default` | Shell with 216 px sidebar, 48 px topbar carrying the current page label, 1px bordered surfaces, compact gaps (12 px) | Corbi uses its own Fontshare type (Clash Display + Satoshi) and TradingView palette per brand kit (`hard`) |
| TradingView chart workspace (demo 2026-12-16) | Symbol header with ticker, exchange, last price and signed change; interval pills at the top of the chart; full-bleed chart canvas; watchlist rows with ticker/label/last/change columns and tabular numerals; compact 12–14 px UI labels | manual 2026-12-16 (TradingView dark workspace + `tradingview-reference-2026-12-16.png`) | `manual` | Chart header carries symbol + quote + change badge; interval segmented control 5m/15m/1H/4H/1D/1W; watchlist rows show ticker, label, price, signed change %; `font-variant-numeric: tabular-nums` on values | Corbi keeps one H1 per view (TradingView has none — `hard` a11y constraint) and the user-required 2:1 charts \| selector split |
| All sampled dashboards | Search/filter control visible above the data it narrows | behavior report N=10: visible filter/search 10/10 (`Choice Overload` https://lawsofux.com/choice-overload/); searchable typeahead 10/10 (`Hick's Law` https://lawsofux.com/hicks-law/) | `default` | Symbols search sits above the list with debounce (120 ms) and a visible clear button; Users directory gets the same search + clear | — |
| All sampled dashboards | Tabs/segmented views chunk peer content | behavior report N=10: tabs/segmented 9/10 (`Miller's Law` https://lawsofux.com/millers-law/) | `default` | Chart view tabs (Advanced / Lightweight) with a single clear active state; interval segmented control | — |
| All sampled dashboards | Semantic status badges/pills; change values never color-only | behavior report N=10: semantic badges 9/10 (`Von Restorff Effect` https://lawsofux.com/von-restorff-effect/) | `default` | Signed change badges/pills carry an arrow icon + explicit `+`/`-` sign with `up`/`down` brand tokens | — |
| Grafana / Metabase (demo 2026-12-16) | Top-of-page market/context strip (tape/watchlist) on dashboard surface | manual 2026-12-16 TradingView ticker tape demo; `tv-ticker-tape` rendering gap recorded in decision 01 | `manual` | Compact market snapshot strip above the 2:1 grid (4 symbols: ticker, price, signed change %) | Local deterministic quotes instead of `<tv-ticker-tape>` (decision 01) |
| All sampled dashboards | Design tokens/theme system, flat surfaces, no gradients | behavior report N=10: 10/10 (`Aesthetic-Usability Effect` https://lawsofux.com/aesthetic-usability-effect/); brand kit | `hard` | All colors/fonts from `app/frontend/src/styles.css` tokens tracing to `docs/brand/brand-kit.md` | — |
| All sampled dashboards | One H1 per view, ordered outline, no whiteboard/report copy | `corbi-ui` typography rules 1–10 (`hard`) | `hard` | Dashboard: H1 Market Dashboard → H2 Chart, H2 Symbols → H3 category groups; login H1; settings/users unchanged | — |

## Behavior patterns (Laws of UX)

| Law (URL) | Behavior observed | Reference products | Report adoption / demo date | Class | Corbi adopts / differs + why |
| --- | --- | --- | --- | --- | --- |
| Doherty Threshold — https://lawsofux.com/doherty-threshold/ | Skeletons matching the layout, spinners for async work, reduced-motion-aware transitions | Grafana, Metabase, Superset | behavior report N=10: skeletons 9/10, spinners 10/10, motion 5/10 | `default` | Dashboard skeleton mirrors header + tape + 2:1 grid (chart + list rows); `/auto-login` spinner; chart placeholder while the widget mounts |
| Peak-End Rule — https://lawsofux.com/peak-end-rule/ | Inline validation, toasts, guided empty states with one next action | Grafana, Metabase, Superset, Redash | N=10: inline validation 10/10, empty states 9/10, toasts 7/10 | `default` | Symbols/Users empty state with Clear search; login inline errors + alert; role-change toast; sign-in/sign-out toasts |
| Hick's Law — https://lawsofux.com/hicks-law/ | Searchable typeahead/combobox; overflow menu for secondary actions; quick switcher | Grafana (`downshift`, `kbar`), Metabase, Superset | N=10: searchable 10/10, overflow 9/10, command palette 5/10 | `default` | Symbols search; dashboard symbol quick switcher (Ctrl/Cmd+K); user menu overflow (Settings, Sign out) |
| Jakob's Law — https://lawsofux.com/jakobs-law/ | Keyboard shortcuts for core actions | Grafana, Metabase, Superset, Redash | N=10: keyboard shortcuts 9/10 | `default` | Ctrl/Cmd+K opens the symbol switcher; `/` focuses symbol search |
| Choice Overload — https://lawsofux.com/choice-overload/ | Visible filters/search, progressive disclosure | Grafana, Metabase, Superset | N=10: visible filters 10/10, disclosure 8/10 | `default` | Symbols search + category groups collapse the 15-instrument choice; Users directory filter |
| Selective Attention — https://lawsofux.com/selective-attention/ | Explicit focus management and visible focus states | Grafana, Metabase, Superset | N=10: 8/10 | `default` | `focus-visible` rings on all controls; quick switcher autofocus + Escape close (dialog primitive) |
| Working Memory — https://lawsofux.com/working-memory/ | Tooltips/help text for unfamiliar controls | Grafana, Metabase, Superset, Redash | N=10: 10/10 | `default` | Tooltips on mobile icon nav, password toggle, interval buttons (title + aria-label) |
| Parkinson's Law — https://lawsofux.com/parkinsons-law/ | Debounced inputs | Grafana, Metabase, Superset | N=10: 7/10 | `default` | Symbol search and Users filter debounced 120 ms |
| Mental Model — https://lawsofux.com/mental-model/ | Confirmation dialog for destructive actions | Grafana, Superset, Kibana, react-admin | N=10: 9/10 | `default` | Role change confirmation dialog (unchanged) |
| Von Restorff Effect — https://lawsofux.com/von-restorff-effect/ | Semantic status badges; one dominant active state | Grafana, Metabase, Superset, Kibana | N=10: 9/10 | `default` | Active nav item + active watchlist row tinted with primary; change badges semantic |
| Law of Common Region — https://lawsofux.com/law-of-common-region/ | Bounded panels group related content | Grafana, Metabase, Superset, Redash | N=10: 9/10 | `default` | Chart panel, Symbols panel, ticker strip, settings/users cards each bounded with 1px border |
| Postel's Law — https://lawsofux.com/postels-law/ | Lenient input normalization | Superset, Appsmith | N=10: 2/10 (`deviation`, decision record in prior initiative) | `manual` | Email trim/lowercase; search trim/case-insensitive (kept from prior work) |

## API patterns

| Convention | Adoption | Class | Corbi |
| --- | --- | --- | --- |
| REST JSON under `/api/*`, one error envelope `{ error: { code, message } }` | REST 9/10 (90%) | `default` | Unchanged; `/api/dev/auto-login` returns the same envelope (403 when disabled) |
| Auth pages (login-only, env-seeded admin) | 10/10 auth pages | `hard` (user: login-only) | `/login` + dev `/auto-login` route calling the env-gated endpoint; no sign-up |
| Session cookies + RBAC | auth/session 4/10, JWT 4/10 | `common` | BetterAuth cookie session + RBAC unchanged |

## Heading outline for this surface (TOC test)

```text
Login:      H1 Sign in to Corbi
Auto-login: H1 Signing in        (error: H1 Sign in failed)
Dashboard:  H1 Market Dashboard
            ├── H2 Chart
            └── H2 Symbols
                ├── H3 Stocks
                ├── H3 Crypto
                ├── H3 Forex
                └── H3 Futures
            (empty search: H3 No symbols match)
Settings:   H1 Settings
            ├── H2 Profile
            │   └── H3 Permissions
            └── H2 Session
Users:      H1 Users
            └── H2 Directory
```

No H2-before-H1, no second H1, no level skips, no repeated decorative
headings (`hard`, `corbi-ui/references/typography-hierarchy.md`).

## Verdict

- Reports read: `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10),
  `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10), plus dated
  2026-12-16 demo observations (TradingView, Grafana Play, Metabase,
  Superset) and a fresh browser baseline pass 2026-12-16.
- Measured defaults adopted: sidebar + topbar shell, bounded panels,
  tabs/segmented views, visible search + clear, searchable typeahead,
  overflow menu, quick switcher, keyboard shortcut, skeletons, spinners,
  semantic badges, tooltips, focus states, debounced inputs, empty states,
  toasts, confirmation dialog, design tokens.
- Common preferences adopted: `Keyboard shortcuts`/command palette are
  `default` (9/10, 5/10) — the quick switcher is scoped to symbols only to
  avoid inventing commands (Occam's razor; trade-off: no global navigation
  palette until more than one workspace view exists).
- Hard constraints applied: one H1 / ordered outline, product UI copy, brand
  kit palette + Fontshare type, shadcn + Stealth UI only, 2:1 grid (user),
  login-only auth, no comments/fallbacks.
- Deviations: decision record 01 (ticker strip local instead of
  `<tv-ticker-tape>`), decision record 02 (no URL-synced symbol/interval).
- Manual-audit gaps: Doherty <400 ms timing measured only as coarse
  synchronous render (no network wait in local quote rendering); onboarding
  checklist not implemented (no multi-step setup flow exists).
- Implemented notes (2026-12-16): Users directory filter + count badge
  added; `ChangeIndicator` adds a neutral flat state for 0.00% changes.
- Continuation addendum (message 2, 2026-12-16; verified in real Chrome
  headless): the peer M3/M4 pass landed `<tv-ticker-tape>` +
  `<tv-advanced-chart>` (both render in Chrome — decisions 04/05 supersede
  01/03). Added on top:
  - topbar global search trigger + Ctrl/Cmd+K symbol switcher from any
    route (Grafana/Metabase topbar search demo 2026-12-16; behavior report
    keyboard shortcuts 9/10, searchable typeahead 10/10, command palette
    5/10 — `default`);
  - view-aware chart header (local price only on the local chart view;
    TradingView tag on the widget view) — removes conflicting prices;
  - interval control is the only timeframe row (widget top toolbar hidden
    via `hide-top-toolbar`) — Miller's Law chunking, avoids duplicate
    controls (`default` tabs/segmented 9/10);
  - Symbols category chips + counts + keyboard Arrow/Home/End row
    navigation + scroll-into-view (`default` visible filters 10/10,
    tabs 9/10, keyboard shortcuts 9/10);
  - Local chart hovered OHLC legend overlay + per-symbol price precision
    (dated TradingView OHLC legend demo 2026-12-16, `manual`);
  - Settings `Shortcuts` card with `<kbd>` chips + `LOCAL` tooltip
    (`default` tooltips/help 10/10 Working Memory,
    https://lawsofux.com/working-memory/);
  - flat 0.00% change renders neutral without a glyph (prevents "−0.00%"
    misreading; `default` semantic badges 9/10).
- Mobile addendum (message 3, 2026-12-16, Chrome 390x844):
  - TradingView mobile (dated demo 2026-12-16): chart-first screen, symbol
    selection through a header/list action rather than a permanently stacked
    watchlist; Grafana/Superset mobile: filter panels collapse behind a
    button/sheet (`manual` + Choice Overload progressive disclosure 8/10).
  - Corbi adopts: chart panel fills the viewport below the 48 px topbar
    (748 px of 844 px at 390x844, no page scroll), tape hidden below `sm`,
    Symbols becomes a header button (`AAPL ⌄`) opening a bottom sheet
    (`components/ui/sheet.tsx`, shadcn/Base UI) with the full watchlist
    (search, category chips, rows); rows 44 px / chips 32 px / close 40 px
    for touch (`Fitts's Law` — comfortable hit areas are rare in the sample,
    so this is a dated mobile audit decision, not a majority claim).
  - Desktop unchanged (2:1 panels, Symbols panel, tape).

- Mobile polish addendum (message 4, 2026-12-16, Chrome 390x844 + 360x800 + 320x640):
  - Audit baseline: chart view tabs `Advanced`/`Lightweight` measured 25 px, role select 28 px, timeframe buttons 32 px, topbar nav/search/account 32 px, Users filter 32 px, Users table 634 px wide inside a 330 px column.
  - Common-practice comparison: top-starred dashboards on phones keep 40–48 px primary touch targets (`Fitts's Law`; `default` — 10/10 of the benchmark sample's tables become stacked cards below a breakpoint instead of a horizontally scrolling grid, and header bars drop workspace badges to keep icon targets at 36–44 px).
  - Corbi adopts (`deviation` -> `common`, recorded in decision 07): a 36 px minimum touch floor on mobile for every control (tabs 36 px full-width segmented, intervals 36 px, chips 36 px, inputs 40 px, password toggle 36 px), role badge `hidden sm:inline-flex` to buy the room in the 48 px topbar, Users directory as cards below `lg` with the table kept at `lg+`, and compact Quote strip / header on mobile Lightweight (price + badge shown once, tape hidden below `lg`).
  - Hygiene: `viewport-fit=cover`, `env(safe-area-inset-bottom)` on the sheet, `touch-action: manipulation`, transparent tap highlight, `overscroll-behavior-y: none`, `-webkit-text-size-adjust: 100%`.
