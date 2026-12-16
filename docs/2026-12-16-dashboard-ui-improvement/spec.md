# Spec — Corbi dashboard UI improvement (browser-verified)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-dashboard-ui-improvement/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Compare/contrast | [`compare-contrast.md`](compare-contrast.md) |
| Prior initiative (carried forward) | [`../2026-12-16-ui-refinement-login-sql/spec.md`](../2026-12-16-ui-refinement-login-sql/spec.md) — REQ-6..13 still pending on disk |
| Brand kit | [`../brand/brand-kit.md`](../brand/brand-kit.md) |
| Status | done-verified |

## 1. Summary

Bring the Corbi workspace UI up to the evidence in the live dashboard +
Laws-of-UX reports and the dated TradingView / Grafana / Metabase demos,
verified in a real browser at `http://localhost:5173/dashboard`. The
biggest live defects measured on 2026-12-16 before the change:

- Dashboard grid is `9fr / 1fr` (949 px chart | 239 px selector) instead of
  the user-required 2:1, and the Symbols panel renders 99 px tall with its
  list clipped (`getBoundingClientRect` evidence in
  `progress/2026-12-16-intake-and-spec.md`).
- Chart content is 484 px tall inside a 719 px tab panel (190 px dead band
  under the widget); both Advanced and Lightweight tabs read as active.
- Symbols list has no price / change data, tiny 8 px rows, concatenated
  accessible names (`AAPLNASDAQ`), no clear-search control.
- No ticker tape / market context strip, no interval control, no quote
  header in the chart panel, no `/auto-login` route (prior REQ-6), login
  placeholder still references the old admin email (prior REQ-7).
- Topbar only shows a floating "Workspace" word; no page context.

## 2. Problem and evidence

- Live reports (2026-12-16, N=10): left sidebar 10/10, topbar 10/10,
  bounded panels 9/10 (`Law of Common Region`), tabs/segmented 9/10
  (`Miller's Law`), visible search/filter 10/10 (`Choice Overload`),
  searchable typeahead 10/10 + overflow menu 9/10 (`Hick's Law`),
  skeletons 9/10 + spinners 10/10 (`Doherty Threshold`),
  semantic badges 9/10 (`Von Restorff`), tooltips 10/10 (`Working
  Memory`), focus states 8/10 (`Selective Attention`), debounced inputs
  7/10 (`Parkinson's Law`), confirmation dialog 9/10 (`Mental Model`),
  toast 7/10 + empty states 9/10 + inline validation 10/10 (`Peak-End
  Rule`), keyboard shortcuts 9/10 + command palette 5/10 (`Jakob's Law` /
  `Hick's Law`), token/theme system 10/10 (`Aesthetic-Usability Effect`).
- Dated demo observations 2026-12-16: TradingView chart workspace (compact
  header controls, symbol header quote, interval pills, watchlist rows with
  ticker/last/chg/chg%, tabular numerals, blue `#2962ff`, up `#22ab94`,
  down `#f23645`), Grafana Play (sidebar sections, breadcrumb topbar,
  bounded panels, global control bar), Metabase / Superset (panel titles,
  filter bars, dense tables).
- Browser baseline 2026-12-16 (`tools/browser/artifacts/ui-before-dashboard.png`,
  `ui-before-dashboard-2.png`): broken layout metrics listed in §1.
- TradingView web components 2026-12-16: `tv-advanced-chart` script and
  embed request return 200; the embed shows its own error page inside the
  headless Obscura session. `tv-ticker-tape` script returns 200 and the
  element is defined, but it renders no content after 9 s (empty innerHTML)
  — see decision record 01.

## 3. Goals and non-goals

**Goals**

- Literal 2:1 charts | selector grid on desktop (`lg`+), stacked below,
  both panels filling the viewport, zero clipped content.
- Chart panel: symbol header with live-style quote (price + signed change
  badge), interval control (5m, 15m, 1H, 4H, 1D, 1W) wired to both chart
  views, clean Advanced | Lightweight tabs, chart fills the panel, OHLC
  quote strip in the Lightweight view, skeleton mirroring the layout.
- Symbols watchlist panel: search + clear, category groups, rows with
  ticker, label, price, signed change % (tabular, non-color-only), active
  row state, count, empty state with Clear search, internal scroll,
  comfortable row height.
- Market context ticker strip on the dashboard (TradingView-style compact
  tape rows, local deterministic quotes — decision record 01).
- App shell: 48 px topbar with route context, sidebar polish, mobile nav
  with tooltips, role badge + user menu intact.
- Login: remove old admin email placeholder; refine per brand kit; keep
  one H1, inline validation, password reveal, caps-lock hint, ticker strip.
- `/auto-login` route from prior spec REQ-6.
- Settings / Users polish with consistent page containers and headings.
- `npm run check`, domain/backend tests, frontend build, browser
  verification (screenshots, DOM metrics, console/network, outline).

**Non-goals**

- Real brokerage/market-data feed, order execution, persistent watchlists.
- Sign-up, OAuth, password reset.
- Changing the three-layer architecture or adding dependencies.
- Re-running the GitHub pipeline (today's live reports N=10 are the
  evidence; dated demo observations supplement them).
- URL-synced view state (deviation in the report, not adopted).

## 4. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Folder `docs/2026-12-16-dashboard-ui-improvement/` with verbatim `request.md`, `spec.md`, `compare-contrast.md`, `progress/00-index.md`, intake entry. | AGENTS.md + staff-engineer |
| REQ-2 | Dashboard desktop grid `lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]` with full-height panels (`h-full min-h-0`), stacked single column below `lg`; skeleton mirrors the grid; selector wrapper stretches to the grid row height. | user ("2:1"), prior REQ-8 |
| REQ-3 | Chart panel: header row 1 = H2 "Chart" + ticker/exchange/label + quote price + signed change badge (tabular, arrow + sign); row 2 = interval segmented control (5m, 15m, 1H, 4H, 1D, 1W) + Advanced/Lightweight tabs; `TradingViewChart` accepts `interval`, maps to widget resolutions (`5`,`15`,`60`,`240`,`D`,`W`); `LightweightChart` accepts `interval` and renders matching series from deterministic data; chart fills remaining height (min 0, no dead band); OHLC quote strip above the Lightweight chart. | TradingView demo 2026-12-16, prior REQ-9 |
| REQ-4 | Ticker strip: compact horizontal market snapshot above the workspace (or in the dashboard header area) using deterministic quotes for 4+ instruments, ticker + price + signed change %, tabular, semantic up/down + arrow; bounded surface panel. Decision record 01 records why not `<tv-ticker-tape>`. | TradingView tape demo 2026-12-16, decision 01 |
| REQ-5 | Symbols panel: H2 "Symbols" + instrument count; search input with debounce (120 ms) + clear button (`aria-label="Clear search"`); category H3 groups; rows show ticker, label (truncated), price and signed change % (tabular, arrow/sign); active row has primary tint + left accent + `aria-pressed`; row height 36 px; list scrolls; empty state H3 "No symbols match" + "Clear search". | prior REQ-11, behavior report rows |
| REQ-6 | App shell: 48 px topbar with current route label (Dashboard / Settings / Users) on the left and a global symbol/quick search trigger? (M4 optional) — at minimum route context + role badge + user menu; sidebar brand lockup, nav with active accent, workspace footer; mobile nav icon links with `aria-label` + tooltip. | dashboard report rows, prior REQ-12 |
| REQ-7 | Login polish: placeholder no longer references the old admin email (`name@company.com`), keep one H1 "Sign in to Corbi", inline validation, show/hide password toggle, caps-lock hint, error alert, market snapshot strip. | prior REQ-7 |
| REQ-8 | `/auto-login` route (`src/routes/auto-login.tsx`): calls `POST /api/dev/auto-login` with credentials, clears the `me` query, navigates to `/dashboard`; busy spinner state; on failure one-H1 error view with link to `/login`. | prior REQ-6 |
| REQ-9 | Settings / Users polish: consistent page padding/containers (`p-3 sm:p-5`), card refinement, users directory text filter with clear button + empty state, role confirm dialog + toast intact, heading outline unchanged. | prior REQ-13 |
| REQ-10 | Quick symbol switcher: dashboard dialog opened with Ctrl/Cmd+K or a topbar/dashboard "Search symbols" button, filterable instrument list, Enter/click selects the symbol and closes. Keyboard shortcut + searchable list (evidence: keyboard shortcuts 9/10, searchable typeahead 10/10, command palette 5/10). | behavior report rows |
| REQ-11 | Verification: `npm run check`, `bun run test:domain`, `bun run test:backend`, `bun run build:frontend`; browser flow with auto-login, dashboard metrics (ratio 2:1, panel fill, no overflow), symbol switch, interval switch, Lightweight tab, search + clear + empty state, settings, users, login page screenshot, console/errors/network checks, heading outline. | AGENTS.md |
| REQ-12 | Progress entries with real output; board updated; compare/contrast filled; decision records for deviations. | AGENTS.md |

## 5. Design

### 5.1 Files

| Path | Change |
| --- | --- |
| `app/frontend/src/routes/_app.dashboard.tsx` | full rewrite: page header, ticker strip, 2:1 grid, chart panel header/controls, interval + view state, quick switcher, skeleton |
| `app/frontend/src/components/tradingview-chart.tsx` | accept `interval` + symbol prop mapping, fill height |
| `app/frontend/src/components/lightweight-chart.tsx` | accept `interval`, rebuild on change, fill height |
| `app/frontend/src/components/quote-strip.tsx` | compact OHLC strip styled for Lightweight view |
| `app/frontend/src/components/symbol-selector.tsx` | watchlist rows, quotes, search + clear, count, fill height |
| `app/frontend/src/components/market-ticker-strip.tsx` | reusable snapshot strip (`variant` compact/tape) for login + dashboard |
| `app/frontend/src/components/symbol-switcher.tsx` (new) | Ctrl/Cmd+K dialog quick switcher |
| `app/frontend/src/components/app-shell.tsx` | topbar route context, sidebar polish, tooltip mobile nav |
| `app/frontend/src/components/login-form.tsx` | placeholder fix + copy polish |
| `app/frontend/src/routes/auto-login.tsx` (new) | dev auto-login route |
| `app/frontend/src/routes/_app.settings.tsx`, `_app.users.tsx` | container/spacing polish, users filter |
| `app/frontend/src/lib/market-data.ts` | interval-aware deterministic series + `INTERVALS` catalogue |
| `app/frontend/src/lib/format.ts` | volume/compact formatting helper if needed |
| `app/frontend/src/styles.css` | chart typography/tab polish tokens if needed (brand-kit values only) |
| `app/frontend/src/routeTree.gen.ts` | regenerated by TanStack router plugin on dev/build |

### 5.2 Layout contract

```text
AppShell:  <aside 216px> | <div: <header 48px> <main flex-1 overflow-y-auto p-3 sm:p-4>>
Dashboard: flex h-full min-h-0 flex-col gap-3
  header:  H1 Market Dashboard  +  data-status caption (right)
  tape:    compact market snapshot strip (4-6 symbols, 40px)
  grid:    min-h-0 flex-1 grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]
    section[Chart]   flex min-h-0 min-w-0 flex-col  (header rows + chart fills rest)
    section[Symbols] flex min-h-0 min-w-0 flex-col  (header + search + scrolling list)
```

Heading outline:

```text
Dashboard: H1 Market Dashboard -> H2 Chart -> H2 Symbols -> H3 Stocks/Crypto/Forex/Futures
Login:     H1 Sign in to Corbi
Settings:  H1 Settings -> H2 Profile -> H3 Permissions -> H2 Session
Users:     H1 Users -> H2 Directory
Auto-login:H1 Signing in (error view: H1 Sign in failed)
```

## 6. Verification plan

- `npm run check`, `bun run test:domain`, `bun run test:backend`, `bun run build:frontend`.
- Browser (Obscura headless, `OBSCURA_ALLOW_PRIVATE_NETWORK=1`, viewport 1440x900):
  1. `/auto-login` -> lands on `/dashboard`; screenshot.
  2. DOM metrics: chart panel width / selector panel width ≈ 2:1; both panels
     bottom-edge equal to main bottom minus padding; selector list scrolls
     (scrollHeight > clientHeight) with no clipped rows; chart element height
     fills panel.
  3. Switch symbol (watchlist row) -> header ticker, quote, chart symbol update.
  4. Switch interval -> `tv-advanced-chart` interval attribute + lightweight
     series re-render.
  5. Lightweight tab -> canvas renders, quote strip visible.
  6. Search `zzz` -> empty state with Clear search; clear -> list restored.
  7. Settings, Users routes render with one H1 each; outline extraction.
  8. `errors`, `console`, `network requests --status 4xx/5xx`.
  9. Login page (signed out) screenshot + heading outline.
- `look_at_image` on dashboard + login screenshots for visual verification.
- Screenshots saved under `tools/browser/artifacts/ui-after-*.png`.

## 7. Decisions log

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Carries forward prior initiative `2026-12-16-ui-refinement-login-sql` REQ-6..13 (still pending on disk) into this initiative's REQ-2..REQ-9. | Same date, same files, peer never landed M3/M4; avoids duplicate specs. | prior spec §4, board M3/M4 `not-started` |
| 2026-12-16 | Ticker strip uses local deterministic snapshot, not `<tv-ticker-tape>`. | Widget element defined but rendered empty after 9 s in verified browser (2026-12-16); local strip renders reliably with the same watchlist grammar. | decision record 01 |
| 2026-12-16 | No URL-synced symbol/interval state. | Report row: URL-synced view state 1/10 (deviation), not load-bearing. | dashboard/behavior report |
| 2026-12-16 | Quick switcher (Ctrl/Cmd+K) scoped to the dashboard, not a global router command palette. | Only symbol views exist; avoids inventing navigation commands (Occam's razor). | behavior report rows |
| 2026-12-16 | Chart tabs renamed `Local` (default) and `TradingView`; local lightweight-charts view is the default. | The `<tv-advanced-chart>` embed renders its own error page in the verified headless session while the local view renders candles + volume; labels now name the data source. | decision record 03 |
| 2026-12-16 | `ChangeIndicator` renders a neutral `flat` state (Minus icon, muted text, no sign) when a change rounds to 0.00%. | Deterministic quotes can land on zero change; an up/down arrow with 0.00% contradicts the value (Von Restorff semantic color rule). | 2026-12-16 browser review |

## 8. Acceptance criteria

- AC-1: Dashboard grid measures ≈2:1 at 1440x900 and both panels span the main content height with no clipped rows.
- AC-2: Chart panel header shows ticker, exchange/label, quote price + signed change; intervals and tabs work; chart fills the panel.
- AC-3: Symbols list shows ticker, label, price, signed change %; search/clear/empty state work; active row is visibly distinct.
- AC-4: Ticker strip renders on dashboard and login.
- AC-5: Shell topbar shows route context; sidebar active state correct; role badge + user menu work.
- AC-6: `/auto-login` lands on the dashboard; login page placeholder fixed.
- AC-7: `npm run check`, domain/backend tests, frontend build pass.
- AC-8: Browser console/errors/network clean; heading outlines valid for all views; progress evidence recorded.

## 9. Continuation pass (message 2 — M6–M9)

Scope change logged before work.

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-13 | Symbols panel fills the grid row in every engine: wrapper flex item + section `flex-1 min-h-0`. | 2026-12-16 Chrome/Obscura comparison |
| REQ-14 | Chart header is view-aware: `Lightweight` shows the local quote price + change badge (matches the local series + QuoteStrip); `Advanced` (TradingView web component) shows the symbol + exchange/label + a `TradingView` tag instead of the local deterministic price (removes the 257.53 header vs 324.65 chart conflict observed in Chrome 2026-12-16). Page caption states `N instruments · local quotes · TradingView chart`. | Chrome screenshot review 2026-12-16 |
| REQ-15 | Dashboard ticker tape keeps the `<tv-ticker-tape>` web component (verified rendering in Chrome 2026-12-16) with a curated 8-symbol list (stocks, crypto, forex, futures) so the tape cycles faster. | Chrome verification 2026-12-16; decision 05 |
| REQ-16 | Local `lightweight-charts` view: per-symbol price precision on the price axis + localization formatter (`formatPrice`), `fontSize: 11`, hovered-candle OHLC legend overlay (O/H/L/C + change vs open) that resets to the last bar on mouse leave. | TradingView OHLC legend demo 2026-12-16; Working Memory / Jakob's Law rows |
| REQ-17 | Global symbol switcher: shared `lib/symbol-store.ts` (`useSyncExternalStore`), topbar search trigger (desktop pill "Search symbols" + `Ctrl K`, mobile icon button with tooltip), Ctrl/Cmd+K from any app route opens the switcher; selecting updates the store and navigates to `/dashboard`; dashboard syncs watchlist/tape/chart with the store; chart-toolbar search button removed; `/` still focuses watchlist search on the dashboard. | Grafana/Metabase topbar search demo 2026-12-16; keyboard shortcuts 9/10, searchable typeahead 10/10, command palette 5/10 |
| REQ-18 | AppShell sidebar footer `shrink-0`; topbar search trigger has `aria-label` and tooltip on icon-only mobile. | layout review 2026-12-16 |
| REQ-19 | Symbols panel category filter chips (All + categories with counts) combined with search; empty state "No symbols match" + "Clear filters" resets search + category; ArrowUp/ArrowDown/Home/End move focus through visible rows; selected row scrolls into view when changed externally (switcher). | tabs/segmented 9/10 (Miller's Law), visible filters 10/10 (Choice Overload), keyboard shortcuts 9/10 |
| REQ-20 | Settings adds H2 "Shortcuts" card listing Ctrl K (Search symbols) and / (Focus symbol search on the dashboard) with `<kbd>` chips; outline stays ordered (H1 Settings → H2 Profile → H3 Permissions → H2 Session → H2 Shortcuts). | Working Memory tooltips/help 10/10; Jakob's Law shortcuts 9/10 |
| REQ-21 | Verify in real Chrome headless (`CHROME_PATH`) at 1440x900, 1264x625 and 390x844: gate, tests, build, browser metrics, screenshots, `look_at_image`, console/errors/network, outlines; append progress entries M6–M9. | AGENTS.md |

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Supersede decision 03: `Advanced` (TradingView) is the dashboard default tab again; `Lightweight` stays as the second tab; verification uses Chrome headless. | Real Chrome headless renders `<tv-advanced-chart>` candles + volume (2026-12-16 screenshot `ui-chrome-dashboard.png`); the empty chart was an Obscura-only rendering result. | decision 04; Chrome verification |
| 2026-12-16 | Supersede decision 01 for the dashboard: the dashboard tape is the TradingView `<tv-ticker-tape>` web component; the login page keeps the local 2x2 snapshot strip. | Chrome headless renders `<tv-ticker-tape>` cards with live prices; the login page keeps a deterministic strip independent of third-party load. | decision 05; Chrome verification |
| 2026-12-16 | Header quote is view-aware (local price only on the local chart view; TradingView tag on the widget view). | Showing local deterministic 257.53 beside the live widget's 324.65 is a visible contradiction. | Chrome screenshot 2026-12-16 |
| 2026-12-16 | Widget native top toolbar hidden (`hide-top-toolbar`) so Corbi's interval control is the only timeframe row. | Removes a duplicate control row (Miller's Law chunking; tabs/segmented 9/10). | Chrome screenshot review 2026-12-16 |
| 2026-12-16 | Flat 0.00% change renders with no glyph (previously a Minus icon read as "-0.00%"). | Neutral state must not read as a signed value (Von Restorff semantic badges 9/10). | Chrome screenshot review 2026-12-16 |

## 10. Mobile pass (message 3 — M10)

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-22 | Mobile (< `lg`): the Chart panel fills the viewport below the topbar — `h-dvh` shell (48px topbar), compact H1 row, tape hidden below `sm`, grid collapses to the single chart panel (`flex-1 min-h-0`) so the panel + chart fill the remaining viewport with no page scroll. | user ("charts container is full view port in mobile"); TradingView mobile + Grafana mobile demo observations 2026-12-16 |
| REQ-23 | Mobile (< `lg`): the Symbols panel is removed from the flow and replaced by a symbol button (`ticker + chevron`, `aria-label="Select symbol, current <ticker>"`) in the chart header that opens a bottom sheet (`components/ui/sheet.tsx`, Base UI dialog primitives) containing the full `SymbolSelector` (search, category chips, watchlist rows); picking a symbol closes the sheet; Escape / close button dismisses it; `/` opens the sheet on mobile. | user ("selector container should be a button dropdown ... not intrusive for mobile") |
| REQ-24 | Mobile touch targets: sheet rows 44 px, sheet search input 40 px, filter chips 32 px, close button 40 px, mobile symbol button 36 px, interval buttons 32 px, chart view tabs 32 px; desktop keeps compact 24–28 px controls (`lg:` reset). Sheet has drag handle, dimmed backdrop (`bg-black/60`) and `78dvh` height. | Fitts's Law touch targets, mobile audit 2026-12-16 |
| REQ-25 | Desktop (`lg`+) layout unchanged: 2:1 charts \| selector grid, Symbols panel visible, mobile symbol button hidden, tape visible. Verify mobile 390x844 + desktop 1440x900 in Chrome, kill dev servers afterwards leaving the user's gold backfill process untouched. | regression guard |

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Mobile: chart fills the viewport, Symbols becomes a bottom-sheet picker behind a header button; tape hidden below `sm`. | Same mental model as TradingView mobile (chart-first, watchlist behind a symbol/list action) and Grafana/Superset mobile (filters behind a button); removes the intrusive stacked panel. | decision 06; Chrome mobile verification 2026-12-16 |

## 11. Continuation acceptance criteria

- AC-9: Chrome 1440x900: chart 795x742 | symbols 397x742 (2.00:1), tape 48 px, single interval row, view-aware header, selector list scrolls, outline valid.
- AC-10: Global switcher works from `/settings` via Ctrl+K and navigates/selects on `/dashboard`; topbar trigger present on desktop and mobile.
- AC-11: Watchlist category chips + Clear filters + keyboard row navigation verified.
- AC-12: Chrome 390x844: chart panel fills the viewport below the topbar (748 px of 844, no page scroll), tape + selector panel hidden, symbol button opens bottom sheet (390x658), chip + row selection closes the sheet and updates the chart.
- AC-13: Local dev servers stopped at the end (`5173:000 4000:000`); only the user's gold backfill `bun.exe` remains running; gate/build green.


## 12. Mobile polish pass (message 4 — M11)

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-26 | Touch floor on mobile: every interactive control reachable at <= `lg` is at least 36 px tall and wide — topbar mobile nav links, search button, account trigger 36 px; chart interval buttons 36 px (`min-w-10`); chart view tabs 36 px full-width segmented; sheet category chips 36 px; sheet clear-search button 36 px; users filter input 40 px; mobile role select 40 px; login password toggle 36 px. Desktop keeps its compact sizes (`sm:`/`lg:` resets: intervals/tabs 24 px, chips 24 px, topbar 32 px). | Fitts's Law touch targets; Chrome mobile audit 2026-12-16 (controls were 25–32 px) |
| REQ-27 | Mobile topbar makes room for the 36 px targets by hiding the `Admin` role badge below `sm` (role stays in the account menu and Settings); mobile header padding 10 px. | Chrome mobile 320/360/390 audit: no horizontal overflow and no small targets |
| REQ-28 | Mobile Lightweight chart view: header row shows only `Chart` + symbol button (price/change badge hidden below `lg` because the Quote strip directly below repeats them); Quote strip compacts (10 px padding, `Local series` label hidden below `sm`, overall stats span full width). Ticker tape hidden below `lg`. | Chrome mobile review: cramped right-edge price + duplicated quote; progressive disclosure (`default` control persistence 10/10) |
| REQ-29 | Mobile Users directory renders cards below `lg` (avatar, name/you, email, role badge, `Change role` select in a divided row) instead of a 634 px horizontally scrolling table; desktop keeps the table (`hidden lg:block`). Mobile hygiene: `viewport-fit=cover`, sheet `env(safe-area-inset-bottom)` padding, `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, `overscroll-behavior-y: none`, `-webkit-text-size-adjust: 100%`. | Chrome mobile Users audit: table 634 px in 330 px viewport; iOS safe-area / tap-delay hygiene |

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Mobile touch floor is 36 px (chips 36, tabs 36, intervals 36, inputs 40); Users directory becomes cards below `lg`; role badge hidden from mobile topbar. | Audit found 25–32 px controls (chart view tabs 25 px, dropdowns 28 px) and a 634 px table scrolling in a 330 px column; 36 px is the smallest comfortable touch target without inflating desktop. | decision 07; Chrome mobile audit 2026-12-16 |

- AC-14: Chrome 390x844 dashboard: zero horizontal overflow, zero controls below 36 px, tabs 36 px, interval buttons 36 px, chart panel 748 px, main scroll 796 = client 796; verified at 360x800 and 320x640 with the same zero-overflow / zero-small-target result; sheet chips 36 px; Users cards 1 row with mobile table wrapper `display: none`; Login mobile fits 844 px, zero overflow, zero small targets.
- AC-15: Desktop 1440x900 regression: chart 795x742 | symbols 397x742 aligned at y=150..892, tabs 24 px, intervals 24 px, tape 46 px, mobile symbol button `display: none`, Users table visible (`block`, 1 row) and cards hidden, Lightweight header shows price/badge + `Local series`; dev servers stopped (`5173:000 4000:000`), gold backfill PID 7964 untouched; `npm run check`, `test:domain` 9/9, `test:backend` 10/10, `build:frontend` exit 0.
