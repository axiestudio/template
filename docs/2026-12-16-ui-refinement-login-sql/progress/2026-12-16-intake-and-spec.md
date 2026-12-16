# 2026-12-16 — Intake, research, spec, compare/contrast, decisions

| Field | Value |
| --- | --- |
| Milestone | M1 — Intake + spec + docs |
| Spec refs | §1–§7, REQ-1 |
| Status after this entry | in-progress (docs done; implementation pending) |
| Index | [`00-index.md`](00-index.md) |

## Done

- Read `AGENTS.md`, `.agents/skills/{staff-engineer,corbi-ui,ui-behavior,jakobs-law}`,
  `docs/lint-policy.md`, `docs/brand/brand-kit.md`, and the full foundation
  initiative `docs/2026-12-16-trading-dashboard-foundation/`.
- Read live reports `tools/reports/2026-12-16-dashboard-benchmark.md` (N=10)
  and `tools/reports/2026-12-16-ui-behavior-benchmark.md` (N=10).
- Inspected TradingView vendored docs and the live web-component loaders
  2026-12-16:
  - `https://widgets.tradingview-widget.com/w/en/tv-advanced-chart.js`
    (4846 bytes; attributes `symbol`, `interval`, `theme`, `chartType`, …;
    interval `1D`→`D` / `1W`→`W` / `1M`→`M`, raw resolutions pass through).
  - `https://widgets.tradingview-widget.com/w/en/tv-ticker-tape.js`
    (3073 bytes; attributes `symbols`, `direction`, `item-size`, `theme`, …).
- Verified current app state locally (dev servers running):
  - `GET /api/health` 200 `{"status":"ok"}`; frontend 200.
  - Existing `.env` admin `admin@corbi.local` sign-in 200 and `/api/me` 200
    with RBAC map; browser login flow lands on `/dashboard`; TradingView
    `<tv-advanced-chart>` renders in shadow DOM; no console errors.
  - SQLite `data/corbi.sqlite` tables: `user` (with `role`, `banned`,
    `banReason`, `banExpires`), `session`, `account`, `verification` + indexes;
    single row `admin@corbi.local` role `admin`.
  - Current screenshots: `tools/browser/artifacts/login-before.png`,
    `dashboard-before.png` (grid measured visually ~90/10, selector ~127 px).
- Peer session coordination: messaged `Full Stack Scaffold`; it confirmed the
  foundation is finished, no edits in flight, and noted changing
  `ADMIN_EMAIL` leaves the old admin row unless `data/corbi.sqlite` is reset.
- Wrote `request.md` (verbatim with password redacted), `spec.md`,
  `compare-contrast.md`, decision records 01 (2:1 grid) and 02 (dev
  auto-login), and this progress board.
- Delegated implementation:
  - Backend/SQL/env/auto-login → peer session `Full Stack Scaffold`.
  - Dashboard UI (2:1 grid, TradingView components, quotes, selector) →
    subagent A.
  - Shell/login/`/auto-login`/settings/users polish → subagent B.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-ui-refinement-login-sql/request.md` | New — verbatim request (password redacted) |
| `docs/2026-12-16-ui-refinement-login-sql/spec.md` | New — implementation-ready spec |
| `docs/2026-12-16-ui-refinement-login-sql/compare-contrast.md` | New — UI/behavior/API compare/contrast |
| `docs/2026-12-16-ui-refinement-login-sql/decisions/01-chart-selector-grid-2-1.md` | New — 2:1 grid decision |
| `docs/2026-12-16-ui-refinement-login-sql/decisions/02-dev-auto-login.md` | New — dev auto-login decision |
| `docs/2026-12-16-ui-refinement-login-sql/progress/00-index.md` | New — milestone board |
| `docs/2026-12-16-ui-refinement-login-sql/progress/2026-12-16-intake-and-spec.md` | New — this entry |

## Verification

```text
health:    GET http://localhost:4000/api/health -> 200 {"status":"ok"}
frontend:  GET http://localhost:5173/ -> 200
login api: POST /api/auth/sign-in/email (old env admin) -> 200, /api/me -> 200
browser:   login -> http://localhost:5173/dashboard; TradingView iframe/canvas rendered; console clean
sqlite:    tables user/session/account/verification; 1 user admin@corbi.local role=admin
browser tool check: node/agent-browser/Obscura/Chrome all READY
loader probes 2026-12-16: tv-advanced-chart.js 4846 bytes, tv-ticker-tape.js 3073 bytes
```

## Decisions and blockers

- Grid ratio clarified to literal 2:1 (decision 01, supersedes foundation 05).
- Dev auto-login in scope, env-gated (decision 02).
- Blockers: none.

## Next

- M2: backend `.env` admin + SQL hardening + auto-login endpoint + tests.
- M3/M4: frontend implementation via subagents; then integration verification.
