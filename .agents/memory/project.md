# Project memory — Corbi

## What it is

Trading dashboard (dark-first, TradingView-inspired) with strict three-layer
split: `app/frontend` (presentation), `app/backend` (Hono API + BetterAuth RBAC),
`app/domain` (framework-free RBAC, contracts, instrument catalog).

## Stack (2026-12-16)

- Runtime/packages: Bun 1.4.5 workspaces (`bun.lock`), Node 22 available.
- Frontend: React 19, TanStack Router (file-based) + Query 5, Vite 8,
  Tailwind 4, shadcn/ui (Base UI) + Stealth UI copied in `components/ui/`,
  TradingView `lightweight-charts` 5 + `tv-advanced-chart` web component.
- Backend: Hono 5 on Bun, BetterAuth 1.7 (admin RBAC plugin), Zod 4, `bun:sqlite`.
- Domain: RBAC matrix, shared contracts, `INSTRUMENTS` catalog (includes
  `COMEX:GC1!` Gold Futures; default symbol `NASDAQ:AAPL`).
- Brand: TradingView-inspired palette, Clash Display + Satoshi (Fontshare),
  Corbi SVG logo; `docs/brand/brand-kit.md`.

## Layout

- `.agents/skills/` — custom skills: staff-engineer, corbi-ui, ui-behavior,
  jakobs-law, mermaid, svg, skill-creator. Never install external skill packs.
- `.agents/memory/` — this persistent memory.
- `docs/<YYYY-MM-DD>-<focus>/` — initiatives (`request.md`, `spec.md`, `progress/`);
  archive to `docs/archive/` at finalize. `docs/lint-policy.md`, `docs/brand/`,
  `docs/traidingview/`.
- `tools/` — `bin/` + `lib/` benchmark pipelines (top-starred dashboards, Laws of
  UX), `tools/browser/` (Obscura/Chrome wrapper), `tools/rename/`,
  `tools/oxlint/` plugin, `tools/gold/` (gold data CLI), `tools/check-structure.mjs`.
- `data/` — `data/gold/` raw chunks + manifest + archive + exports are tracked
  in git (pushed 2026-12-16); `data/gold/sqlite/` (1.2 GB DB) and runtime
  `data/*.sqlite*` stay gitignored (GitHub 100 MB file limit).
- Git: remote `origin` = `https://github.com/axiestudio/template.git` (PUBLIC),
  branch `main`. `.env` is tracked and pushed with real values by explicit user
  decision 2026-12-16 (informed of public exposure; rotate if needed).
- `.env` (gitignored) required vars: PORT, DATABASE_PATH, BETTER_AUTH_URL,
  FRONTEND_ORIGIN, BETTER_AUTH_SECRET, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD,
  AUTO_LOGIN_ENABLED, plus `DATABENTO_API_KEY` and `DATABENTO_API_KEY_2` for `tools/gold`.

## Commands

- `npm run check` — THE gate: structure check + oxlint + lint plugin tests.
- `npm run dev:backend` / `npm run dev:frontend`; `test:domain`, `test:backend`.
- `npm run gold -- status|backfill|sync|derive|export|verify` (needs `.env` key;
  uses `bun --env-file=.env tools/gold/bin/gold.mjs`).
- `npm --prefix tools test`; pipelines `node tools/bin/run-pipeline.mjs --limit 10`
  and `tools/bin/run-ui-behavior-pipeline.mjs --limit 10`.
- Browser tool: `node tools/browser/bin/corbi-browser.mjs …`; reuse one canonical session.

## Rules that bite

- No comments in JS/TS; no `??`/value `||`/default params/empty catch
  (`corbi/no-fallbacks`); no `legacy`/`compat`/`deprecated` identifiers
  (`corbi/no-backward-compat`); no `apps/` dir.
- **No git commands** unless the user explicitly allows and commands them
  (allowed for the 2026-12-16 publish request).
- Spec before code (`@staff-engineer`), evidence in `progress/` before `done-verified`.
- UI work: brand kit before pixels, one H1 per view, evidence class per UX rule.

## State (2026-12-16)

- Dashboard market data is synthetic (`app/frontend/src/lib/market-data.ts` uses
  seeded randomness per symbol). Real gold data is downloaded but not wired in.
- Initiatives today: trading-dashboard-foundation, dashboard-ui-improvement,
  login-fix-ui-polish, ui-refinement-login-sql, git-publish-plan,
  sierrachart-context, gold-data-download, gold-data-platform, agent-memory.
- Auth: login-only email/password, admin seeded from `.env`, RBAC roles
  admin/analyst/viewer, dev auto-login via `/auto-login` when enabled.
