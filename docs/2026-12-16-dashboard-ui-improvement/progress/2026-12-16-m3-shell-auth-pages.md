# 2026-12-16 — M3 shell, login, /auto-login, settings, users

| Field | Value |
| --- | --- |
| Milestone | M3 — Shell, login, `/auto-login`, settings, users |
| Spec refs | REQ-6–9 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- `AppShell`: 48 px topbar with `Workspace › <current page>` context on
  the left (replaces the floating "Workspace" word), 216 px sidebar
  (`w-54`) with brand lockup, "Workspace" section label, 36 px nav items
  with active accent, footer; mobile icon nav wrapped in tooltips; user
  name max width 44; role badge + user menu unchanged; main keeps
  `p-3 sm:p-4`.
- `login-form.tsx`: email placeholder changed from the old admin address
  (`admin@corbi.local`) to `name@company.com`; heading, inline validation,
  password reveal, caps-lock hint, alert, spinner and toasts kept.
- `login.tsx`: 2x2 market snapshot strip now passes
  `<MarketTickerStrip variant="grid" />`.
- `routes/auto-login.tsx` (new): POSTs `/api/dev/auto-login` with
  credentials, clears the `me` query, navigates to `/dashboard`; shows a
  spinner + H1 "Signing in…" while waiting; failure view has one H1
  "Sign in failed", the API message, and a link to `/login`. Route tree
  regenerated (`/auto-login` present in `routeTree.gen.ts`).
- `_app.users.tsx`: Directory header row with count badge + filter input
  (debounced 120 ms, clear button, `aria-label="Filter users"`), filtered
  rows, "No users match" empty state with Clear filter; role confirm
  dialog + toast unchanged; spacing aligned with Settings (`gap-3`).
- `_app.settings.tsx`: spacing aligned (`gap-3`), heading outline
  unchanged.

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/src/components/app-shell.tsx` | topbar page context, sidebar section label + sizing, mobile tooltips |
| `app/frontend/src/components/login-form.tsx` | placeholder fix |
| `app/frontend/src/routes/login.tsx` | ticker strip variant prop |
| `app/frontend/src/routes/auto-login.tsx` | new route |
| `app/frontend/src/routes/_app.users.tsx` | directory filter, count, no-results state, spacing |
| `app/frontend/src/routes/_app.settings.tsx` | spacing |
| `app/frontend/src/routeTree.gen.ts` | regenerated with `/auto-login` |

## Verification

```text
browser (Obscura headless, 1280x720):
  /login: H1 "Sign in to Corbi"; email placeholder "name@company.com";
          outline ["H1:Sign in to Corbi"]; screenshot ui-after-login.png
  /auto-login (after POST /api/dev/auto-login 200): redirected to /dashboard
  topbar after Settings navigation: "Workspace | Settings | Admin | SJ | Stefan John Miranda"
  reload on /settings: stays on /settings (session persists), H1 Settings
  outline settings: H1 Settings -> H2 Profile -> H3 Permissions -> H2 Session
  outline users:    H1 Users -> H2 Directory; table 1 row; count badge "1";
                    filter "zzz" -> "No users match" + Clear filter -> restores row
  errors: none; console: none (Vite debug only); 5xx: none;
  4xx: only pre-login GET /api/me 401
```

## Decisions and blockers

- Decisions: none new.
- Blockers: none.

## Next

- M4: final gate rerun, screenshot review, closeout.
