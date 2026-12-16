# Decision record — login-only auth with env-seeded admin (no sign-up)

## The convention and its evidence class

- **Convention:** top dashboards ship auth pages (login/signup) — 10/10
  (100%) detected, a measured default; most support self-service sign-up or
  account provisioning flows.
- **Class:** `hard` user constraint (explicit product decision), deviating
  from the sign-up convention.
- **Evidence:** `tools/reports/2026-12-16-dashboard-benchmark.md`, Layout
  pattern section: Auth pages (login/signup) 10/10 (100%), N=10; auth
  approach section: auth/session layer 4/10, stateless JWT 4/10.
- **User direction:** "PROPER LOGIN = FOR NOW HAVE A .env centric. no sign up!
  create a auto login later for our browser tool!"
  and "LETS USE RBAC INSTEAD OF ABAC!".

## Corbi's deviation

Corbi ships a dedicated `/login` page only. BetterAuth's email/password
provider is enabled with sign-up disabled; one admin user is seeded at backend
boot from required `.env` values (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`)
and assigned the `admin` RBAC role. Roles (`admin`, `analyst`, `viewer`) exist
in the domain matrix and BetterAuth access control; the admin can change roles
through the RBAC-guarded Users page. No sign-up UI/route. Browser-tool
auto-login is deferred.

## Why

Explicit user scope for the foundation: credentials stay env-centric for now,
sign-up is unnecessary and would widen the attack surface before the dashboard
looks are approved. RBAC is still "proper auth": sessions, hashed passwords,
server-enforced permissions, and role-aware UI.

## Cost to users

Only the seeded admin can sign in until more accounts/roles are provisioned
(future admin API/seed work). There is no self-service recovery.

## Softening the change

Login page keeps the conventional email + password form with inline
validation, loading state, and clear error alert; Settings shows the signed-in
user's role/permissions so RBAC is visible; the login page states credentials
are workspace-managed. Auto-login for the browser tool can be added later
without changing the session model.

## Review trigger

Before any production/shared deployment, or when the user requests additional
users/roles or browser-tool auto-login; revisit sign-up/invite flows and
secret rotation then.
