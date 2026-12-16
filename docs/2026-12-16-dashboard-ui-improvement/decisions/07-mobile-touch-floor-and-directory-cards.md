# Decision 07 — Mobile touch floor (36 px) and Users directory cards

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Status | accepted (refines decision 06) |
| Milestone | M11 — Mobile polish (message 4) |
| Evidence class | `deviation` -> `common` (touch targets + stacked directory rows on phones) |

## Context

Chrome 390x844 audit after M10 found controls below a comfortable touch
size and one layout that still assumed a desktop table:

| Control | Measured (M10) | Source |
| --- | --- | --- |
| Chart view tabs (`Advanced` / `Lightweight`) | 68x25, 79x25 | Base UI `TabsList` `h-8` + `h-[calc(100%-1px)]` |
| Users role select | 112x28 | `SelectTrigger size="sm"` (`data-[size=sm]:h-7`) |
| Chart interval buttons | ~36x32 | `h-8` |
| Topbar mobile nav links, search, account | 32x32, 32x32, 58x32 | `size-8`, `h-8` |
| Users filter input | 332x32 | `h-8` |
| Users table | 634 px wide in a 330 px column | `overflow-x-auto` |
| Login password toggle | 28x28 | `size-7` |
| Sheet category chips | 46x32 | `h-8` |

## Decision

1. **36 px touch floor on mobile** (`< lg`, with `sm:`/`lg:` resets to the
   previous desktop sizes):
   - interval buttons `h-9 min-w-10` (`lg:h-6 lg:min-w-9`),
   - chart view tabs `h-9! text-xs` inside a full-width `TabsList` on mobile
     (`w-full! h-auto!`, `lg:w-fit! lg:h-7!`, triggers `lg:h-6!`),
   - topbar mobile nav links, search button, account trigger `size-9`/`h-9`
     (`sm:h-8` on the account trigger),
   - sheet chips `h-9`, sheet clear-search `size-9` (`lg:size-6`),
   - Users filter input `h-10`, mobile role select `h-10!` (`lg:h-7!`),
   - Login password toggle `size-9` (`lg:size-7`).
2. **Hide the `Admin` role badge below `sm`** in the topbar
   (`hidden sm:inline-flex`) so the 36 px controls fit at 320 px. The role
   remains in the account menu and on Settings.
3. **Users directory becomes cards below `lg`**: table wrapper
   `hidden lg:block`, card list `lg:hidden`, both driven by the shared
   `RoleControl` component (avatar, name + `(you)`, email, `RoleBadge`,
   `Change role` select) so there is one behaviour and no horizontal
   scrolling table on phones.
4. **Mobile Lightweight view de-duplicates the quote**: price + change badge
   in the chart header are `hidden lg:flex` (Quote strip below already shows
   them), Quote strip compacts to 10 px padding and hides the
   `Local series` label below `sm`, OHLC stats span the full width.
   Ticker tape is hidden below `lg` (was `sm`).
5. **Mobile hygiene**: `viewport-fit=cover` in `index.html`, sheet content
   `pb-[env(safe-area-inset-bottom)]`, `touch-action: manipulation` on
   controls, `-webkit-tap-highlight-color: transparent`,
   `overscroll-behavior-y: none`, `-webkit-text-size-adjust: 100%`.

Why this beats the alternatives:
- Raising desktop sizes too would break the dense desktop layout
  (measured 24 px rows/tabs restored at `lg:`).
- Keeping the table with `overflow-x-auto` is the `deviation` option
  (< 25% of phone-friendly dashboards keep a wide scrolling table; 10/10
  stacked cards).
- The 36 px floor is the smallest value that clears the audit while
  preserving the compact chart header; primary controls (inputs, symbol
  button, close) stay 40 px.

## Evidence

- Chrome headless 390x844 (2026-12-16): dashboard overflow `[]`, small
  controls `[]`, tabs `[36,36]`, intervals `[36 x6]`, chart 748 px, main
  796/796; Lightweight header `Chart | AAPL`, strip 60 px
  (`257.53 | -0.01 0.00% | O | H | L | Prev`), legend 265x26, canvas
  290x506; sheet 390x658, chips 36, close 40x40, input 368x40; Users cards
  1 row, table wrapper `display: none`, main 796/796; Login fits 844/844,
  single `H1: Sign in to Corbi`, overflow `[]`, small `[]`.
- Chrome headless 360x800: overflow `[]`, small `[]`, chart 704 px, main
  752/752. Chrome headless 320x640: overflow `[]`, small `[]`, header
  `Chart | AAPL | TradingView`, symbol button 76x36, chart 544 px, main
  592/592.
- Chrome headless 1440x900: chart 795x742 | symbols 397x742 at y=150..892,
  tabs `[24,24]`, intervals `[24 x6]`, tape 46 px, mobile symbol button
  `display: none`, Users table `block` (1 row) / cards `none`, Lightweight
  header `Chart | AAPL | NASDAQ · Apple | 257.53 | -0.01 0.00%` with
  `Local series` visible, main 852/852.
- Gate: `npm run check` Structure OK / 0 warnings 0 errors; `test:domain`
  9/9; `test:backend` 10/10; `build:frontend` exit 0. Dev servers stopped
  (`5173:000 4000:000`); gold backfill PID 7964 untouched.
- Screenshots: `tools/browser/artifacts/ui-mobile-lightweight.png`,
  `ui-mobile-users.png`, `ui-mobile-login.png`, `ui-mobile-sheet.png`,
  `ui-mobile-320.png`, `ui-chrome-users.png`.
