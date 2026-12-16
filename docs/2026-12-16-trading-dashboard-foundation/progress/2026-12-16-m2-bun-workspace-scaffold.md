# 2026-12-16 — M2 Bun workspace scaffold

| Field | Value |
| --- | --- |
| Milestone | M2 — Bun workspace scaffold: root workspaces, package manifests, `.env.example`, TS configs |
| Spec refs | §6 REQ-1/2/6, §8.2; AC-4 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Installed Bun 1.4.5 globally (`npm install -g bun@latest`).
- Root `package.json` now declares Bun workspaces `app/domain`, `app/backend`,
  `app/frontend` and workspace scripts while keeping the `npm run check` gate
  scripts intact.
- Installed latest packages with Bun (exact versions reported by `bun add`):
  - frontend: react/react-dom 19.3.1, @tanstack/react-router 1.171.0,
    @tanstack/react-query 5.108.7, better-auth 1.7.30, lightweight-charts 5.4.0,
    lucide-react 1.93.0, vite 8.4.4, @vitejs/plugin-react 6.3.1,
    @tanstack/router-plugin 1.170.1, typescript 7.0.2, tailwindcss 4.3.5,
    @tailwindcss/vite 4.3.5; shadcn CLI 4.24.1 (devDependency), @base-ui/react 1.9.0,
    motion 15.0.3, sonner 2.0.8, tw-animate-css 1.5.0.
  - backend: hono 5.0.3, better-auth 1.7.30, zod 4.6.7; bun-types 1.4.5.
  - domain: typescript 7.0.2, bun-types 1.4.5.
- Added strict tsconfigs for all three layers; TypeScript 7 removed `baseUrl`
  so path mappings are tsconfig-relative.
- Updated `.env.example` with the required app env contract and created local
  gitignored `.env`; added `data/` to `.gitignore` for the local SQLite database.
- Removed the root npm lockfile (npm rejects `workspace:*` with
  EUNSUPPORTEDPROTOCOL); `bun.lock` is the lockfile and `.github/workflows/ci.yml`
  now installs with Bun 1.4.5 (`bun install --frozen-lockfile`) while keeping
  `npm run check` as the repo gate.

## Changed

| Path | Change |
| --- | --- |
| `package.json` | workspaces + dev/build/test scripts |
| `app/{domain,backend,frontend}/package.json` | created + deps installed |
| `app/{domain,backend,frontend}/tsconfig.json` | created |
| `.env.example` | app env contract added |
| `.env` | local dev values created (gitignored) |
| `.gitignore` | `data/` ignored |
| `.github/workflows/ci.yml` | Bun setup + workspace tests/build |
| `bun.lock` | created (replaces root `package-lock.json`) |

## Verification

```text
bun --version
  1.4.5

bun add output (excerpt):
  installed react@19.3.1, @tanstack/react-router@1.171.0, @tanstack/react-query@5.108.7,
  better-auth@1.7.30, lightweight-charts@5.4.0, vite@8.4.4, typescript@7.0.2, ...
  installed hono@5.0.3, better-auth@1.7.30, zod@4.6.7

npm ci --dry-run (before removal):
  npm error code EUNSUPPORTEDPROTOCOL
  npm error Unsupported URL Type "workspace:": workspace:*
  -> switched root install/CI to Bun; root package-lock.json removed.
```

## Decisions and blockers

- Decisions: root lockfile = `bun.lock`; CI uses `oven-sh/setup-bun@v2` 1.4.5 +
  setup-node 22, runs `bun install --frozen-lockfile`, `npm run check`,
  workspace tests/build, tool tests.
- Blockers: none.

## Next

- M3 — domain RBAC, contracts, instruments, tests.
