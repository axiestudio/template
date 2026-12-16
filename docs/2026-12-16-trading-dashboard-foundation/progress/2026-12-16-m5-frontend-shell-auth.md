# 2026-12-16 — M5 frontend shell + login + route guards

| Field | Value |
| --- | --- |
| Milestone | M5 — Frontend shell + auth: Vite/TanStack/Query, auth client, login page, route guards, app shell |
| Spec refs | §6 REQ-7, §9.4; AC-7/8 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Vite 8 + React 19 + TanStack Router file-based routes + TanStack Query +
  Tailwind v4 configured (`@` alias, `/api` proxy to `localhost:4000`).
- BetterAuth React client (`basePath: "/api/auth"`), typed API client with error
  envelope parsing, TanStack Query options (`me`, `instruments`, `users`),
  `useSignOut` hook, UI permission helper, debounced-value hook.
- Login page (`/login`): one H1 "Sign in to Corbi", email/password form, inline
  empty/format validation, submit busy state using Stealth `Spinner`, API error
  alert, no sign-up UI, Fontshare fonts + Corbi reversed logo.
- Auth guard: `_app` pathless layout `beforeLoad` ensures `/api/me`; unauthenticated
  requests redirect to `/login`; authenticated `/login` redirects to `/dashboard`.
- App shell: left sidebar (Dashboard, Settings, admin-only Users), topbar with
  role badge and user menu (group-wrapped label fix for Base UI #31), mobile nav,
  sign-out with cache clear + redirect + toast.
- Fixed login session cache bug: `removeQueries(["me"])` before navigating so
  the guard fetches the fresh session (previously stale cached `null` bounced
  back to `/login`).

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/{vite.config.ts,index.html,components.json}` | created |
| `app/frontend/src/{main.tsx,router.tsx,styles.css}` | created; routeTree generated |
| `app/frontend/src/lib/{auth-client,api,queries,permissions,use-debounced-value,use-sign-out,utils}.ts` | created |
| `app/frontend/src/routes/{__root,index,login,_app}.tsx` | created |
| `app/frontend/src/components/{app-shell,login-form,role-badge}.tsx` | created |
| `app/frontend/public/brand/*.svg` | created |

## Verification

```text
bun run build (app/frontend): vite build + tsc --noEmit -> exit 0
  built in 1.30s; 3347 modules transformed

Browser (headless Chrome 159, http://localhost:5173, 1440x900):
  /login snapshot:
    heading "Sign in to Corbi" [level=1]
    textbox Email, textbox Password, button Sign in
    "Accounts are managed by the workspace administrator."
  wrong password submit -> alert "Invalid email or password" (inline alert)
  admin sign-in -> /dashboard reached; toast "Signed in."
  unauthenticated /users -> redirected to /login
  sign-out via user menu -> /login + toast "Signed out."
  /login screenshot: tools/browser/artifacts/corbi-login.png
  Base UI #31 observed on user menu -> fixed with DropdownMenuGroup; menu opens
  with group header, Settings, Sign out.
```

## Decisions and blockers

- Decisions: login redirect uses `removeQueries` (not invalidate) because
  `ensureQueryData` returns cached null; no URL-synced redirect target in v1.
- Blockers: none.

## Next

- M6 — dashboard grid, charts, selector, settings/users views.
