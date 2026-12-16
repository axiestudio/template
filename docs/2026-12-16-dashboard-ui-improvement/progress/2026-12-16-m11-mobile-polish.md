# 2026-12-16 — M11 mobile polish: touch floor, topbar room, users cards, safe-area hygiene

| Field | Value |
| --- | --- |
| Milestone | M11 — Mobile polish (message 4) |
| Spec refs | REQ-26–29, §12, AC-14, AC-15 |
| Decision | [`../decisions/07-mobile-touch-floor-and-directory-cards.md`](../decisions/07-mobile-touch-floor-and-directory-cards.md) |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Audit baseline (Chrome 390x844, before fixes)

- Horizontal overflow on `/dashboard`: none.
- Controls below 36 px: nav links `Dashboard`, `Settings`, `Users` 32x32;
  `Search symbols` 32x32; `Account menu` 58x32; intervals 36-38x32 x6;
  tabs `Advanced` 68x25, `Lightweight` 79x25.
- Users: table 634 px wide inside a 330 px scroll container; filter input
  332x32; role select 112x28.
- Login: password toggle 28x28.
- Sheet: category chips 46x32; clear-search 32x32.

## Done

- Touch floor 36 px on mobile with desktop resets: intervals `h-9 min-w-10`
  (`lg:h-6 lg:min-w-9`), tabs `h-9!` in a full-width `TabsList`
  (`lg:w-fit! lg:h-7!`, triggers `lg:h-6!`), topbar mobile nav/search/account
  36 px (`sm:h-8` account), sheet chips `h-9`, selector clear `size-9`
  (`lg:size-6`), users filter `h-10`, role select `h-10!` (`lg:h-7!`),
  login password toggle `size-9` (`lg:size-7`).
- Topbar room: `Admin` role badge `hidden sm:inline-flex`, mobile header
  `px-2.5 gap-2`.
- Mobile Lightweight de-duplication: header price/badge `hidden lg:flex`
  (Advanced keeps the `TradingView` tag); Quote strip `px-2.5 py-1.5`,
  `Local series` hidden below `sm`, OHLC stats `w-full` on mobile.
- Ticker tape hidden below `lg` (was `sm`).
- Users directory cards below `lg` (shared `RoleControl`; table wrapper
  `hidden lg:block`, cards `lg:hidden`).
- Mobile hygiene: `viewport-fit=cover`, sheet
  `pb-[env(safe-area-inset-bottom)]`, `touch-action: manipulation`,
  transparent tap highlight, `overscroll-behavior-y: none`,
  `-webkit-text-size-adjust: 100%`.
- Screenshots refreshed: `ui-mobile-lightweight.png`, `ui-mobile-users.png`,
  `ui-mobile-login.png`, `ui-mobile-sheet.png`, `ui-mobile-320.png`,
  `ui-chrome-users.png`, `ui-chrome-dashboard-1440.png`.

## Verification (Chrome headless 2026-12-16)

- 390x844 `/dashboard` (Advanced): overflow `[]`, small `[]`, tabs
  `[36,36]`, intervals `[36 x6]`, chart 748 px, main 796/796.
- 390x844 Lightweight: header 49 px `Chart | AAPL`, strip 60 px, legend
  265x26, canvas 290x506, chart 748 px.
- 390x844 sheet: 390x658 top 186, close 40x40, input 368x40, chips 36,
  small `[]`.
- 390x844 Users: overflow `[]`, small `[]`, cards 1 row (125 px), table
  wrapper `display: none`, main 796/796.
- 390x844 Login: overflow `[]`, small `[]`, doc 844/844, outline
  `H1: Sign in to Corbi`.
- 360x800 dashboard: overflow `[]`, small `[]`, chart 704 px, main 752/752.
- 320x640 dashboard: overflow `[]`, small `[]`, header
  `Chart | AAPL | TradingView`, symbol button 76x36, chart 544 px, main
  592/592.
- 1440x900 desktop: chart 795x742 | symbols 397x742 at y=150..892; tabs
  `[24,24]`; intervals `[24 x6]`; tape 46 px; mobile symbol button
  `none`; Users table `block` (1 row), cards `none`; Lightweight header
  `Chart | AAPL | NASDAQ · Apple | 257.53 | -0.01 0.00%`, `Local series`
  visible; main 852/852.
- Gate: `npm run check` Structure OK, 0 warnings 0 errors;
  `bun run test:domain` 9/9; `bun run test:backend` 10/10;
  `bun run build:frontend` exit 0.
- Dev servers killed (`5173:000 4000:000`); gold backfill PID 7964 still
  running (untouched). Browser sessions `corbi-m2`, `corbi-m3` closed.
