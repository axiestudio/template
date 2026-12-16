# 2026-12-16 — M8 final verification, graduation, closeout

| Field | Value |
| --- | --- |
| Milestone | M8 — End-to-end verification + graduation |
| Spec refs | §6 REQ-13/14, §12, §16; AC-1…AC-12 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Final automated gate after all UI fixes:
  `npm run check` (structure + oxlint + lint-plugin tests),
  `bun run test:domain`, `bun run test:backend`, `bun run build:frontend`
  (Vite build + `tsc --noEmit`).
- Verified a fresh database boot: removed `data/`, restarted backend; SQLite
  migrations created tables, env-seeded admin was created, login 200,
  `/api/admin/users` returned only the admin.
- Stopped all background dev servers; confirmed ports 4000/5173 return HTTP 000
  and `shell_tasks` shows all tasks stopped (SIGTERM).
- Graduated the repo: removed the FRESH-REPO BOOTSTRAP section from `AGENTS.md`,
  added `svg` to skill routing, updated `README.md` (status, stack, auth/RBAC,
  layout, skills, commands, docs), CI switched to Bun + workspace checks.
- Removed obsolete root `package-lock.json` (`workspace:*` unsupported by npm);
  `bun.lock` is the lockfile. Local `.env` remains gitignored; cookie jars removed.

## Changed

| Path | Change |
| --- | --- |
| `AGENTS.md` | bootstrap removed; title + skill routing updated |
| `README.md` | status scaffolded, stack/auth/layout/commands updated |
| `.github/workflows/ci.yml` | Bun 1.4.5 setup, bun install, workspace tests/build |
| `docs/2026-12-16-trading-dashboard-foundation/spec.md` | status, file plan, decision log, DoD closed |
| `docs/2026-12-16-trading-dashboard-foundation/progress/00-index.md` | all milestones `done-verified` |
| `package-lock.json` | deleted (obsolete) |

## Verification

```text
npm run check
  Structure OK: no apps/ directory. Application code stays under app/.
  Found 0 warnings and 0 errors. Finished in 453ms on 78 files with 101 rules.
  tests 98 | pass 98 | fail 0

bun run test:domain
  9 pass, 0 fail, 25 expect() calls

bun run test:backend
  6 pass, 0 fail, 27 expect() calls

bun run build:frontend
  vite v8.4.4 ✓ built in 1.67s (3347 modules transformed)
  tsc --noEmit exit 0

Fresh DB boot:
  health HTTP 200; admin login HTTP 200; /api/admin/users HTTP 200 (only admin)

Servers stopped:
  backend HTTP 000, frontend HTTP 000 (curl --max-time 3)
  shell_tasks: s2vobszw, s1e4irvv, s0s9cv96 all stopped (SIGTERM)

Browser pass earlier in session (headless Chrome 159, 1440x900):
  login H1 + inline validation + invalid login alert;
  admin login -> dashboard (H1/H2/H3 outline), TradingView widget live AAPL chart,
  lightweight-charts tab canvas, NVDA switch, 90/10 grid measured 1060.98/127.02;
  settings outline; users table + role mutation toast; viewer access denied H1;
  sign-out redirect. Console: dev-only HMR route-reload errors while editing and
  one Base UI #31 (fixed); no runtime errors after fix.
```

## Acceptance criteria

| AC | Status | Evidence |
| --- | --- | --- |
| AC-1 folder + verbatim request + spec + compare/contrast + decisions + progress | verified | `request.md`, `spec.md`, `compare-contrast.md`, `decisions/*.md`, `progress/*.md` |
| AC-2 brand kit + SVG skill + 4 logo variants | verified | `docs/brand/brand-kit.md`, `.agents/skills/svg/`, `docs/brand/assets/corbi-*.svg`; logo rendered in browser |
| AC-3 compare/contrast cites live N=10 + dated demo; deviations recorded | verified | `compare-contrast.md` cites reports + 2026-12-16 demo; 6 decision records |
| AC-4 Bun workspaces install latest versions | verified | `bun --version` 1.4.5; `bun add` outputs; `bun.lock` |
| AC-5 domain RBAC pure and tested | verified | `bun run test:domain` 9 pass |
| AC-6 backend auth/RBAC live + tests | verified | `bun run test:backend` 6 pass; curl transcript in M4 entry; fresh boot check |
| AC-7 frontend typecheck + build | verified | `bun run build:frontend` exit 0 (Vite build + tsc) |
| AC-8 browser flow login/dashboard/RBAC/sign-out | verified | browser snapshots + screenshots in M5/M6 entries; layout metrics |
| AC-9 shadcn + Stealth installed, app imports via `@/components/ui/*` | verified | `components.json`, `src/components/ui/*`, oxlint ui-library-policy pass |
| AC-10 repo gate green | verified | `npm run check`: 0 warnings/errors, 98/98 lint tests |
| AC-11 TradingView widget + lightweight-charts render, chart cleanup | verified | widget canvas + lightweight canvas observed; cleanup `chart.remove()` in code and remount verified |
| AC-12 graduation complete | verified | `AGENTS.md` bootstrap removed; `README.md` updated; board all done-verified |

## Decisions and blockers

- Decisions (also in spec §15): palette reconciled to live TradingView vars
  (`#22AB94`/`#F23645`); root lockfile `bun.lock` + Bun CI; Stealth subset
  (`spinner`, `skeleton`, `empty-state`) with brand-mapped tokens.
- Blockers: none.

## Remaining risks and open questions

- Browser-tool auto-login explicitly deferred by the user ("later").
- 90/10 chart|selector grid assumption (user wrote "grid 2:1 = 90 | 10");
  confirm if "2:1" was meant literally; stacked below 1024px.
- Doherty <400ms runtime interaction timing not measured in this pass (manual
  audit gap; static evidence only).
- Metabase/Superset live app demos were unavailable (`demo.metabase.com` DNS
  failure; Superset docs only); marketing/docs pages used only as dated manual
  observations, not as app-shell measurement.
- TradingView web component depends on external `widgets.tradingview-widget.com`
  script + market data; lightweight-charts tab is the local fallback view.
- Env-seeded single admin + no sign-up is foundation-scoped; before production:
  rotate `BETTER_AUTH_SECRET`/`ADMIN_PASSWORD`, add rate-limit IP header config
  if behind a proxy, decide DB adapter/backups, and provision additional users
  via admin workflow.
- Fontshare fonts load from CDN; system fallback stack is defined.

## Next

- User review of the visuals in browser (`npm run dev:backend`, `npm run dev:frontend`,
  sign in with the admin credentials in local `.env`) and confirm brand/fonts/logo
  + the 90/10 grid; then detail the next feature slice (auto-login for browser tool,
  additional roles/users, etc.).

## Handoff

- Initiative: `docs/2026-12-16-trading-dashboard-foundation/` — all 8 milestones
  `done-verified`; spec status `done-verified`; compare/contrast + 6 decision
  records + 8 progress entries complete.
- Verified: repo gate (`npm run check`), domain tests (9), backend tests (6),
  frontend build/typecheck, live auth/RBAC curl flow, fresh DB seed, browser
  login → dashboard → settings → users → role change → viewer access denied →
  sign-out flow, 90/10 layout metrics, both chart libraries.
- Pending/accepted gaps: user sign-off on look, auto-login (deferred), runtime
  <400ms timing measurement, production hardening.
