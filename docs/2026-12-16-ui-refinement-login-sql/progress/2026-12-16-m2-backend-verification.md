# 2026-12-16 — M2 backend verification (env admin, SQL, auto-login)

| Field | Value |
| --- | --- |
| Milestone | M2 — backend `.env` admin update, SQL PRAGMAs/seed/tests, dev auto-login endpoint |
| Spec refs | REQ-2–5, AC-3 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](../00-index.md) |
| Ledger | [`agents/00-coordination.md`](agents/00-coordination.md) |

## Done

- Peer session `Full Stack Scaffold` implemented the M2 backend changes; this
  session (`corbi-9e88`) verified them independently with real runs:
  - `app/backend/src/db.ts` applies `PRAGMA journal_mode = WAL`,
    `foreign_keys = ON`, `busy_timeout = 5000` via `configureDatabase`.
  - `app/backend/src/env.ts` requires `AUTO_LOGIN_ENABLED` (`parseBoolean`,
    no default) and exposes `autoLoginEnabled`.
  - `app/backend/src/app.ts` adds `POST /api/dev/auto-login`: 403 error
    envelope when disabled, otherwise signs in the env admin through
    BetterAuth and forwards the JSON + `Set-Cookie`.
  - `.env` carries the `AUTO_LOGIN_ENABLED` key; `.env.example` documents it as
    `false` with no real credentials.
- Backend suite now covers AC-3: PRAGMA + BetterAuth schema, idempotent seed,
  auto-login 200 + cookie, disabled-flag 403.

## Changed

| Path | Change |
| --- | --- |
| `app/backend/src/{db,env,app}.ts`, `app.test.ts`, `.env`, `.env.example` | by `Full Stack Scaffold` — verified, not edited by me |
| `progress/2026-12-16-m2-backend-verification.md` | created — this entry |
| `progress/agents/00-coordination.md` | modified — M2 claim marked done-verified |

## Verification

```text
npm run test:backend  (bun test v1.4.5)
  (pass) health endpoint is public
  (pass) unauthenticated API calls return the error envelope
  (pass) bad credentials are rejected
  (pass) sign-up is disabled
  (pass) seeded admin can sign in and receives RBAC permissions
  (pass) viewer is forbidden from admin APIs and admin can change their role
  (pass) sqlite pragmas are applied and the better-auth schema exists
  (pass) env admin seed is idempotent
  (pass) dev auto-login returns a session cookie and the admin session when enabled
  (pass) dev auto-login is forbidden when disabled
  10 pass, 0 fail

npm run test:domain  -> 9 pass, 0 fail
npm run build:frontend -> vite 8.4.4 built in 3.43s (exit 0)
npm run check -> structure OK; oxlint 0 warnings, 0 errors (83 files); lint tests 98/98

live probe (peer dev server on :4000, no secrets printed):
  GET  /api/health           -> 200
  POST /api/dev/auto-login    -> 200, set-cookie present
  GET  /api/me (cookie)       -> role admin, email matches env ADMIN_EMAIL
                                permissions: dashboard, chart, settings, user
.env key names only: PORT, DATABASE_PATH, BETTER_AUTH_URL, FRONTEND_ORIGIN,
  BETTER_AUTH_SECRET, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, AUTO_LOGIN_ENABLED
```

## Decisions and blockers

- Decisions: none new; verification used the peer's running dev server rather
  than spawning a competing one on port 4000.
- Blockers: none for M2. The listener PID changed mid-probe (peer restart);
  retried and got 200.

## Next

- M3/M4: `Trading Dashboard UI` still needs the literal 2:1 grid
  (`minmax(0,2fr) minmax(0,1fr)`) and the `/auto-login` frontend route
  (REQ-6/8). Messaged; re-verify when it lands.
