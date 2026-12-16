# 2026-12-16 — M3 domain RBAC + contracts + instrument catalog

| Field | Value |
| --- | --- |
| Milestone | M3 — Domain package: RBAC matrix, contracts, instrument catalog, tests |
| Spec refs | §6 REQ-3, §9.2; AC-5 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Built framework-free `@corbi/domain` (zero frontend/backend/HTTP/DB imports):
  - `rbac.ts`: `APP_STATEMENTS` (dashboard:view, chart:view/configure,
    settings:view/manage, user:list/update), `ROLE_NAMES` admin/analyst/viewer,
    role statements, `isRoleName`, `parseRole`, `permissionsForRole` (defensive
    copy), `hasPermission` (throws on unknown role).
  - `contracts.ts`: API error envelope/codes, session/me/users/instruments/health
    response types, `UpdateUserRoleRequest`.
  - `instruments.ts`: 15 TradingView symbols across Stocks/Crypto/Forex/Futures
    plus `DEFAULT_SYMBOL` (`NASDAQ:AAPL`).
  - `index.ts`: public barrel.
  - `rbac.test.ts`: Bun tests for role matrix, defensive copy, fail-loud unknown
    roles, resource coverage, instrument uniqueness/categories/default symbol.

## Changed

| Path | Change |
| --- | --- |
| `app/domain/src/{rbac,contracts,instruments,index}.ts` | created |
| `app/domain/src/rbac.test.ts` | created |
| `app/domain/tsconfig.json` | created |

## Verification

```text
bun test (app/domain)
  (pass) rbac > admin has every app permission
  (pass) rbac > analyst can configure charts but cannot manage settings or users
  (pass) rbac > viewer can view dashboard and charts but cannot configure
  (pass) rbac > empty permission request is allowed
  (pass) rbac > permissionsForRole returns a defensive copy
  (pass) rbac > unknown roles fail loudly
  (pass) rbac > role statements cover every declared app resource
  (pass) instruments > catalog has unique symbols across every category
  (pass) instruments > default symbol exists in the catalog
  9 pass, 0 fail, 25 expect() calls

bun run typecheck (tsc --noEmit)
  exit 0 (no output)
```

## Decisions and blockers

- Decisions: domain owns the RBAC matrix; backend adapts it into BetterAuth
  access control; frontend only reads server-returned permission maps/types.
- Blockers: none.

## Next

- M4 — Hono + BetterAuth backend.
