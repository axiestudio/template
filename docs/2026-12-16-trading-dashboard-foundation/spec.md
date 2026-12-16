# Spec — Corbi trading dashboard foundation

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-trading-dashboard-foundation/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Compare/contrast | [`compare-contrast.md`](compare-contrast.md) |
| Brand kit | [`../brand/brand-kit.md`](../brand/brand-kit.md) |
| Status | done-verified (2026-12-16) |

## 1. Summary

Scaffold the Corbi trading dashboard in this fresh template with three strictly
isolated layers under `app/`: a framework-free domain package (RBAC policy,
contracts, instrument catalog), a Hono-on-Bun backend (BetterAuth RBAC login,
env-seeded admin, guarded REST API), and a React 19 + TanStack Router/Query +
Vite 8 frontend using shadcn/ui + Stealth UI with a TradingView-inspired dark
workspace. The dashboard renders a 90/10 grid of charts (TradingView
web-component Advanced Chart + a lightweight-charts v5 custom view) and a
symbol selector. Brand assets (SVG skill, Corbi SVG logo variants, brand kit)
and staff-engineer evidence (compare/contrast, decision records, progress)
ship alongside the code, and the repo graduates from the fresh-template
bootstrap at the end.

## 2. Problem and evidence

- The repo is still "preparing": `README.md` line 5 says status preparing;
  `app/frontend/README.md`, `app/backend/README.md`, and
  `app/domain/README.md` contain layer contracts only, no product code.
- The repo gate is green at intake: `npm run check` → structure OK, 0 warnings /
  0 errors on 19 files, 98 lint-plugin tests passing (2026-12-16).
- Toolchain: Node v22.24.0, npm 10.9.9; Bun was missing and installed as
  1.4.5 on 2026-12-16.
- Fresh bootstrap rules (`AGENTS.md`): staff-engineer folder → corbi-ui brand
  intake → live pipeline + browser compare/contrast → scaffold → graduate.
- Live evidence refreshed 2026-12-16: `tools/reports/2026-12-16-dashboard-benchmark.md`
  and `tools/reports/2026-12-16-ui-behavior-benchmark.md`, both N=10 curated
  repos (Grafana, Metabase, Superset, Redash, Kibana, react-admin, Refine,
  Appsmith, Budibase, ToolJet), generated 15:12 UTC.
- TradingView widget docs are vendored in `docs/traidingview/` (llms.txt
  updated 2026-11-13); web-component format and Advanced Chart tag/loader
  documented in `docs/traidingview/tutorials/web-components/configuring.md`
  and `whats-new.md`. Loader verified HTTP 200:
  `https://widgets.tradingview-widget.com/w/en/tv-advanced-chart.js`.
- Dated live browser pass (2026-12-16, headless Chrome via `tools/browser`,
  1440×900): TradingView chart page loads unauthenticated with computed vars
  `--color-tv-blue-500 #2962ff`, up `#22ab94`, down `#f23645`, dark hues
  `#131722`/`#1e222d`; Grafana Play shows 320px sidebar + 48px topbar + Sign in
  + dark `#040608`/`#111419` surfaces; Metabase marketing site only
  (`demo.metabase.com` DNS failed); Superset docs site only (no live demo).
  Observations recorded in [`compare-contrast.md`](compare-contrast.md).
- Latest package versions verified against `https://registry.npmjs.org/<pkg>/latest`
  on 2026-12-16: react 19.3.1, react-dom 19.3.1, vite 8.4.4,
  @vitejs/plugin-react 6.3.1, typescript 7.0.2, @tanstack/react-router 1.171.0,
  @tanstack/router-plugin 1.170.1, @tanstack/react-query 5.108.7, hono 5.0.3,
  better-auth 1.7.30, lightweight-charts 5.4.0, tailwindcss 4.3.5,
  @tailwindcss/vite 4.3.5, shadcn 4.24.1, lucide-react 1.93.0, zod 4.6.7,
  bun 1.4.5.
- Fontshare APIs verified HTTP 200 with font-face rules: Clash Display
  600/700 and Satoshi 400/500/700.

## 3. Goals and non-goals

**Goals**

- Three-layer, strictly isolated app under `app/frontend`, `app/backend`,
  `app/domain`; Bun workspaces at the repo root; latest packages.
- Working BetterAuth RBAC login-only auth: env-seeded admin, no sign-up,
  server-enforced permissions, client session/RBAC-aware routing.
- TradingView-inspired dashboard shell (left sidebar, topbar, settings, auth
  page, dashboard route) with a 90% charts / 10% selector grid, TradingView
  web-component Advanced Chart and a lightweight-charts v5 chart.
- shadcn/ui base + Stealth UI for complex components, imported only through
  `@/components/ui/*`.
- Brand kit + SVG skill + Corbi SVG logo variants; compare/contrast and
  decision records grounded in live reports and dated demo observations.
- Repo passes `npm run check`, app typechecks/builds, Bun tests pass, and a
  headless browser login → dashboard flow is verified with screenshots.

**Non-goals**

- ABAC (explicitly replaced by RBAC).
- Sign-up, password reset, OAuth/social login, email verification, 2FA.
- Browser-tool auto-login (user: "later").
- Real brokerage/trading execution, real market data feed, backtesting,
  portfolio accounting, watchlist persistence, notifications.
- Multi-tenant organizations/teams, billing, i18n, mobile apps, dark/light
  theme toggle persistence (dark-first only in v1; light tokens exist).
- Replacing the repo's lint gate or removing any `corbi/*` rules.
- Installing external skill packs (custom `.agents/skills/` only).

## 4. Users and mental models

- Primary user: a trader/analyst working in a dense dark chart workspace. They
  already know TradingView (dark `#131722` canvas, panel chrome, blue accent,
  green/red candles), Grafana, Metabase, and Superset.
- Jakob's Law evidence (dashboard report, N=10):
  - Left sidebar navigation — 10/10 (100%) — `default`
  - Top bar / header shell — 10/10 (100%) — `default`
  - Auth pages (login/signup) — 10/10 (100%) — `default`
  - Settings pages — 7/10 (70%) — `default`
  - Dashboard route/page — 6/10 (60%) — `default`
  - REST API style — 9/10 (90%) — `default`; Zod validation — 5/10 (50%) — `default`
  - Semantic status badges — 9/10 (90%) — `default`; tabs — 9/10 (90%) — `default`
- Laws of UX evidence (behavior report, N=10):
  - Spinners 10/10, skeletons 9/10, inline validation 10/10, toasts 7/10,
    empty states 9/10, confirmation dialogs 9/10, tooltips 10/10, visible
    filters 10/10, searchable typeahead 10/10, focus management 8/10,
    reduced-motion-aware transitions 5/10 (Doherty, Peak-End, Hick's, Miller's,
    Selective Attention, Working Memory, Postel's, Aesthetic-Usability, Common
    Region, Mental Model, Von Restorff).
  - Deviations from measured defaults are recorded in
    [`decisions/`](decisions/) (lightweight-charts vs Visx/ECharts, TanStack
    Query vs Redux Toolkit, shadcn+Stealth UI override is a repo hard
    constraint, login-only no sign-up, 90/10 grid).
- Full tables and dated browser observations: [`compare-contrast.md`](compare-contrast.md).

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| Bun workspace + latest deps across `app/{frontend,backend,domain}` | Deployment infrastructure / CI migration to Bun |
| Domain RBAC matrix, permission evaluator, contracts, instrument catalog + tests | Persistent user management CRUD beyond role assignment |
| Hono API + BetterAuth admin-plugin RBAC + env-seeded admin + login-only | Sign-up, OAuth, magic links, email flows |
| React/TanStack/Vite shell: login, dashboard, settings, admin users | Additional feature pages, portfolio, order tickets |
| TradingView web-component chart + lightweight-charts v5 custom chart + selector | Live market data ingestion from Corbi backend |
| shadcn + Stealth UI components (copied under `src/components/ui`) | Other UI libraries (banned by lint policy) |
| Brand kit, SVG skill, Corbi logo variants, compare/contrast, decision records | Full design system beyond documented tokens |
| Verification: npm run check, Bun tests, build, live auth curl, browser flow | Load/stress testing, production security audit |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Three isolated layers under `app/frontend`, `app/backend`, `app/domain`; root Bun workspaces; no `apps/` directory. | user-stated + AGENTS.md |
| REQ-2 | Use latest stable packages verified on 2026-12-16: React 19.3.1, TanStack Router 1.171.0, router-plugin 1.170.1, TanStack Query 5.108.7, Vite 8.4.4, TypeScript 7.0.2, Hono 5.0.3, BetterAuth 1.7.30, lightweight-charts 5.4.0, Tailwind 4.3.5, shadcn 4.24.1, Zod 4.6.7; Bun 1.4.5. | user-stated + research |
| REQ-3 | Domain is pure/framework-free: RBAC statements/roles/permission evaluator, shared contracts, instrument catalog; imports nothing from frontend/backend; has unit tests. | user-stated + layer README |
| REQ-4 | Backend is Hono on Bun; BetterAuth mounted at `/api/auth/*`; email+password sign-in enabled, sign-up disabled; env-configured seeded admin; session cookies with frontend trusted origin. | user-stated + research |
| REQ-5 | RBAC roles `admin`, `analyst`, `viewer` with domain matrix enforced server-side via middleware and exposed in `/api/me`; admin-only user list + role update endpoints. | user-stated ("proper RBAC") |
| REQ-6 | Env is `.env`-centric and fails loudly when required vars are missing (no defaults/fallbacks): `PORT`, `DATABASE_PATH`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `FRONTEND_ORIGIN`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. `.env` gitignored; `.env.example` documents all keys. | user-stated + lint policy |
| REQ-7 | Frontend is React 19 + TanStack Router (file-based) + TanStack Query + Vite 8 + Tailwind v4; login page, authenticated shell (left sidebar + topbar), dashboard, settings, admin users routes; one H1 per view. | user-stated + live evidence |
| REQ-8 | Dashboard uses a 90% charts | 10% selector grid on desktop (stacked on small screens); chart panel has TradingView web-component `<tv-advanced-chart>` (default) and a lightweight-charts v5 candlestick view switchable via tabs; selector updates the active symbol for both. | user-stated |
| REQ-9 | Install and use shadcn/ui base + Stealth UI complex components (copied to `src/components/ui/`); app code imports UI only from `@/components/ui/*`; no banned libraries. | user-stated + docs/lint-policy.md |
| REQ-10 | Brand: TradingView-inspired dark-first palette + verified Fontshare fonts (Clash Display + Satoshi); brand kit at `docs/brand/brand-kit.md`; SVG skill at `.agents/skills/svg/`; Corbi logo variants at `docs/brand/assets/`. | user-stated + corbi-ui |
| REQ-11 | Compare/contrast against top open-source dashboards using the live N=10 report plus dated browser pass; every UI/UX rule carries an evidence class + citation; deviations get decision records. | user-stated + jakobs-law/corbi-ui |
| REQ-12 | All code passes `npm run check` (structure, oxlint `corbi/*` rules, plugin tests): no comments, no fallbacks/defaults, no backward-compat names, no banned UI imports, no `apps/`. | AGENTS.md hard constraint |
| REQ-13 | Verification: Bun domain tests, backend auth/RBAC integration check, frontend typecheck + build, `npm run check`, headless browser login → dashboard with screenshots/outline evidence; dev servers stopped afterwards. | staff-engineer |
| REQ-14 | Graduate: remove FRESH-REPO BOOTSTRAP from `AGENTS.md`, update `README.md` status/stack, write closing progress entry and final board state. | AGENTS.md |

## 7. Non-functional requirements

- **Isolation:** `app/domain` has zero imports from frontend/backend and no
  framework/DB/HTTP imports; frontend never imports backend code; backend
  imports domain; frontend imports only domain *types/contracts* (if needed).
- **Security:** passwords hashed by BetterAuth; httpOnly session cookies;
  sign-up disabled; every non-auth API route requires session + explicit
  permission; secrets only in gitignored `.env`; no secrets logged.
- **Accessibility:** WCAG 2.1 AA contrast for text/UI pairings (verified in
  brand kit); one H1 per view, ordered H1→H2→H3 outline; visible
  `focus-visible` styles; `prefers-reduced-motion` respected; labeled inputs
  and inline error messages.
- **Feedback latency:** every async action (login, data load, role update,
  sign-out) shows immediate busy/skeleton state; loading skeletons match
  panel shapes (Doherty Threshold target <400ms where local).
- **Maintainability:** TypeScript strict; no comments; no defaults/fallbacks;
  small modules; one error envelope on the API.
- **Compatibility:** Node ≥22.12 (Hono/Vite engines), Bun 1.4.5; Chrome/Edge
  current; responsive from 375 px to 1440 px+.

## 8. Design

### 8.1 Architecture overview

Layers talk in one direction; domain is framework-free.

```mermaid
flowchart LR
  subgraph FE["app/frontend (presentation)"]
    UI["TanStack Router pages"]
    UI --> Q["TanStack Query"]
  end
  subgraph BE["app/backend (transport)"]
    API["Hono API"]
    AUTH["BetterAuth RBAC"]
  end
  subgraph DOM["app/domain (business logic)"]
    RBAC["RBAC policy"]
    CON["Contracts"]
  end
  DB[("SQLite (bun:sqlite)")]
  TV["TradingView widgets"]
  Q -->|"REST /api"| API
  API --> AUTH
  AUTH --> DB
  API --> RBAC
  RBAC --> CON
  UI -->|"web component + lightweight-charts"| TV
```

Login sequence:

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Login page
  participant API as Hono + BetterAuth
  participant DB as SQLite
  U->>FE: Email + password
  FE->>API: POST /api/auth/sign-in/email
  API->>DB: Verify seeded admin + role
  API-->>FE: 200 + httpOnly session cookie
  FE->>API: GET /api/me
  API-->>FE: user + role + permissions
  FE-->>U: Redirect /dashboard
```

### 8.2 File and folder plan

| Path | Purpose |
| --- | --- |
| `package.json` | Root Bun workspaces (`app/domain`, `app/backend`, `app/frontend`) + existing `npm run check` scripts + dev/build/test scripts |
| `bun.lock` | Bun lockfile for the workspace (root `package-lock.json` removed — npm rejects `workspace:*`) |
| `.github/workflows/ci.yml` | Bun 1.4.5 install + `npm run check`, workspace tests/build, tool tests |
| `.env.example` | Documented env contract (app vars added alongside existing tool vars) |
| `.oxlintrc.json` | Generated route tree added to `ignorePatterns`; all `corbi/*` rules stay errors |
| `AGENTS.md` | Graduation: remove FRESH-REPO BOOTSTRAP block at end |
| `README.md` | Status/stack/commands updated at graduation |
| `.agents/skills/svg/SKILL.md` | Local SVG skill (created) |
| `.agents/skills/svg/references/svg-checklist.md` | SVG review checklist |
| `.agents/skills/svg/templates/logo.svg` | Logo starting template |
| `docs/brand/brand-kit.md` | Brand kit (colors, fonts, logo, tokens) |
| `docs/brand/assets/corbi-{icon,logo,logo-reversed,logo-mono}.svg` | Corbi logo variants |
| `docs/2026-12-16-trading-dashboard-foundation/request.md` | Verbatim request |
| `docs/2026-12-16-trading-dashboard-foundation/spec.md` | This spec |
| `docs/2026-12-16-trading-dashboard-foundation/compare-contrast.md` | UI / behavior / API compare/contrast with evidence classes |
| `docs/2026-12-16-trading-dashboard-foundation/decisions/*.md` | Decision records for deviations |
| `docs/2026-12-16-trading-dashboard-foundation/progress/00-index.md` | Milestone board |
| `docs/2026-12-16-trading-dashboard-foundation/progress/2026-12-16-*.md` | Dated milestone entries (append-only) |
| `app/domain/package.json` | `@corbi/domain` workspace package |
| `app/domain/tsconfig.json` | Strict TS config |
| `app/domain/src/index.ts` | Public barrel for domain contracts/policy |
| `app/domain/src/rbac.ts` | Statements, roles, permission matrix, `hasPermission`, `permissionsForRole` |
| `app/domain/src/contracts.ts` | Shared API/session/error/role types |
| `app/domain/src/instruments.ts` | TradingView symbol catalog (`Instrument[]`) |
| `app/domain/src/rbac.test.ts` | Bun tests for RBAC matrix + validation |
| `app/backend/package.json` | `@corbi/backend` workspace package (hono, better-auth, zod, @corbi/domain) |
| `app/backend/tsconfig.json` | Strict TS config with Bun types |
| `app/backend/src/env.ts` | Required env parsing; throws on missing/invalid |
| `app/backend/src/access-control.ts` | BetterAuth `createAccessControl` composed from admin defaultStatements + domain `APP_STATEMENTS`; role definitions |
| `app/backend/src/auth.ts` | `betterAuth` instance: bun:sqlite, emailAndPassword (sign-up disabled), admin plugin, trustedOrigins |
| `app/backend/src/seed-admin.ts` | Idempotent env-seeded admin creation (email/name/password/role from env) |
| `app/backend/src/app.ts` | Hono app: CORS, BetterAuth handler, session + permission middleware, REST routes, error envelope |
| `app/backend/src/index.ts` | Boot: ensure admin seeded, export Bun server (`port: env.port, fetch: app.fetch`) |
| `app/backend/src/app.test.ts` | Bun tests for health/error envelope/RBAC helpers if feasible with test env |
| `app/frontend/package.json` | `@corbi/frontend` workspace package (react, tanstack, lightweight-charts, better-auth, tailwind, vite) |
| `app/frontend/tsconfig.json` | Strict TS config + `@/*` path alias |
| `app/frontend/vite.config.ts` | TanStack Router plugin, React plugin, Tailwind v4 plugin, `@` alias, `/api` proxy to backend |
| `app/frontend/index.html` | App shell HTML, Fontshare CSS link, TradingView advanced-chart module script |
| `app/frontend/components.json` | shadcn config (Tailwind v4 css, aliases, `@stealth` registry) |
| `app/frontend/src/main.tsx` | QueryClientProvider + RouterProvider bootstrap |
| `app/frontend/src/router.tsx` | `createRouter` with routeTree + queryClient context |
| `app/frontend/src/styles.css` | Brand tokens → Tailwind v4 `@theme` + shadcn/Stealth vars + TradingView widget CSS tokens |
| `app/frontend/src/routes/__root.tsx` | Root document/layout + Outlet |
| `app/frontend/src/routes/index.tsx` | Redirect to `/dashboard` (auth guard sends to `/login`) |
| `app/frontend/src/routes/login.tsx` | Login view (H1 "Sign in to Corbi") + redirect when authenticated |
| `app/frontend/src/routes/_app.tsx` | Pathless authenticated layout: session guard + AppShell |
| `app/frontend/src/routes/_app.dashboard.tsx` | H1 "Market Dashboard", 90/10 chart|selector grid |
| `app/frontend/src/routes/_app.settings.tsx` | H1 "Settings", profile + session sections |
| `app/frontend/src/routes/_app.users.tsx` | H1 "Users", RBAC admin directory + role update (permission-gated) |
| `app/frontend/src/components/ui/*` | 15 shadcn/ui (Base UI) + 3 Stealth UI (`spinner`, `skeleton`, `empty-state`) components, cleaned for lint policy (only place importing primitives) |
| `app/frontend/src/components/app-shell.tsx` | Left sidebar + topbar shell (nav, role badge, user menu, sign-out) |
| `app/frontend/src/components/login-form.tsx` | Login card: H1, inline validation, busy spinner, API error alert, no sign-up |
| `app/frontend/src/components/tradingview-chart.tsx` | `<tv-advanced-chart>` wrapper with live symbol/interval/theme props + loading placeholder |
| `app/frontend/src/components/lightweight-chart.tsx` | lightweight-charts v5 candlestick + volume view with `chart.remove()` cleanup |
| `app/frontend/src/components/symbol-selector.tsx` | 10% column: searchable symbol list grouped by category, active state, Stealth empty state |
| `app/frontend/src/components/role-badge.tsx` | Semantic status badge for roles/permissions |
| `app/frontend/src/lib/auth-client.ts` | `createAuthClient` from `better-auth/react` |
| `app/frontend/src/lib/api.ts` | Typed fetch wrapper for `/api/*` with error envelope parsing; no fallbacks |
| `app/frontend/src/lib/queries.ts` | TanStack Query options for session, instruments, users, role mutation |
| `app/frontend/src/lib/permissions.ts` | UI permission check over server-returned permission map |
| `app/frontend/src/lib/chart-theme.ts` | Reads brand CSS tokens for lightweight-charts (throws if missing) |
| `app/frontend/src/lib/market-data.ts` | Deterministic per-symbol OHLCV series for the lightweight chart |
| `app/frontend/src/lib/use-debounced-value.ts` | Debounced selector search value |
| `app/frontend/src/lib/use-sign-out.ts` | Sign-out hook (auth client, cache clear, redirect, toast) |
| `app/frontend/src/lib/utils.ts` | `cn` class merge helper (clsx + tailwind-merge) for app code |
| `app/frontend/src/lib/cn.ts`, `src/lib/motion.ts` | Stealth UI helper/token files (comments stripped, trimmed) |
| `app/frontend/src/styles/stealth.css` | Stealth token layer remapped to brand-kit values |
| `app/frontend/public/brand/*.svg` | Runtime copies of Corbi logo/icon |
| `app/frontend/src/types/tradingview-elements.d.ts` | JSX intrinsic declaration for `<tv-advanced-chart>` |
| `app/frontend/src/routeTree.gen.ts` | TanStack Router generated tree (lint-ignored, build-generated) |
| `docs/2026-12-16-trading-dashboard-foundation/progress/2026-12-16-*.md` | 8 milestone entries + intake entry (all evidence) |

### 8.3 Key decisions

- **RBAC over ABAC** (user decision): static role→permission matrix in domain,
  wired into BetterAuth's admin plugin access control on the backend.
- **Env-centric single-admin login, no sign-up** (user decision): BetterAuth
  email/password with `disableSignUp`; admin seeded from required env vars on
  boot; browser-tool auto-login deferred.
- **TradingView design language + dark-first** (user decision): palette from
  TradingView's chart workspace, muted text AA-adjusted; Clash Display +
  Satoshi from Fontshare (user authorized agent pick).
- **Bun workspaces + latest packages** (user decision): three workspace
  packages under `app/`; root keeps the existing npm-run gate working.
- **90/10 charts|selector grid** (user decision): desktop grid
  `minmax(0, 9fr) minmax(168px, 1fr)`; stacked on narrow screens; assumption
  recorded in §15.
- **TradingView web component + lightweight-charts** (user decision): main
  chart tab uses `<tv-advanced-chart>` web component; second tab uses
  lightweight-charts v5 so the installed library is exercised and verified.
- **shadcn + Stealth UI** (repo hard constraint): copied source under
  `components/ui/`, app imports via `@/components/ui/*`.
- All deviations and tradeoffs are in §13 and §15, with decision records in
  [`decisions/`](decisions/).

## 9. Interface contracts

### 9.1 Environment contract (backend)

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `PORT` | yes | `4000` | Backend HTTP port (integer 1–65535) |
| `DATABASE_PATH` | yes | `./data/corbi.sqlite` | SQLite file path for BetterAuth |
| `BETTER_AUTH_SECRET` | yes | 32+ chars | BetterAuth signing secret |
| `BETTER_AUTH_URL` | yes | `http://localhost:4000` | BetterAuth base URL |
| `FRONTEND_ORIGIN` | yes | `http://localhost:5173` | Trusted frontend origin + CORS |
| `ADMIN_NAME` | yes | `Corbi Admin` | Seeded admin display name |
| `ADMIN_EMAIL` | yes | `admin@corbi.local` | Seeded admin email |
| `ADMIN_PASSWORD` | yes | `change-me-now` | Seeded admin initial password (hashed in DB) |

Missing or invalid values throw at boot with the variable name; there are no
silent defaults. `.env` is gitignored; `.env.example` lists the keys with
placeholder values.

### 9.2 RBAC matrix (domain → backend)

Statements (`APP_STATEMENTS`):

```ts
{
  dashboard: ["view"],
  chart: ["view", "configure"],
  settings: ["view", "manage"],
  user: ["list", "update"],
}
```

| Role | dashboard | chart | settings | user | BetterAuth admin statements |
| --- | --- | --- | --- | --- | --- |
| `admin` | view | view, configure | view, manage | list, update | full admin/user/session permissions from `defaultStatements` + `adminAc` |
| `analyst` | view | view, configure | view | — | none |
| `viewer` | view | view | view | — | none |

- Domain exports `hasPermission(role, permission)` where `permission` is
  `{ [resource]: actions[] }`-style statement check or resource/action pair:
  `hasPermission(role, { chart: ["configure"] })`.
- Backend composes BetterAuth `createAccessControl({ ...defaultStatements, ...APP_STATEMENTS })`
  and roles with matching statement objects; passes `{ ac, roles }` to
  `admin({ ... })` with `defaultRole: "viewer"`.
- Any role outside the matrix fails loudly (throws in domain, 403 on API).

### 9.3 HTTP API (Hono)

Base URL (dev): `http://localhost:4000`; frontend dev proxies `/api` to it.
All responses are JSON. Error envelope:

```json
{ "error": { "code": "UNAUTHENTICATED", "message": "Sign in required." } }
```

| Method | Path | Auth / permission | Request | Success response |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | public | — | `200 { "status": "ok" }` |
| * | `/api/auth/*` | BetterAuth handler | BetterAuth payloads | BetterAuth responses; sign-up disabled |
| GET | `/api/me` | session | — | `200 { "user": { "id", "name", "email", "role" }, "session": { "id", "expiresAt" }, "permissions": { "dashboard": ["view"], ... } }` |
| GET | `/api/market/instruments` | `dashboard:view` | — | `200 { "instruments": [{ "symbol", "label", "exchange", "category" }] }` |
| GET | `/api/admin/users` | `user:list` | — | `200 { "users": [{ "id", "name", "email", "role", "createdAt" }] }` |
| PATCH | `/api/admin/users/:id/role` | `user:update` | `{ "role": "admin" \| "analyst" \| "viewer" }` | `200 { "user": { "id", "name", "email", "role" } }` |

Error statuses: `401 UNAUTHENTICATED`, `403 FORBIDDEN`,
`400 VALIDATION_ERROR`, `404 NOT_FOUND`, `500 INTERNAL_ERROR`. The server
validates request bodies with Zod; invalid bodies return `400` with a clear
message.

### 9.4 Frontend contracts

- Auth client: `createAuthClient({ basePath: "/api/auth" })` from
  `better-auth/react`; login via `authClient.signIn.email({ email, password })`;
  sign-out via `authClient.signOut()`; session via `authClient.getSession()`.
- Route guard: `_app` layout `beforeLoad` ensures session; unauthenticated users
  redirect to `/login`; authenticated users visiting `/login` redirect to
  `/dashboard`. `/users` checks `user:list` permission client-side and the API
  enforces 403 server-side.
- Dashboard symbol selection: instrument list comes from
  `GET /api/market/instruments`; selected symbol drives both
  `<tv-advanced-chart symbol={symbol}>` and the lightweight-charts series.
- TradingView web component: loader
  `https://widgets.tradingview-widget.com/w/en/tv-advanced-chart.js` in
  `index.html`; element `<tv-advanced-chart symbol="NASDAQ:AAPL" interval="1D" theme="dark">`
  styled via `--tv-widget-*` tokens from the brand kit in `styles.css`.
- lightweight-charts v5: `createChart(container, { autoSize: true, layout: { background: { color }, textColor }, grid, ... })`,
  `chart.addSeries(CandlestickSeries, options)`, sample OHLC generated
  deterministically per symbol (no network); cleanup `chart.remove()` on
  unmount.

## 10. UI/UX conventions

Every rule below carries its class and citation; full tables (UI, behavior,
API) are in [`compare-contrast.md`](compare-contrast.md).

| Surface / rule | Convention | Class | Citation |
| --- | --- | --- | --- |
| App shell | Left sidebar + top bar + content | `default` | dashboard report N=10: sidebar 10/10, topbar 10/10 |
| Auth | Dedicated login page | `default` | dashboard report: auth pages 10/10; decision record for login-only no sign-up (`hard` user) |
| Navigation | Dashboard, Settings, Users (admin) | `default` | dashboard route 6/10, settings 7/10; Users = RBAC user need |
| Dashboard layout | 90% charts | 10% selector grid | `hard` (user-stated) + `deviation` vs common dashboard layouts (decision record) |
| Chart views | Tabs: Advanced (TradingView web component) / Lightweight (lightweight-charts) | `default` | tabs 9/10 (Miller's Law); library choice deviation record |
| Loading | Spinner/skeleton on login, session, instruments, users | `default` | behavior report: spinners 10/10, skeletons 9/10; Doherty Threshold |
| Form errors | Inline field-level errors + form alert | `default` | inline validation 10/10; Postel's Law / Peak-End |
| Empty/error states | Short title + one line + one action | `hard` | corbi-ui heading law rule 8; behavior report empty states 9/10 |
| Selector | Visible filter/search input + grouped symbol list | `default` | visible filters 10/10; searchable combobox 10/10; Hick's Law |
| Role/status | Semantic role badges (admin/analyst/viewer) | `default` | semantic badges 9/10; Von Restorff |
| Destructive/sign-out | Sign out is secondary in user menu; role changes show toast + confirm for demotion | `default` | confirmation dialogs 9/10, toasts 7/10, overflow menus 9/10; Mental Model / Peak-End |
| Focus & motion | Visible `focus-visible` ring; reduced-motion media query disables transitions | `default` | focus management 8/10; reduced motion 5/10 (Doherty) |
| Headings | Exactly one H1 per view; H1→H2→H3 outline; no hero/essay copy | `hard` | corbi-ui typography-hierarchy.md (reason: screen-reader outline, anti-slop) |
| Brand | TradingView-inspired dark palette, Clash Display + Satoshi, Corbi logo | `hard` | `docs/brand/brand-kit.md` (user direction + AA verification) |
| UI library | shadcn/ui base + Stealth UI complex components via `@/components/ui/*` | `hard` | docs/lint-policy.md `corbi/ui-library-policy` |

Heading outlines (TOC test):

```text
Login:          H1 Sign in to Corbi
Dashboard:      H1 Market Dashboard → H2 Chart → H2 Symbols
Settings:       H1 Settings → H2 Profile → H2 Session
Users:          H1 Users → H2 Directory
Access denied:  H1 Access denied
```

## 11. Milestones

- [x] M1 — Founding docs, brand kit, SVG skill + logo assets, compare/contrast + decision records (spec §2, §4, §8.2, §10) — done-verified
- [x] M2 — Bun workspace scaffold: root workspaces, package manifests, `.env.example`, TS configs (spec §6 REQ-1/2/6, §8.2) — done-verified
- [x] M3 — Domain package: RBAC matrix, contracts, instrument catalog, tests (spec §6 REQ-3, §9.2) — done-verified
- [x] M4 — Backend: Hono + BetterAuth RBAC, env-seeded admin, login-only auth, guarded REST API (spec §6 REQ-4/5/6, §9.1–9.3) — done-verified
- [x] M5 — Frontend shell + auth: Vite/TanStack/Query, auth client, login page, route guards, app shell (spec §6 REQ-7, §9.4) — done-verified
- [x] M6 — Dashboard + admin: 90/10 grid, TradingView web component, lightweight-charts, selector, settings/users RBAC views (spec §6 REQ-8, §9.4, §10) — done-verified
- [x] M7 — shadcn + Stealth UI integration and lint compliance cleanup (spec §6 REQ-9/12) — done-verified
- [x] M8 — End-to-end verification + graduation: check, tests, build, live auth curl, browser flow, AGENTS/README graduation (spec §6 REQ-13/14, §12) — done-verified

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | Initiative folder has verbatim request, spec, compare/contrast, decision records, progress board + intake entry | File existence + content review | `progress/2026-12-16-*.md` |
| AC-2 | Brand kit + SVG skill + 4 logo variants exist and logos render | File check + browser screenshot of logo SVG | M1 entry |
| AC-3 | Compare/contrast cites live N=10 reports + dated demo observations; deviations have decision records | Review files and citations | M1 entry |
| AC-4 | Bun workspaces install latest verified versions without errors | `bun install` output + version check | M2 entry |
| AC-5 | Domain RBAC is pure and correct | `bun test` in `app/domain` | M3 entry |
| AC-6 | Backend auth/RBAC works: seeded admin sign-in 200 + cookie, wrong password 401, sign-up disabled, `/api/me` returns role/permissions, unauth 401, non-admin/forbidden 403, admin users list + role update work | Live server + curl transcript; backend tests | M4 entry |
| AC-7 | Frontend typechecks and builds cleanly | `bun run build` (tsc + vite) | M5/M6 entry |
| AC-8 | Browser flow passes: login page one H1, invalid login inline error, valid login → dashboard one H1, 90/10 grid visible, symbol switch updates charts, settings/users render, sign-out → login, admin route permission gate | `tools/browser` snapshots, outline, screenshots, console check | M8 entry |
| AC-9 | shadcn + Stealth UI installed under `components/ui`, app imports only `@/components/ui/*` | File check + oxlint pass | M7 entry |
| AC-10 | Repo gate green | `npm run check` output | M8 entry |
| AC-11 | TradingView web component + lightweight-charts render without console errors; chart cleanup on unmount | Browser console/snapshot evidence | M6/M8 entry |
| AC-12 | Graduation complete: bootstrap removed from AGENTS.md, README updated, board all `done-verified`, closing entry written | File check + `npm run check` | M8 entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| TradingView web components load external JS + market data | Widget fails if network/CSP blocks `widgets.tradingview-widget.com` | Loading placeholder inside custom element; lightweight-charts tab provides in-app chart; document external dependency |
| BetterAuth admin-plugin role config drift vs domain RBAC | Server permission checks disagree with domain matrix | Domain exposes `APP_STATEMENTS`; backend access-control composes `defaultStatements` + domain statements and tests `/api/me` permissions; domain tests lock matrix |
| Env-seeded admin + no sign-up is dev-centric | Single credential; rotation manual | Required env vars fail loudly; password hashed by BetterAuth; sign-up disabled; document rotation; auto-login deferred (user) |
| Stealth UI / shadcn generated source conflicts with lint (comments, default params, `??`) | `npm run check` fails on copied components | Run `npm run lint:fix`, rewrite defaults/`??` out of generated components; choose only needed Stealth components; keep generated route tree ignored |
| Bun workspaces vs existing npm-lockfile CI | `npm ci` could drift if lockfile stale | Keep root gate scripts intact; sync `package-lock.json` or document Bun-first workflow; verify `npm run check` |
| Generated `routeTree.gen.ts` may contain comments | `corbi/no-comments` fails build | Add generated route tree to oxlint `ignorePatterns`; never hand-edit |
| TradingView widgets live in closed shadow DOM | Cannot restyle internals freely | Use documented `--tv-widget-*` CSS tokens only; visual delta documented |
| lightweight-charts needs sized container | Chart collapses/zero height | `autoSize: true` with sized CSS grid container; ResizeObserver handled by library; verify in browser |
| Fontshare CDN fonts | Offline/failed CSS loses brand face | System fallback stack in kit; `display=swap`; self-hosting listed as future option |
| 90% charts / 10% selector is narrow on laptops | Selector unusable under ~1200px | Desktop 9fr/1fr with min 168px; stack selector below chart below 1024px; record assumption/open question |

## 14. Rollout and compatibility

- Fresh template; no users/data to migrate. No backward-compatibility shims or
  legacy code (banned by `corbi/no-backward-compat`).
- Dev run: local `.env` (gitignored) with required values; backend seeded admin
  on boot; frontend proxies `/api` to backend; both dev servers stopped after
  verification.
- Rollback: delete `app/*` product code, `.agents/skills/svg`, and the
  initiative/brand docs; restore `AGENTS.md` bootstrap/README status if needed.
- Graduation (final milestone): remove the FRESH-REPO BOOTSTRAP section from
  `AGENTS.md`, update `README.md` status from preparing to scaffolded, add
  SVG skill/tooling rows where relevant, log graduation in progress.

## 15. Open questions and decision log

**Open questions**

- Chart grid ratio wording: user wrote "grid 2:1 = 90 | 10 = charts | selector".
  Assumption: desktop columns are **90% charts | 10% selector** (`9fr / 1fr`),
  stacking below 1024px; confirm if "2:1" was meant literally instead.
- Auto-login for `tools/browser` is deferred until the user specifies it.
- Production auth hardening (DB adapter beyond local SQLite, password rotation,
  rate limiting) is out of scope for this foundation and needs a follow-up spec.
- Additional users beyond the env-seeded admin (invite/seed roles) to be
  clarified after the dashboard look is approved.

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Use staff-engineer folder `docs/2026-12-16-trading-dashboard-foundation/` and plan before code | User requested staff-engineer skill + docs folder/plan; repo hard rule spec before code | user + AGENTS.md |
| 2026-12-16 | RBAC (roles admin/analyst/viewer) instead of ABAC | User corrected: "LETS USE RBAC INSTEAD OF ABAC!" | user |
| 2026-12-16 | BetterAuth 1.7.30 admin plugin access control + domain RBAC matrix | Latest BetterAuth; admin plugin supports `createAccessControl`/`newRole` + permission checks; keeps domain framework-free | research + user RBAC |
| 2026-12-16 | Login-only email/password, sign-up disabled, admin seeded from required `.env` vars | User: ".env centric. no sign up!"; browser auto-login deferred | user |
| 2026-12-16 | Name "Corbi"; SVG skill + agent-created SVG logo variants | User: "install a skill svg skill and create a svg logo and name this app Corbi" | user |
| 2026-12-16 | TradingView-inspired dark-first palette; muted text AA-adjusted to `#8E93A3` | User: "follow trading view design!"; `#787B86` is 4.24:1 on `#131722`, fails AA body text | user + contrast check |
| 2026-12-16 | Fonts: Clash Display (headings) + Satoshi (body) from Fontshare | User authorized agent pick from Fontshare; both verified 200 on api.fontshare.com | user + Fontshare API |
| 2026-12-16 | Bun 1.4.5 workspaces with latest package versions from npm registry | User: "WE WILL BE USING BUN", "PLEASE INSTALL THE LATEST!" | user + registry check |
| 2026-12-16 | Layers `app/frontend`, `app/backend`, `app/domain`; no `apps/` | User + layer READMEs + hard constraint | user + AGENTS.md |
| 2026-12-16 | Hono backend on Bun; frontend proxies `/api` in dev | User: "THE BACKEND WILL BE HONO!"; same-origin cookies avoid cross-site issues | user + research |
| 2026-12-16 | Dashboard grid 90% charts / 10% selector; stacked below 1024px | User: "grid 2:1 = 90 \| 10 = charts \| selector!" — explicit 90/10 values taken as authoritative | user (assumption noted) |
| 2026-12-16 | Chart panel tabs: TradingView `<tv-advanced-chart>` web component (default) + lightweight-charts v5 view | User wants both lightweight-charts and TradingView web components; tabs follow 9/10 tabs evidence | user + docs/traidingview + report |
| 2026-12-16 | shadcn/ui base + Stealth UI complex components only via `@/components/ui/*` | Repo lint policy hard constraint | docs/lint-policy.md |
| 2026-12-16 | Use Zod 4.6.7 for backend request validation | 5/10 dashboards (50%) measured default; latest verified | dashboard report + registry |
| 2026-12-16 | No URL-synced symbol state in v1 | Only 1/10 (10%) in live report; keeping local state avoids an extra deviation while looks are the priority | behavior report + scope focus |
| 2026-12-16 | Reconciled up/down palette to live TradingView vars `#22AB94`/`#F23645` | Dated TradingView demo computed vars supersede the older `#26A69A`/`#EF5350` pair; AA verified (bg 6.24:1 / 4.59:1; error text on surface uses `#FF6B6B`) | dated demo 2026-12-16 + contrast script |
| 2026-12-16 | Root package manager = Bun (`bun.lock`), root `package-lock.json` removed, CI uses Bun | npm rejects `workspace:*` protocol used by Bun workspaces; user chose Bun; `npm run check` gate preserved | bun install + `npm ci --dry-run` error + user direction |
| 2026-12-16 | Stealth UI subset installed (`spinner`, `skeleton`, `empty-state`) with brand-mapped tokens | Larger Stealth components carry hundreds of defaults/`??` conflicting with the centralized lint policy; subset provides the complex feedback states while app shell uses shadcn primitives + brand tokens | research + lint gate |
| 2026-12-16 | Login guard cache handled with `queryClient.removeQueries(["me"])` | `ensureQueryData` returned a cached `null` from the `/login` guard after sign-in, bouncing back to `/login` | browser verification |
| 2026-12-16 | User menu label wrapped in `DropdownMenuGroup` | Base UI error #31 (`MenuGroupLabel` requires `Menu.Group`) found in browser, fixed and re-verified | browser console + Base UI source |

## 16. Definition of done

- [x] Every AC verified with evidence recorded in `progress/` (see M8 entry AC table)
- [x] All milestones `done-verified` (or `accepted-risk` with a log row)
- [x] Code, docs, and this spec agree with each other (file plan + decision log synced)
- [x] Closing progress entry written; handoff summary sent to the user
