# Spec — Login reliability fix + Corbi UI polish

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-login-fix-ui-polish/` |
| Request | [`request.md`](request.md) |
| Evidence | [`compare-contrast.md`](compare-contrast.md) + foundation [`../2026-12-16-trading-dashboard-foundation/`](../2026-12-16-trading-dashboard-foundation/) |
| Brand kit | [`../brand/brand-kit.md`](../brand/brand-kit.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | in-progress |

## 1. Summary

Fix the login experience so every submit produces an immediate, unmistakable
outcome — busy state, validation, actionable error (wrong credentials, wrong
origin, or backend unreachable), or redirect — and raise the UI quality of the
login page, app shell, and Market Dashboard to the TradingView-inspired brand
and evidence in the foundation initiative. The 90% charts | 10% selector grid,
RBAC behavior, BetterAuth login-only auth, one-H1 outline, shadcn + Stealth UI
policy, and lint gate remain intact.

## 2. Problem and evidence

- **Login diagnosis (2026-12-16):** with dev servers running, `GET /api/health`
  → 200, `POST /api/auth/sign-in/email` with `admin@corbi.local` /
  `corbi-dev-password-2026` → 200 via curl; DB has the single admin
  `admin@corbi.local` (role admin, credential account). In headless Chrome,
  unknown credentials show `Invalid email or password`; valid admin credentials
  reach `/dashboard`. The failure mode "nothing happened" therefore comes from
  weak/ambiguous feedback around non-success paths (wrong account vs. backend
  unreachable vs. untrusted origin) plus an easy-to-miss alert, and an outdated
  visual state that does not communicate confidence. The login card is sparse
  (no leading icons, no password reveal, plain alert at top of form, no helper
  for the seeded admin workflow).
- **Current UI gaps observed in foundation screenshots** (`corbi-login.png`,
  `corbi-dashboard.png`, `corbi-lightweight.png`): dashboard has no quote
  context besides the widget itself; the 10% selector rail shows only ticker +
  exchange with no change/price cue; shell topbar/sidebar are minimal; settings
  and users cards lack the same visual polish.
- **Foundation evidence carried forward:**
  - `../2026-12-16-trading-dashboard-foundation/compare-contrast.md` (N=10
    dashboard + UI-behavior reports and 2026-12-16 live-demo pass).
  - Dated TradingView demo observations: compact watchlist rows with
    symbol/last/chg/chg%, OHLC legend, 14px base / 10–13px labels, tabular
    numerals, semantic up `#22AB94` / down `#F23645`, bounded panels, dark
    `#131722` workspace.
  - Brand kit: `docs/brand/brand-kit.md` (tokens, fonts, AA contrast, no
    gradients, flat 1px borders).
- **Repo gate at intake:** `npm run check` is assumed green from M8; will be
  re-run after changes. Lint rules: no comments, no fallbacks/defaults/`??`/
  `||` value defaults, no backward-compat words, shadcn + Stealth UI only via
  `@/components/ui/*`, no `apps/`.

## 3. Goals and non-goals

**Goals**

- Login: every path produces visible feedback — immediate spinner,
  field-level validation, prominent `role="alert"` error with icon, friendly
  mapping for network/timeout/origin errors, password show/hide, caps-lock
  hint, error clears on edit, Enter submits, success redirects to `/dashboard`.
- Login UI: polished TradingView-inspired auth page (brand mark, refined card,
  leading field icons, accessible controls, compact local market ticker strip
  using brand tokens and tabular numerals) while keeping one H1 and the
  conventional centered auth card.
- Dashboard UI: selected-symbol quote strip for the local chart view
  (price, change badge, OHLC), selector upgrade to dense watchlist rows
  (ticker + local change%, grouped categories, search, count, active state),
  segmented chart tabs, polished shell (sidebar + topbar) and loading skeleton.
- Settings and Users: consistent visual polish (header copy, icon tiles,
  spacing, table row hover/avatars) with unchanged RBAC behavior and outlines.
- Preserve the 90/10 charts | selector grid (measured at 1440px) and heading
  outlines; verify via `npm run check`, Bun tests, build, and headless Chrome
  screenshots/flow.

**Non-goals**

- No auth/RBAC model changes, no sign-up, no API shape changes, no database
  migration beyond existing boot seeding.
- No chart-library changes: TradingView `<tv-advanced-chart>` + lightweight-
  charts 5.4 remain; no new UI libraries.
- No admin credential rotation or `.env` email change in this initiative
  (handled separately); no browser auto-login implementation.
- No URL-synced symbol state, command palette, onboarding, or light theme.

## 4. Users and mental models (evidence gate)

Evidence classes: `default` ≥50% live report adoption · `common` 25–49% ·
`deviation` <25% or unmeasured (decision record required) · `hard` Corbi
constraint · `manual` dated demo observation.

| Surface / rule | Class | Citation |
| --- | --- | --- |
| Dedicated centered auth page | `default` | dashboard report N=10 auth pages 10/10; login card layout retained |
| Immediate busy state + visible error | `default` | behavior report spinners 10/10, inline validation 10/10; Doherty Threshold + Peak-End Rule |
| Loading skeletons matched to layout | `default` | behavior report skeletons 9/10; https://lawsofux.com/doherty-threshold/ |
| Dense watchlist rows (ticker + change%) | `manual` | 2026-12-16 TradingView demo: grouped watchlist rows, last/chg/chg%, blue `#2962ff`, up/down text colors; tabular numerals |
| OHLC/quote context | `manual` | 2026-12-16 TradingView demo: OHLC legend, symbol header, market-status labels |
| Visible search + category groups | `default` | behavior report visible filters 10/10, searchable combobox 10/10; Hick's Law / Choice Overload |
| Segmented chart tabs | `default` | behavior report tabs 9/10; Miller's Law |
| Semantic change badge (up/down) | `default` | behavior report semantic badges 9/10; Von Restorff |
| Bounded panels with 1px borders | `default` | behavior report bounded panels 9/10; Law of Common Region |
| Redundant loading feedback (spinner + label) | `default` | spinners 10/10; Peak-End |
| Caps-lock hint, password reveal | `manual` | Conventional sign-in usability safeguard; no fabricated frequency; low-risk accessibility aid |
| 90/10 charts \| selector grid | `hard` | User-stated in foundation decision record 05; measured 1060.98/127.02 at 1440px |
| One H1 per view + ordered outline | `hard` | corbi-ui typography rules 1–10 (screen-reader outline/anti-slop) |
| Brand tokens/fonts/logo; no gradients | `hard` | `docs/brand/brand-kit.md` |
| shadcn + Stealth UI via `@/components/ui/*` | `hard` | `docs/lint-policy.md` |

Heading outlines remain:

```text
Login:     H1 Sign in to Corbi
Dashboard: H1 Market Dashboard → H2 Chart → H2 Symbols → H3 Stocks/Crypto/Forex/Futures
Settings:  H1 Settings → H2 Profile → H3 Permissions → H2 Session
Users:     H1 Users → H2 Directory
```

## 5. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Login submit always yields visible feedback: immediate submitting state, inline field errors, prominent `role="alert"` form error, friendly messages for wrong credentials, untrusted origin, and backend/network unreachable; no silent failure. | user + diagnosis |
| REQ-2 | Login controls: required validation, trim/lowercase email, clear field error on edit, Enter submits, password show/hide toggle with aria-label, Caps Lock hint, autofocus email, `aria-describedby`/`aria-invalid`. | user + Postel/Peak-End |
| REQ-3 | Login visual polish: brand logo + wordmark header, refined card, leading Mail/Lock icons, primary CTA with arrow/spinner, subtle bordered market ticker strip (4 symbols, deterministic local data, tabular numerals, up/down semantic colors) using brand tokens; one H1. | user + TradingView demo + brand kit |
| REQ-4 | Dashboard shows selected-symbol quote context in the Lightweight view (price, change + %, O/H/L/C, decimal formatting, tabular numerals, up/down colors); quote values come from the same deterministic series as the lightweight chart. | user + TradingView demo |
| REQ-5 | Selector becomes a dense watchlist rail: ticker + local change% (semantic color), grouped categories (H3), visible search with debounce, symbol count, active state (primary tinted + left accent), tooltip with company/exchange; keep 10% width (`9fr/1fr`). | user + demo + default evidence |
| REQ-6 | Shell polish: sidebar section label, refined active nav, bottom data/source block; topbar height 48px with breadcrumb label + role badge + refined user menu; mobile nav preserved. | user + Grafana/TradingView demo |
| REQ-7 | Settings and Users visual consistency: page header caption, card header icon tiles, permission rows, table row hover + initials avatars, unchanged RBAC guards and copy density. | user + defaults |
| REQ-8 | Loading skeleton mirrors new quote/selector structure; error/empty states remain Stealth `EmptyState`; reduced-motion respected; focus-visible rings on all controls; AA contrast (brand kit tokens only). | defaults + hard constraints |
| REQ-9 | Lint gate green (`npm run check`), domain/backend tests pass, frontend build/typecheck pass, browser flow verified with screenshots and no runtime console errors. | AGENTS.md |
| REQ-10 | This initiative folder has `request.md`, `spec.md`, compare/contrast addendum, progress index + dated milestone entries with real evidence; foundation spec/board not rewritten. | staff-engineer skill |

## 6. Design — file plan

| Path | Change |
| --- | --- |
| `app/frontend/src/components/login-form.tsx` | rewrite: robust submit/error handling, show/hide password, caps lock, icons, polished layout |
| `app/frontend/src/routes/login.tsx` | refined auth page shell + market ticker strip |
| `app/frontend/src/components/market-ticker-strip.tsx` | new: compact 4-symbol deterministic ticker strip (no heading) |
| `app/frontend/src/lib/market-data.ts` | add `buildQuote`, `formatPrice`, `formatPercent` helpers |
| `app/frontend/src/lib/quote.ts` | new: `QuoteSummary` type + formatting helpers if needed |
| `app/frontend/src/components/quote-strip.tsx` | new: selected symbol price/change/OHLC strip (used in Lightweight view) |
| `app/frontend/src/routes/_app.dashboard.tsx` | page header, skeleton, quote strip + tab integration, chart panel polish |
| `app/frontend/src/components/symbol-selector.tsx` | watchlist rows with change%, count, active accent, tooltip |
| `app/frontend/src/components/app-shell.tsx` | sidebar/topbar visual polish, breadcrumb label, refined nav/user trigger |
| `app/frontend/src/routes/_app.settings.tsx` | card header icon tiles, permission badge polish, spacing |
| `app/frontend/src/routes/_app.users.tsx` | header caption, avatar initials, table hover/spacing polish |
| `app/frontend/src/components/lightweight-chart.tsx` | chart option polish (clean grid/crosshair, watermark if supported) without behavior change |
| `docs/2026-12-16-login-fix-ui-polish/*` | request, spec, compare-contrast, progress entries |

## 7. Milestones

- [ ] M1 — Intake, diagnosis, spec + compare/contrast addendum, progress board
- [ ] M2 — Login reliability + login UI polish (incl. ticker strip)
- [ ] M3 — Dashboard quote strip + selector watchlist + shell polish
- [ ] M4 — Settings/Users polish, full verification, closeout

## 8. Acceptance criteria

| ID | Acceptance criterion | How verified | Evidence |
| --- | --- | --- | --- |
| AC-1 | Wrong credentials, invalid origin/network failure, and valid credentials all produce immediate visible feedback; success lands on `/dashboard`. | Headless Chrome flow + code review; curl health check | M2/M4 progress entries |
| AC-2 | Login page has one H1, leading icons, password visibility toggle, caps-lock hint, prominent alert, refined visuals + ticker strip. | Browser snapshot/outline/screenshot | M2 entry |
| AC-3 | Dashboard shows quote strip in Lightweight view; selector shows ticker + change% with semantic colors; symbol switch updates quote, chart, selector. | Headless Chrome eval + screenshots | M3/M4 entries |
| AC-4 | 90/10 grid preserved (measured ~1060/127 at 1440px); heading outline unchanged. | Browser layout eval + outline | M4 entry |
| AC-5 | Shell, Settings, Users polished consistently; RBAC guards unchanged; focus states/reduced motion intact. | Browser snapshots/screenshots | M3/M4 entries |
| AC-6 | `npm run check` green (0 warnings/errors), lint tests 98 pass, domain 9 pass, backend 6 pass, frontend build + typecheck exit 0. | Command outputs | M4 entry |
| AC-7 | No new runtime console errors in browser flow; dev servers stopped after verification. | Browser console + shell_tasks | M4 entry |
| AC-8 | Initiative docs complete (request, spec, compare-contrast, progress entries) with evidence. | File review | M4 entry |

## 9. Risks and alternatives

| Risk | Mitigation |
| --- | --- |
| Fake/local quote vs live TradingView widget mismatch | Show quote strip inside the Lightweight view only (same deterministic series), and label selector change% as local data; TradingView widget keeps its own live OHLC legend. |
| 10% selector too narrow for ticker + change% | Compact 30–32px rows, ticker + change% single line, hide exchange (tooltip shows company/exchange), test at 1440px and responsive stack below 1024px. |
| Extra DOM touches heading outline | No new heading elements outside H2/H3 structure; quote/ticker strips use labels/dl, not headings. |
| Login retry/network hang | Friendly error handling with clear backend-unreachable message; submitting state reset in `finally`; no unhandled non-Error throws. |
| Lint policy bans defaults/`??`/`||` and comments | Keep code explicit, run `npm run check` after each milestone, no comments. |

## 10. Decision log

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Keep centered login card convention, enhance within it + add compact local market ticker strip | Auth page 10/10 default; avoids unmeasured split-screen deviation; brand/product feel via data strip | dashboard report + TradingView manual demo |
| 2026-12-16 | Quote strip shown in Lightweight view only, computed from the chart's deterministic series; selector change% clearly local | Avoids contradictory price numbers next to the live TradingView widget | 2026-12-16 TradingView demo + consistency |
| 2026-12-16 | Keep 90/10 charts \| selector grid and existing heading outline | Foundation hard user constraint + corbi-ui heading law; foundation preserved | foundation decision record 05 + corbi-ui |
| 2026-12-16 | Login diagnostics: treat network/backend/origin failures distinctly from invalid credentials | "Nothing happened" symptom must become actionable feedback for the user | diagnosis 2026-12-16 |
