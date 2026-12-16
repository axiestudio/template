# Decision record — env-gated dev auto-login for the browser tool

## The convention and its evidence class

- **Convention:** auth pages are a measured default (10/10 in
  `tools/reports/2026-12-16-dashboard-benchmark.md`); top dashboards do not
  ship a public auto-login endpoint. Passwordless/dev bypass flows are
  normally out-of-band test fixtures, not product UI.
- **Class:** `deviation` from the public login convention, constrained as a
  `hard` dev-only feature controlled by an explicit env flag; foundation
  decision 04 deferred browser-tool auto-login until requested.
- **Evidence:** `tools/reports/2026-12-16-dashboard-benchmark.md` Layout
  patterns (auth pages 10/10) and Auth approach (auth/session layer 4/10,
  stateless JWT 4/10); `tools/reports/2026-12-16-ui-behavior-benchmark.md`
  (Doherty Threshold spinner/busy state 10/10).
- **User direction:** foundation: "create a auto login later for our browser
  tool!"; this request: "i want the .env admin = … <-- update the auto login!".

## Corbi's decision

- New required env `AUTO_LOGIN_ENABLED` (`"true"` | `"false"`, no default).
- `POST /api/dev/auto-login` (Hono):
  - when `AUTO_LOGIN_ENABLED=false` → `403` error envelope
    `{ error: { code: "FORBIDDEN", message: "Dev auto-login is disabled." } }`;
  - when `true` → signs in `ADMIN_EMAIL`/`ADMIN_PASSWORD` through the same
    BetterAuth `sign-in/email` handler used by the login form and forwards
    the `200` JSON + `Set-Cookie` session cookie; failure → `500` envelope.
- Frontend `/auto-login` route calls the endpoint with credentials, clears
  the cached `me` query, and navigates to `/dashboard`; busy state while
  pending; one-H1 error view with a link to `/login` when disabled/failed.
- `/login` remains the normal manual form (no bypass there). Browser-tool
  workflow: open `http://localhost:5173/auto-login` → lands signed in on the
  dashboard.

## Why

The user needs the browser tool to inspect the authenticated UI without
manual typing, using the env-seeded admin. Reusing BetterAuth's sign-in
handler keeps one session model, one cookie format, and the same RBAC role
resolution as the manual login.

## Cost to users

Anyone who can reach a dev server with `AUTO_LOGIN_ENABLED=true` can obtain
the seeded admin session. This is acceptable for local development only; the
flag must be `false` (and the env is required) outside local dev.

## Softening the change

The endpoint fails loudly when disabled; credentials never appear in frontend
code or responses; the manual `/login` page stays unchanged and default;
`/auto-login` shows a clear disabled/failed state linking back to `/login`.

## Review trigger

Before any shared/production deployment: set `AUTO_LOGIN_ENABLED=false` and
remove/guard the dev route at the deployment edge; revisit if a browser-tool
test fixture/session injection replaces it.
