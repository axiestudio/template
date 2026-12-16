# Progress index — Corbi trading dashboard foundation

Folder: `docs/2026-12-16-trading-dashboard-foundation/` · Spec: [`../spec.md`](../spec.md) · Request: [`../request.md`](../request.md)

**Overall status:** done-verified
**Current milestone:** complete (M1–M8 `done-verified`)
**Next action:** review the dashboard in the browser with the local `.env` admin credentials and confirm the 90/10 grid + brand look.
**Blockers:** none

## Milestone board

Statuses: `not-started` · `in-progress` · `blocked` · `done-verified` · `accepted-risk`.
`done-verified` requires an evidence link — file, test output, or check result.

| ID | Milestone | Spec ref | Status | Evidence | Updated |
| --- | --- | --- | --- | --- | --- |
| M1 | Founding docs, brand kit, SVG skill + logo assets, compare/contrast + decision records | §2, §4, §8.2, §10 | done-verified | [`2026-12-16-m1-foundation-docs-and-brand.md`](2026-12-16-m1-foundation-docs-and-brand.md) | 2026-12-16 |
| M2 | Bun workspace scaffold: root workspaces, package manifests, `.env.example`, TS configs | §6 REQ-1/2/6, §8.2 | done-verified | [`2026-12-16-m2-bun-workspace-scaffold.md`](2026-12-16-m2-bun-workspace-scaffold.md) | 2026-12-16 |
| M3 | Domain package: RBAC matrix, contracts, instrument catalog, tests | §6 REQ-3, §9.2 | done-verified | [`2026-12-16-m3-domain-rbac.md`](2026-12-16-m3-domain-rbac.md) | 2026-12-16 |
| M4 | Backend: Hono + BetterAuth RBAC, env-seeded admin, login-only auth, guarded REST API | §6 REQ-4/5/6, §9.1–9.3 | done-verified | [`2026-12-16-m4-backend-auth-rbac.md`](2026-12-16-m4-backend-auth-rbac.md) | 2026-12-16 |
| M5 | Frontend shell + auth: Vite/TanStack/Query, auth client, login page, route guards, app shell | §6 REQ-7, §9.4 | done-verified | [`2026-12-16-m5-frontend-shell-auth.md`](2026-12-16-m5-frontend-shell-auth.md) | 2026-12-16 |
| M6 | Dashboard + admin: 90/10 grid, TradingView web component, lightweight-charts, selector, settings/users RBAC views | §6 REQ-8, §9.4, §10 | done-verified | [`2026-12-16-m6-dashboard-and-rbac-views.md`](2026-12-16-m6-dashboard-and-rbac-views.md) | 2026-12-16 |
| M7 | shadcn + Stealth UI integration and lint compliance cleanup | §6 REQ-9/12 | done-verified | [`2026-12-16-m7-shadcn-stealth-lint.md`](2026-12-16-m7-shadcn-stealth-lint.md) | 2026-12-16 |
| M8 | End-to-end verification + graduation | §6 REQ-13/14, §12 | done-verified | [`2026-12-16-m8-verification-and-graduation.md`](2026-12-16-m8-verification-and-graduation.md) | 2026-12-16 |

## Entries

- [`2026-12-16-m8-verification-and-graduation.md`](2026-12-16-m8-verification-and-graduation.md) — final checks, AC table, graduation, remaining risks
- [`2026-12-16-m7-shadcn-stealth-lint.md`](2026-12-16-m7-shadcn-stealth-lint.md) — shadcn + Stealth UI, lint cleanup
- [`2026-12-16-m6-dashboard-and-rbac-views.md`](2026-12-16-m6-dashboard-and-rbac-views.md) — dashboard, charts, selector, settings/users
- [`2026-12-16-m5-frontend-shell-auth.md`](2026-12-16-m5-frontend-shell-auth.md) — frontend shell, login, guards
- [`2026-12-16-m4-backend-auth-rbac.md`](2026-12-16-m4-backend-auth-rbac.md) — Hono + BetterAuth RBAC backend
- [`2026-12-16-m3-domain-rbac.md`](2026-12-16-m3-domain-rbac.md) — domain RBAC/contracts/tests
- [`2026-12-16-m2-bun-workspace-scaffold.md`](2026-12-16-m2-bun-workspace-scaffold.md) — Bun workspace + latest deps
- [`2026-12-16-m1-foundation-docs-and-brand.md`](2026-12-16-m1-foundation-docs-and-brand.md) — docs, brand kit, SVG skill/logo, compare/contrast
- [`2026-12-16-intake-and-spec.md`](2026-12-16-intake-and-spec.md) — intake + spec written

## How this folder is maintained

- Entries are append-only; corrections go in a new entry.
- Scope changes: decision-log row in `../spec.md` first, then work.
- Update this board in the same step as finishing a milestone.
