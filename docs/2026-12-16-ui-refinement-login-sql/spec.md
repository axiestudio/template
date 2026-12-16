# Spec — Corbi UI refinement, login env admin, auto-login, SQL verification

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-ui-refinement-login-sql/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Compare/contrast | [`compare-contrast.md`](compare-contrast.md) |
| Foundation | [`../2026-12-16-trading-dashboard-foundation/spec.md`](../2026-12-16-trading-dashboard-foundation/spec.md) |
| Brand kit | [`../brand/brand-kit.md`](../brand/brand-kit.md) |
| Status | in-progress |

## 1. Summary

Refine the existing Corbi foundation (React 19 + TanStack + Vite frontend,
Hono + BetterAuth backend, framework-free domain) without changing the layer
architecture: polish the login and authenticated shell, rebuild the dashboard
around a literal 2:1 charts | selector grid with TradingView web components
(`<tv-advanced-chart>` + `<tv-ticker-tape>`) and richer watchlist quotes,
switch the local `.env` admin to the user's credentials, implement the
env-gated browser-tool auto-login (backend endpoint + `/auto-login` route),
and harden/verify the SQLite layer (PRAGMAs, migrations, idempotent seed,
schema/seed/auto-login tests).

## 2. Problem and evidence

- Existing dashboard is 90/10 (`9fr/1fr`), leaving the selector rail ~127 px
  wide at 1440 (dated screenshot 2026-12-16, `dashboard-before.png`), hard to
  scan; user restated **2:1 charts | selector**, which matches the review
  trigger in foundation decision 05.
- Local `.env` still seeds `admin@corbi.local` / old password; the user wants
  `stefanjohnmiranda3@gmail.com` with their password. Changing `ADMIN_EMAIL`
  leaves the stale admin row in `data/corbi.sqlite` (noted by the peer
  `Full Stack Scaffold` session), so a clean re-seed is required.
- Login page placeholder hardcodes the old admin email and has no password
  visibility toggle; login itself works (verified: POST sign-in 200, browser
  login → `/dashboard`) but the env credentials and stale DB block the user.
- Browser-tool auto-login was explicitly deferred in foundation decision 04
  ("create a auto login later for our browser tool!"); this request activates
  it.
- SQL: BetterAuth `getMigrations(authConfig)` creates `user`, `session`,
  `account`, `verification` tables + indexes on boot (verified via
  `sqlite_master`), but `db.ts` sets no SQLite PRAGMAs (foreign keys off by
  default, default journal mode), and seed/schema/auto-login are not covered
  by backup tests beyond the existing flow.
- TradingView web component loader inspected 2026-12-16:
  `https://widgets.tradingview-widget.com/w/en/tv-advanced-chart.js` accepts
  attributes `symbol`, `interval` (`1D`→`D`, `1W`→`W`, `1M`→`M`, raw
  resolutions like `5`,`15`,`60`,`240`), `theme`, `chartType`, etc.; ticker
  tape loader `https://widgets.tradingview-widget.com/w/en/tv-ticker-tape.js`
  accepts `symbols`, `direction`, `item-size`, `theme`, `line-chart-type`, etc.
  Web components support live attribute updates; CSS tokens in
  `docs/traidingview/tutorials/web-components/styling-and-themes.md`.
- Live reports already refreshed 2026-12-16:
  `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10) and
  `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10); dated
  browser demo observations in foundation `compare-contrast.md` (TradingView
  chart, Grafana Play, Metabase, Superset, 2026-12-16).

## 3. Goals and non-goals

**Goals**

- Local `.env` admin = `stefanjohnmiranda3@gmail.com` + user-provided
  password + `ADMIN_NAME=Stefan John Miranda`; fresh SQLite DB seeded with
  exactly this env admin; login works with it.
- Env-gated browser-tool auto-login: required `AUTO_LOGIN_ENABLED` boolean env
  (`true`|`false`), backend `POST /api/dev/auto-login` returning a BetterAuth
  session cookie, frontend `/auto-login` route that lands on `/dashboard`;
  disabled flag returns the error envelope.
- SQL hardening: `PRAGMA journal_mode=WAL`, `foreign_keys=ON`,
  `busy_timeout=5000`; migrations + idempotent env-admin seed verified by tests
  (schema tables/indexes, FK pragma, re-seed, auto-login).
- UI refinement: literal 2:1 charts | selector dashboard grid; TradingView
  advanced chart + ticker tape web components; interval controls wired to both
  chart views; quote/change display with tabular numerals and non-color-only
  semantics; watchlist-style selector with category groups, search + clear,
  prices/change and active state; polished app shell, login, settings, users.
- All views keep one H1 and ordered heading outlines; missing states
  (loading/empty/error) preserved; lint gate, tests, build, browser flow,
  screenshots, and docs evidence complete.

**Non-goals**

- Real brokerage/market-data feed, order execution, persistent watchlists.
- Sign-up, OAuth, password reset, multi-tenant orgs.
- Changing the three-layer architecture or dependencies.
- Replacing BetterAuth migration engine with a hand-rolled SQL migration tool.
- Committing real credentials in tracked files (`request.md` redacts the
  password; `.env` stays gitignored).

## 4. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | New initiative folder `docs/2026-12-16-ui-refinement-login-sql/` with verbatim request (password redacted note), spec, compare/contrast, decision records, progress board + evidence entries. | AGENTS.md + staff-engineer |
| REQ-2 | `.env` (gitignored) updated: `ADMIN_NAME=Stefan John Miranda`, `ADMIN_EMAIL=stefanjohnmiranda3@gmail.com`, `ADMIN_PASSWORD=<user password>`, `AUTO_LOGIN_ENABLED=true`; `.env.example` documents `AUTO_LOGIN_ENABLED` (false) and contains no real credentials. | user |
| REQ-3 | Backend `env.ts` requires `AUTO_LOGIN_ENABLED` to be exactly `"true"` or `"false"` (no defaults; throws otherwise). | no-fallbacks policy |
| REQ-4 | Backend `db.ts` configures SQLite PRAGMAs (WAL for file DB or harmless on memory, `foreign_keys=ON`, `busy_timeout=5000`); boot still runs BetterAuth migrations then seeds the env admin. | user ("SQL properly implemented") |
| REQ-5 | `POST /api/dev/auto-login`: when `AUTO_LOGIN_ENABLED=true`, signs in the env admin through BetterAuth and forwards the 200 JSON + `Set-Cookie` session cookie; when false, returns `403` error envelope `{ error: { code: "FORBIDDEN", message } }`; failures return the error envelope (500). | user (auto-login) |
| REQ-6 | Frontend route `/auto-login`: calls the dev endpoint (credentials include), clears cached `me` query, navigates to `/dashboard`; shows busy state; on failure renders one-H1 error view with a link to `/login`. | user (auto-login) |
| REQ-7 | Login view fixes/polish: placeholder no longer references old admin email; email normalization (`trim().toLowerCase()`), inline validation, API error alert, busy spinner, password show/hide toggle with accessible label, autofill hints (`autoComplete`, `autoCapitalize="none"`, `spellCheck={false}`), refined brand-consistent styling; still one H1 "Sign in to Corbi". | user ("fix the login") |
| REQ-8 | Dashboard grid is literal 2:1 charts | selector on desktop (`minmax(0,2fr) minmax(0,1fr)`), stacked below `lg`; chart + selector fill available viewport height; skeleton mirrors the new grid. | user ("2:1 grid design charts \| selector") |
| REQ-9 | Dashboard chart panel: header with H2 "Chart", selected ticker/name/exchange, deterministic quote (price, change, change% with sign/icon + semantic up/down), interval control (5m, 15m, 1H, 4H, 1D, 1W) updating live `<tv-advanced-chart interval>` and lightweight-charts series, view tabs Advanced/Lightweight, full-bleed TradingView web component with loading placeholder, lightweight OHLC summary + chart cleanup. | user + TradingView docs |
| REQ-10 | Dashboard includes TradingView `<tv-ticker-tape>` web component strip (compact horizontal, dark theme, symbols from instruments) with script loaded in `index.html`, CSS tokens, placeholder, and typed JSX intrinsic. | user ("we want the trading view web component") |
| REQ-11 | Selector: H2 "Symbols", H2 heading level respected, search input with debounce + visible clear button, category groups with H3, TradingView-style watchlist rows (ticker, label, price + signed change %, tabular numerals, active highlight + `aria-pressed`), empty state with Clear search. | compare/contrast + user |
| REQ-12 | App shell polish: sidebar + topbar refinement, tooltips on icon-only mobile nav, main owns no padding (routes own spacing), active nav indicator, role badge + user menu intact (sign-out works, Base UI group label intact). | compare/contrast |
| REQ-13 | Settings and Users polish: consistent page containers/padding, refined cards/rows/permission chips, users directory text filter with clear action and empty state, role change confirm dialog + toast intact, access-denied view intact; heading outlines unchanged. | corbi-ui + ui-behavior |
| REQ-14 | All code passes `npm run check` (no comments/fallbacks/backward-compat/banned UI imports/`apps/`), `bun run test:domain`, `bun run test:backend`, `bun run build:frontend`; browser verification with new admin, `/login`, `/auto-login`, dashboard 2:1 layout + charts + interval + symbol switch, settings/users, sign-out, console clean; servers stopped afterwards. | AGENTS.md |
| REQ-15 | Docs: compare/contrast (UI/behavior/API rows with evidence class + report/demo citations), decision records (2:1 grid superseding 90/10; dev auto-login), progress entries with real verification output, README/env docs updated. | AGENTS.md |
| REQ-16 | Sidebar redesign (user: "the sidebar looks cheap"): grouped nav sections with labels, 36 px rows, clear active pill + left accent, brand header, workspace footer card (role/version), collapsed mobile behavior unchanged, tooltips on icon-only controls; compare/contrast against Grafana Play (320 px grouped nav) and TradingView (56 px icon rail) with evidence classes. | user |
| REQ-17 | Settings account security (user: "there is no update password or what not"): profile name update via `authClient.updateUser`, password change form (current/new/confirm, show/hide, validation, busy, toast) via `authClient.changePassword({ revokeOtherSessions: true })`, active sessions list (`authClient.listSessions`) with current-session marker, revoke-other/all with confirmation dialog + toast; email stays admin-managed (no email verification configured). Uses BetterAuth client APIs only (no new backend routes). Outline: H1 Settings → H2 Profile → H2 Security (H3 Password, H3 Sessions). | user |

## 5. Design

### 5.1 Env + SQL + auth

- `.env` keys unchanged in count plus `AUTO_LOGIN_ENABLED=true`.
- `env.ts`: `parseBoolean(name, value)` accepting only `"true"`/`"false"`;
  `autoLoginEnabled: boolean` added to `AppEnv`.
- `db.ts`: after opening `Database`, apply:
  - `PRAGMA journal_mode = WAL;`
  - `PRAGMA foreign_keys = ON;`
  - `PRAGMA busy_timeout = 5000;`
- `app.ts`: add `POST /api/dev/auto-login`:
  - if `!env.autoLoginEnabled` → `errorResponse(context, 403, "FORBIDDEN", "Dev auto-login is disabled.")`.
  - build `new Request(`${env.betterAuthUrl}/api/auth/sign-in/email`, { method: "POST", headers: { "content-type": "application/json", origin: env.frontendOrigin }, body: JSON.stringify({ email: env.adminEmail, password: env.adminPassword }) })`, call `auth.handler(...)`.
  - if `!response.ok` → 500 error envelope ("Auto-login failed. Check env admin credentials."); else forward the response (JSON + `set-cookie`).
- `seed-admin.ts` stays idempotent (existing email → sync name/role/password;
  missing → create admin). Local `data/corbi.sqlite` is deleted (with `-wal`/
  `-shm`) before the fresh boot so only the new env admin exists.

### 5.2 Frontend

File ownership for parallel implementation:

| Owner | Files |
| --- | --- |
| Subagent A (dashboard) | `src/routes/_app.dashboard.tsx`, `src/components/tradingview-chart.tsx`, `src/components/ticker-tape.tsx` (new), `src/components/lightweight-chart.tsx`, `src/components/symbol-selector.tsx`, `src/lib/market-data.ts`, `src/lib/quotes.ts` (new, if needed), `src/types/tradingview-elements.d.ts`, `index.html`, `src/styles.css` |
| Subagent B (shell/login/pages) | `src/components/app-shell.tsx`, `src/components/login-form.tsx`, `src/routes/login.tsx`, `src/routes/auto-login.tsx` (new), `src/routes/_app.settings.tsx`, `src/routes/_app.users.tsx`, `src/components/role-badge.tsx`, `src/lib/api.ts`, `src/lib/use-sign-out.ts` |
| Peer session `Full Stack Scaffold` | `app/backend/**`, `.env`, `.env.example` |
| Main agent | docs/, integration verification, README |

Contracts:

- AppShell `<main>` = `min-h-0 flex-1 overflow-y-auto` with no padding;
  Dashboard root = `flex h-full min-h-0 flex-col gap-2 p-2`; Settings/Users
  roots own `p-3 sm:p-5` containers.
- `TradingViewChart({ symbol, interval })` renders `<tv-advanced-chart>` with
  `theme="dark"`, live `symbol`/`interval` attributes, placeholder child.
- `TickerTape({ symbols })` renders `<tv-ticker-tape>` in a bordered surface
  strip; `index.html` loads the ticker-tape module and advanced-chart module.
- Interval options: `{ id: "5", label: "5m" }`, `{ id: "15", label: "15m" }`,
  `{ id: "60", label: "1H" }`, `{ id: "240", label: "4H" }`,
  `{ id: "1D", label: "1D" }`, `{ id: "1W", label: "1W" }`; lightweight-charts
  builds matching deterministic series/time axes; quotes derive from the same
  deterministic daily series.
- `/auto-login` uses `apiPost` (or fetch) to `/api/dev/auto-login` with
  `credentials: "include"`, clears `["me"]` cache, navigates `/dashboard`.

### 5.3 Heading outlines (TOC test)

```text
Login:          H1 Sign in to Corbi
Auto-login:     H1 Signing in to Corbi  /  H1 Auto-login unavailable
Dashboard:      H1 Market Dashboard → H2 Chart → H2 Symbols (H3 category groups)
Settings:       H1 Settings → H2 Profile (H3 Permissions) → H2 Security (H3 Password, H3 Sessions)
Users:          H1 Users → H2 Directory
Access denied:  H1 Access denied
```

## 6. Testing and verification plan

| AC | Criterion | How verified |
| --- | --- | --- |
| AC-1 | Folder has verbatim request (password redacted note), spec, compare/contrast, decisions, progress board + entries | file check |
| AC-2 | `.env` + `.env.example` contract updated; no real credentials in tracked files/docs | file read + grep |
| AC-3 | Backend tests: schema tables/indexes exist, `PRAGMA foreign_keys=1`, WAL on file DB, seed idempotent, auto-login 200 + cookie + `/api/me` admin, disabled flag 403 | `bun run test:backend` output |
| AC-4 | Fresh DB boot seeds new env admin only; login with new creds 200 + `/api/me`; wrong password rejected | API transcript + sqlite query + browser |
| AC-5 | `/auto-login` signs browser into dashboard; `/login` form works with new creds, validation + error alert + password toggle; console clean | browser snapshot/screenshots |
| AC-6 | Dashboard 2:1 grid measured (~66.7%/33.3% at 1440); ticker tape + advanced chart render; interval switch updates widget attr and lightweight chart; symbol switch updates both; quote change shows sign + color | browser eval metrics + snapshots/screenshots |
| AC-7 | Settings/Users/shell polished; users filter + clear works; outlines one H1 ordered; sign-out returns to login | browser snapshots + screenshots |
| AC-8 | `npm run check`, `bun run test:domain`, `bun run test:backend`, `bun run build:frontend` all green | command output |
| AC-9 | No comments/fallbacks/backward-compat introduced; no banned imports | lint gate output |
| AC-10 | Compare/contrast cites live N=10 reports + dated demo; deviations recorded; progress entries contain real evidence; README updated; servers stopped | file check + shell_tasks |

## 7. Decision log

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Dashboard grid ratio changes from 90/10 to literal 2:1 (`2fr/1fr` charts \| selector) | User restated "2:1 grid design charts \| selector" and foundation decision 05's review trigger names this clarification | user + decision record 01 |
| 2026-12-16 | Implement env-gated browser-tool auto-login (`AUTO_LOGIN_ENABLED`, `POST /api/dev/auto-login`, `/auto-login` route) | Previously deferred; user now asks to "update the auto login" with the new env admin | user + decision record 02 |
| 2026-12-16 | Add `<tv-ticker-tape>` alongside `<tv-advanced-chart>` | User asks for the TradingView web component; ticker tape is a first-party web component with compact horizontal strip matching a trading workspace | user + TradingView docs |
| 2026-12-16 | Redact password in `request.md` | Secrets stay only in gitignored `.env`; docs are tracked files | security policy |
| 2026-12-16 | Reset local gitignored `data/corbi.sqlite` before fresh boot | Changing `ADMIN_EMAIL` would otherwise leave the stale old admin row; env-centric single-admin seed | peer session note + verification |
| 2026-12-16 | Scope expansion: redesign the sidebar and add account security to Settings (password change, session list/revoke, display-name update) | User follow-up: "improve the sidebar because i dont like our sidebar and our settings = there is no update password or what not the sidebar looks cheap! COMPARE AND CONTRAST TO TOP STAR OPENSOURCE!" BetterAuth client already exposes `updateUser`, `changePassword`, `listSessions`, `revokeSession(s)`, so no backend change is needed | user |
