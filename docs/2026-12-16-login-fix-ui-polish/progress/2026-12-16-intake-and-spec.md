# 2026-12-16 — intake, login diagnosis, spec + compare/contrast

| Field | Value |
| --- | --- |
| Milestone | M1 — Intake, diagnosis, spec + compare/contrast addendum, progress board |
| Spec refs | §2, §4, §10, REQ-10; AC-8 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Created follow-up initiative folder with verbatim `request.md`, derived topic
  and hard constraints from `AGENTS.md`/`.agents`.
- Re-read foundation initiative (`docs/2026-12-16-trading-dashboard-foundation/`),
  brand kit, lint policy, and existing login/dashboard/shell source.
- Diagnosed login: with dev servers running, `GET /api/health` → 200;
  `POST /api/auth/sign-in/email` with `admin@corbi.local` /
  `corbi-dev-password-2026` → 200 via curl; local SQLite has only that seeded
  admin. Headless Chrome: unknown credentials show `Invalid email or password`
  alert; valid admin login reaches `/dashboard`. Identified UX failures:
  non-success paths can be unclear/quiet (backend unreachable / untrusted origin
  / wrong seeded account), alert is easy to miss, and form lacks show/hide,
  caps-lock, field icons, and clear helper context.
- Wrote `spec.md` (REQ-1…REQ-10, evidence table, file plan, milestones,
  AC-1…AC-8, risks, decision log) and `compare-contrast.md` addendum referencing
  the foundation reports + dated 2026-12-16 TradingView/Grafana observations.
- Defined the polish direction: conventional centered login card elevated with
  brand mark, field icons, password reveal, caps-lock hint, prominent error
  alert, and compact local market ticker strip; dashboard gains a Lightweight
  quote/OHLC strip, dense watchlist selector with ticker + local change%,
  segmented chart tabs, and refined shell; Settings/Users align visually.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-login-fix-ui-polish/request.md` | created — verbatim request |
| `docs/2026-12-16-login-fix-ui-polish/spec.md` | created — implementation-ready spec |
| `docs/2026-12-16-login-fix-ui-polish/compare-contrast.md` | created — evidence addendum |
| `docs/2026-12-16-login-fix-ui-polish/progress/00-index.md` | created — milestone board |
| `docs/2026-12-16-login-fix-ui-polish/progress/2026-12-16-intake-and-spec.md` | created — this entry |

## Verification

```text
Backend + frontend dev servers running (shared local environment):
  curl GET /api/health -> HTTP 200
  curl POST /api/auth/sign-in/email (admin@corbi.local) -> HTTP 200 user role admin
  sqlite user table -> [{ email: "admin@corbi.local", name: "Corbi Admin", role: "admin" }]
  browser: unknown email -> alert "Invalid email or password" (path /login)
  browser: admin login -> path /dashboard, H1 "Market Dashboard"
Reproduced no-silent-failure gaps in code: plain alert, no network/origin mapping,
no password reveal, sparse auth/dashboard UI.
```

## Decisions and blockers

- Decisions: keep centered auth card + ticker strip; quote strip in Lightweight
  view only using deterministic local series (no mismatch with live TradingView
  widget); preserve 90/10 grid and heading outlines. Logged in spec §10.
- Blockers: none. Note: local `.env` admin email remains `admin@corbi.local` at
  this moment; credential rotation is outside this initiative.

## Next

- M2 — login reliability + login UI polish.
