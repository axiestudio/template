# Corbi

A trading dashboard with a strict three-layer app: a dark-first TradingView-inspired
workspace, TradingView chart widgets + lightweight-charts, and BetterAuth RBAC
login-only authentication.

**Status:** trading dashboard with browser-verified UI (founding initiative
`docs/2026-12-16-trading-dashboard-foundation/`; UI improvement
`docs/2026-12-16-dashboard-ui-improvement/`). The repo also remains the
reusable Corbi template for future projects.

## Architecture

Three layers, strictly separated: presentation owns the screen, transport owns the API boundary, domain owns the business logic.

```mermaid
flowchart LR
  subgraph FE["Frontend - presentation"]
    UI["Pages and components"]
  end
  subgraph BE["Backend - transport"]
    API["HTTP API"]
  end
  subgraph DOM["Domain - business logic"]
    SVC["Services and rules"]
  end
  UI --> API --> SVC
```

The `app/` three-layer split is a deliberate Corbi deviation from the top-repo norm (top-level frontend + named backend package) — chosen so business logic stays framework-free and testable.

## Stack

| Area | Technology |
| --- | --- |
| Runtime / packages | Bun 1.4.5 workspaces (`bun.lock`) |
| Frontend (`app/frontend`) | React 19.3, TanStack Router 1.171 (file-based) + TanStack Query 5.108, Vite 8.4, TypeScript 7.0, Tailwind CSS 4.3 |
| UI | shadcn/ui (Base UI) base + Stealth UI components (`spinner`, `skeleton`, `empty-state`) copied under `src/components/ui/` |
| Charts | TradingView `lightweight-charts` 5.4 (default `Local` chart tab, candles + volume) and TradingView `<tv-advanced-chart>` Web Component (`TradingView` tab) in a 2:1 charts \| symbol selector grid with a compact market snapshot strip |
| Backend (`app/backend`) | Hono 5.0 on Bun, BetterAuth 1.7 (admin plugin RBAC), Zod 4.6, `bun:sqlite` |
| Domain (`app/domain`) | Framework-free RBAC matrix, shared contracts, TradingView instrument catalog |
| Brand | TradingView-inspired palette, Clash Display + Satoshi (Fontshare), Corbi SVG logo (`docs/brand/brand-kit.md`) |

## Auth and RBAC

- Login-only email/password; sign-up is disabled. One admin is seeded on backend
  boot from required `.env` values (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
- Roles: `admin`, `analyst`, `viewer`; permissions are defined in `app/domain`
  and enforced server-side by BetterAuth's admin-plugin access control and Hono
  middleware, and surfaced client-side through `/api/me`.
- Required env (see `.env.example`): `PORT`, `DATABASE_PATH`, `BETTER_AUTH_URL`,
  `FRONTEND_ORIGIN`, `BETTER_AUTH_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL`,
  `ADMIN_PASSWORD`, `AUTO_LOGIN_ENABLED`. Missing values fail loudly at boot.
- Browser-tool auto-login (dev only): with `AUTO_LOGIN_ENABLED=true`, open
  `http://localhost:5173/auto-login` (or `POST /api/dev/auto-login`) to sign in
  as the env admin without typing. Set it to `false` outside local development.

## Repository layout

| Path | Contents |
| --- | --- |
| `app/frontend/` | Presentation only — React/TanStack/Vite app |
| `app/backend/` | Hono API transport + BetterAuth RBAC |
| `app/domain/` | Business logic core, framework-free (RBAC, contracts, instruments) |
| `.agents/skills/` | Custom skills (see Skills) |
| `tools/` | Research pipelines, browser tool, rename tool, lint plugin |
| `docs/brand/` | Brand kit + Corbi SVG logo variants |
| `docs/2026-12-16-trading-dashboard-foundation/` | Founding request, spec, compare/contrast, decision records, progress |
| `docs/lint-policy.md` | Centralized lint policy |
| `.github/` | CI workflow (Bun), templates, ownership |

## Workflow

Every request cascades the same way — spec before code, evidence before "done".

```mermaid
flowchart TD
  REQ["User request"] --> SPEC["Staff-engineer spec"]
  SPEC --> RES["Research: pipelines, browser, brand gate"]
  RES --> BUILD["Build by milestone"]
  BUILD --> VER["Verify: npm run check"]
  VER --> DONE["Progress: done-verified"]
```

Standing rules (subagents first, no git without an explicit user command, no fallbacks or backward compatibility, ultra-organized) are in `AGENTS.md`.

UI/UX rules share one evidence gate: ≥50% live adoption = measured default, 25–49% = common with a stated trade-off, <25% or unmeasured = deviation with a decision record, Corbi hard constraints = stated reason. Every rule cites a live report row (and law URL for Laws of UX) or a dated demo; offline synthetic samples are never evidence.

## Skills

Custom skills only — nothing installed.

| Skill | Job |
| --- | --- |
| `staff-engineer` | Request → `docs/<date>-<focus>/` (verbatim request, spec, progress) |
| `skill-creator` | Authoring new skills |
| `jakobs-law` | Copy mental models users already know |
| `ui-behavior` | Laws of UX behavior, evidence-classed |
| `corbi-ui` | Brand kit, heading law, anti-slop layout |
| `mermaid` | Proper, low-slop diagrams in Markdown |
| `svg` | Clean SVG logos/icons with brand-kit colors and checklist |

## Get started

```sh
bun install
copy .env.example .env        # then fill required values (Windows; use cp on Unix)
npm run dev:backend           # Hono on http://localhost:4000 (migrates SQLite, seeds admin)
npm run dev:frontend          # Vite on http://localhost:5173 (proxies /api)

npm run check                 # structure + lint + lint-plugin tests
bun run test:domain           # domain RBAC/contract tests
bun run test:backend          # backend auth/RBAC tests
bun run build:frontend        # Vite build + TypeScript check
```

Dev servers run in two terminals; stop both when done. Open `http://localhost:5173`
and sign in with the admin credentials from `.env` (no sign-up).

Research tools:

```sh
node tools/bin/run-pipeline.mjs --limit 10      # dashboard evidence
node tools/bin/run-ui-behavior-pipeline.mjs --limit 10
npm --prefix tools/browser install              # browser tool (one-time)
node tools/browser/bin/corbi-browser.mjs check --strict
node tools/browser/bin/corbi-browser.mjs snapshot https://example.com
```

## Documentation

- Engineering policy (lint rules, UI library): `docs/lint-policy.md`
- Agent instructions and cascading prompt: `AGENTS.md`
- Brand kit: `docs/brand/brand-kit.md` (logo assets in `docs/brand/assets/`)
- Founding initiative: `docs/2026-12-16-trading-dashboard-foundation/` (spec, compare/contrast, decision records, progress)
- Past initiatives: `docs/archive/2026-12-16-preparing/`

## Contributing

See `CONTRIBUTING.md`. Short version: spec first, `npm run check` green, evidence in progress entries.

## Security

See `SECURITY.md` for reporting. `.env` is gitignored; never commit credentials or the local SQLite database (`data/`).

## License

Not yet chosen — the owner selects a license before publishing. No license file is shipped until then.
