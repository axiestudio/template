# 2026-12-16 — M2 backend: env admin, SQL hardening, dev auto-login

| Field | Value |
| --- | --- |
| Milestone | M2 — Backend env admin, SQL, auto-login |
| Spec refs | REQ-2–REQ-5, §5.1, AC-2–AC-4 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- `.env` (gitignored) updated: `ADMIN_NAME=Stefan John Miranda`,
  `ADMIN_EMAIL=stefanjohnmiranda3@gmail.com`, the user-provided password,
  `AUTO_LOGIN_ENABLED=true`. `.env.example` documents `AUTO_LOGIN_ENABLED=false`
  with placeholder admin values (no real credentials).
- `env.ts` requires `AUTO_LOGIN_ENABLED` to be exactly `true`/`false` (no default).
- `db.ts` applies SQLite PRAGMAs `journal_mode=WAL`, `foreign_keys=ON`,
  `busy_timeout=5000` via `configureDatabase`.
- `app.ts` exports `createApp({ autoLoginEnabled })` + `POST /api/dev/auto-login`:
  403 error envelope when disabled; when enabled, signs in the env admin through
  BetterAuth and forwards the JSON + `Set-Cookie`; failure → 500 envelope.
- `app.test.ts` covers schema tables/indexes, FK pragma, WAL on a file DB,
  idempotent seed, enabled auto-login (cookie → `/api/me` admin), disabled 403.
- Old stale DB reset locally (backend stopped, `data/corbi.sqlite*` removed) and
  backend restarted with the new env; only the new admin exists.

## Changed

| Path | Change |
| --- | --- |
| `.env` | admin credentials + `AUTO_LOGIN_ENABLED=true` |
| `.env.example` | `AUTO_LOGIN_ENABLED=false`, placeholder admin |
| `app/backend/src/env.ts` | strict boolean parsing for auto-login |
| `app/backend/src/db.ts` | `configureDatabase` PRAGMAs |
| `app/backend/src/app.ts` | `createApp` factory + dev auto-login route |
| `app/backend/src/app.test.ts` | SQL/seed/auto-login tests |
| `data/corbi.sqlite` | local DB reset and re-seeded (gitignored) |

## Verification

```text
SQLITE (fresh file):
  PRAGMA journal_mode -> wal
  tables: account, session, user, verification
  users: [{ name: "Stefan John Miranda", email: "stefanjohnmiranda3@gmail.com", role: "admin" }]

HTTP:
  POST /api/auth/sign-in/email (new admin) -> 200
  GET  /api/me (cookie) -> 200 admin + permissions {dashboard:[view], chart:[view,configure], settings:[view,manage], user:[list,update]}
  POST /api/dev/auto-login -> 200 (+ Set-Cookie)
  GET  /api/me after auto-login -> 200 same admin
  Same via Vite proxy :5173 -> auto-login 200 (1 cookie), /api/me 200

Browser:
  /auto-login -> http://localhost:5173/dashboard, topbar "SJ Stefan John Miranda", role Admin

Tests:
  bun run test:backend -> 10 pass, 0 fail, 41 expect() calls
  bun run test:domain  -> 9 pass, 0 fail, 25 expect() calls
  npm run check        -> structure OK; 0 warnings / 0 errors (88 files); 98/98 lint tests
```

## Decisions and blockers

- Decisions: see spec decision log (2:1 grid, dev auto-login, DB reset).
- Blockers: none. Note: BetterAuth rate-limits repeated sign-in/auto-login calls
  (expected); single calls measure ~24–450 ms, well under the Doherty <400 ms
  target except one cold 446 ms sample.

## Next

- M3/M4 frontend results from the UI subagents, then M5 integration verification.
