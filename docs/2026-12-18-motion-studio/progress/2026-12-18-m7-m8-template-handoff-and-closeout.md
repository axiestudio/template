# 2026-12-18 — M7 template handoff + M8 close-out

## Done

- Cloned `https://github.com/axiestudio/template` into
  `C:/Users/mist24lk/AppData/Local/Temp/corbi-template-clone` (last commit
  `4274700`).
- Copied: `tools/motion/` (README, `.gitignore`, `bin/`, `lib/` incl.
  `bridges/`, `models/`, `scenes/`, `tests/`, `viewer/`), `tools/toonz/`
  (bin, fixtures, tests, README, `.gitignore`), `docs/showcase/`
  (`motion-toolkit.html` + `assets/` 6 models × 6 files, 5 anim × 4 files,
  4 physics × 3 files), `docs/2026-12-18-motion-studio/`. Scratch dirs
  (`artifacts/`, `.bin/`, `.cache/`) excluded.
- Updated template: `.gitignore` (`.bin/` + artifacts for motion/toonz),
  `tools/package.json` (`test:motion`), `tools/README.md` (tool map + binary
  tools list), `AGENTS.md` (tools table + binary-tools rule).
- Verified inside the clone:
  - `node --test tools/motion/tests/*.test.mjs tools/toonz/tests/*.test.mjs`
    → `# tests 27 / # pass 27 / # fail 0`.
  - `node tools/motion/bin/mesh-tool.mjs check --strict` → 6 models + renderer
    + formats OK; `physics-tool.mjs check --strict` → 4 scenes + solver OK.
  - showcase asset refs: 68 unique refs, 0 missing.
- Committed and pushed: `bbd7544 tools: add motion studio (3D, animation,
  physics) + OpenToonz bridge + showcase viewer` to
  `https://github.com/axiestudio/template` main (`4274700..bbd7544`),
  confirmed with `git ls-remote origin main` → `bbd7544… refs/heads/main`.
  Follow-up commit closes out the initiative docs in the template.
- Memory: `.agents/memory/log.md` entry, `MEMORY.md` Motion Studio top fact +
  tools line + active initiatives, `project.md` dated entry. Note: MEMORY.md
  had concurrent edits from the logo round-2 work; patched around them.
- Corbi repo: no git commands run (per standing rule). `tools/README.md` and
  `AGENTS.md` tool maps updated.

## Close-out — acceptance criteria

| AC | Status | Evidence |
| --- | --- | --- |
| AC-1 six models build + validate + 6 outputs each | verified | `mesh.test.mjs` "all six library models build, validate and convert"; `docs/showcase/assets/models/` 36 files |
| AC-2 info/render/convert on OBJ/STL/mesh JSON; renders inspected | verified | 6-up + 2-up contact sheets reviewed; defects fixed (op transform order, shadow bias) |
| AC-3 anim build: SMIL SVG (no NaN), GIF, sprite × 4 scenes (5 delivered) | verified | `media.test.mjs` SMIL-valid every scene; `docs/showcase/assets/anim/` 20 files |
| AC-4 physics run: trajectory + replay SVG + GIF × 4 scenes; tests | verified | `physics.test.mjs` free fall, pyramid, dominoes, joint, determinism; engines 27/60/132 contact events |
| AC-5 engines report 4; missing bridge fails with hint; install refuses without --yes | verified | `engines.mjs` output + tests; ask_user 2026-12-18 → installs kept closed |
| AC-6 toonz check/install-plan/inspect fixture/render-missing | verified | `tools/toonz/tests/` 6/6 |
| AC-7 viewer built; Chrome 0 console errors, fonts, canvas + drag, 1440/390 no overflow | verified | browser eval + `errors`/`console` empty + `verify-*.png` reviewed |
| AC-8 27 tool tests pass; `npm run check` green | verified | motion 21/21, toonz 6/6; oxlint 0 errors 157 files, 108/108 lint tests, structure OK |
| AC-9 template clone committed + pushed | verified | commit `bbd7544`, remote main = `bbd7544` |
| AC-10 memory + tool map updated | verified | `MEMORY.md`, `log.md`, `project.md`, `tools/README.md`, `AGENTS.md` |

## Remaining / not verified (explicit)

- Rapier, Box2D (`planck`), MuJoCo bridge runs and OpenToonz `tcomposer`
  renders are install-gated; the human chose to keep installs closed. Their
  pipelines are written, their install plans/refusals/missing-dependency
  failures are tested, the runs themselves are NOT verified.
- `tools/motion/artifacts/` holds scratch evidence screenshots (gitignored).

## Next action

- Optional: grant permission for `node tools/motion/bin/physics-tool.mjs
  install --engine rapier` (and box2d/mujoco) + `node tools/toonz/bin/
  toonz-tool.mjs install` to verify the real engines end to end.
