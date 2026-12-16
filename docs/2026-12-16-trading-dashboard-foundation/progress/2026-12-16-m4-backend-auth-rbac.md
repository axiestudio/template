# 2026-12-16 — M4 Hono + BetterAuth RBAC backend

| Field | Value |
| --- | --- |
| Milestone | M4 — Backend: Hono + BetterAuth RBAC, env-seeded admin, login-only auth, guarded REST API |
| Spec refs | §6 REQ-4/5/6, §9.1–9.3; AC-6 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Built `@corbi/backend`:
  - `env.ts` — required env parsing with loud failures (port range, URL parse,
    32+ char secret, email shape, 8+ char password); zero silent defaults.
  - `db.ts` — `bun:sqlite` database at `DATABASE_PATH` with directory creation.
  - `access-control.ts` — `createAccessControl` composing BetterAuth admin
    `defaultStatements` (user/session) with domain `APP_STATEMENTS`; roles
    admin/analyst/viewer (admin gets admin-plugin user/session statements).
  - `auth.ts` — BetterAuth 1.7.30 with `emailAndPassword.enabled: true`,
    `disableSignUp: true`, admin plugin (`ac`, `roles`, `defaultRole: "viewer"`),
    trusted frontend origin, `/api/auth` base path.
  - `seed-admin.ts` — idempotent env-seeded admin (`auth.api.createUser` on
    first boot; existing admin gets name/role/password synced from env with
    BetterAuth password hashing).
  - `app.ts` — Hono app: CORS, BetterAuth handler, session middleware,
    `requirePermission` factory, health, `/api/me`, `/api/market/instruments`,
    `/api/admin/users`, `PATCH /api/admin/users/:id/role` (Zod-validated),
    consistent error envelope + 404 + onError.
  - `index.ts` — runs `getMigrations(authConfig).runMigrations()`, seeds admin,
    exports Bun server `{ port, fetch }`.
  - `app.test.ts` — in-memory `bun:sqlite` integration tests (health, 401
    envelope, bad creds 401, sign-up disabled 400, admin login + RBAC
    permissions + instruments + users, viewer 403, role update + validation).

## Changed

| Path | Change |
| --- | --- |
| `app/backend/src/{env,db,access-control,auth,seed-admin,app,index}.ts` | created |
| `app/backend/src/app.test.ts` | created |
| `app/backend/tsconfig.json` | created |

## Verification

```text
bun test (app/backend)
  (pass) corbi backend > health endpoint is public
  (pass) corbi backend > unauthenticated API calls return the error envelope
  (pass) corbi backend > bad credentials are rejected
  (pass) corbi backend > sign-up is disabled
  (pass) corbi backend > seeded admin can sign in and receives RBAC permissions
  (pass) corbi backend > viewer is forbidden from admin APIs and admin can change their role
  6 pass, 0 fail, 27 expect() calls

Live server (bun --env-file=.env app/backend/src/index.ts):
  GET /api/health -> 200 {"status":"ok"}
  POST /api/auth/sign-in/email wrong password -> 401 INVALID_EMAIL_OR_PASSWORD
  POST /api/auth/sign-up/email -> 400 EMAIL_PASSWORD_SIGN_UP_DISABLED
  POST /api/auth/sign-in/email admin@corbi.local -> 200 + httpOnly session cookie
  GET /api/me -> 200 role admin, permissions user ["list","update"], chart ["view","configure"]
  GET /api/market/instruments -> 200 (15 instruments, defaultSymbol NASDAQ:AAPL)
  GET /api/admin/users -> 200 (admin row)
  GET /api/me, /api/admin/users without cookie -> 401 UNAUTHENTICATED envelope
  viewer login -> 200; GET /api/admin/users -> 403 FORBIDDEN
  admin PATCH viewer->analyst -> 200; viewer /api/me -> role analyst, user []
  PATCH role bogus -> 400 VALIDATION_ERROR; PATCH viewer->viewer -> 200

Fresh boot: stopped server, removed data/, restarted ->
  health 200; admin login 200; /api/admin/users -> only Corbi Admin seeded.
  Server stopped after verification.
```

## Decisions and blockers

- Decisions: env-seeded admin syncs role/name/password on boot; admin plugin
  user/session statements preserved while domain statements cover app resources.
- Blockers: none. Note: BetterAuth logs a rate-limit warning when a request has
  no client IP header (tests pass distinct `x-forwarded-for` values).

## Next

- M5 — frontend shell, login, route guards.
