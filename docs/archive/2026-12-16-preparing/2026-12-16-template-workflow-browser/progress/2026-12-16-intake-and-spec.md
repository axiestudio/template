# 2026-12-16 — Intake, research, and build

| Field | Value |
| --- | --- |
| Milestone | M1 + M2 — docs and browser tool built; M3 formal pass pending |
| Spec refs | §6 REQ-1…REQ-6, §8.2 file plan |
| Status after this entry | in-progress (verification pending, M3) |
| Index | [`00-index.md`](00-index.md) |

## Done

- Researched upstream before writing code: agent-browser README +
  Obscura engine doc + configuration doc + Obscura repo/releases.
  Verified: `agent-browser@0.45.1` on npm (npx runs); `--engine
  obscura` spawns `obscura serve` over CDP; `--headed` +
  `--executable-path` drives system Chrome; Obscura v0.2.9 ships
  `obscura-x86_64-windows.zip`.
- Wrote root `README.md` (preparing/template status, cascade diagram,
  repo/skills/tools maps, commands, fresh→graduation + reuse steps)
  and root `AGENTS.md` (cascading prompt with staff-engineer at step
  3, delimited removable FRESH-REPO BOOTSTRAP with fresh criteria +
  graduation checklist, skill routing, tools, working rules).
- Built `tools/browser/`: `lib/modes.mjs` (pure resolution + launch
  args/env), `bin/corbi-browser.mjs` (check/snapshot/text/outline/
  screenshot/pdf/close/run, `--dry-run`, `--keep-open`), tests,
  README, .cmd shim; pinned `agent-browser@0.45.1`.
- Local setup on this machine: `npm --prefix tools/browser install`
  (3 packages); downloaded Obscura v0.2.9 Windows zip, extracted
  `obscura.exe` (+ worker/dlls) into gitignored `tools/browser/.bin/`.
- Live-fix #1 (found by running): Obscura adapter rejects proxy-bypass
  env (`NO_PROXY` set here) — wrapper now strips bypass vars for
  headless launches (+ regression test).
- Live-fix #2 (found by running): screenshot into missing `artifacts/`
  dir failed — wrapper now mkdirs the output directory.

## Changed

| Path | Change |
| --- | --- |
| `README.md`, `AGENTS.md` | created (root) |
| `tools/browser/*` (bin/lib/tests/README/package.json/shim/.gitignore) | created |
| `tools/browser/node_modules/`, `tools/browser/.bin/`, `tools/browser/artifacts/` | local setup (gitignored) |
| `docs/2026-12-16-template-workflow-browser/*` | created (this initiative) |

## Verification

- `npm --prefix tools/browser test` → 8/8 pass (after fix #1 test added).
- `check --strict` → node v22.24.0 ✓, agent-browser 0.45.1 ✓,
  Obscura 0.2.9 (`.bin`) ✓, Chrome 159 ✓ — both modes READY.
- Live headless (Obscura): snapshot of example.com ✓; screenshot
  saved (63,715 bytes) ✓. Live headed (Chrome): snapshot ✓.
- Formal M3 pass (heading counts, dashboard-tests regression) next —
  not claimed here.

## Decisions and blockers

- Decisions: see `spec.md` §15.
- Blockers: none.

## Next

- M3: one-H1 grep on README/AGENTS.md, `npm --prefix tools test`
  regression, fresh-block presence check; append verification entry;
  flip board to `done-verified`.
