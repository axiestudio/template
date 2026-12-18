# Progress board — 2026-12-18-motion-studio

| Milestone | Scope | Status | Evidence |
| --- | --- | --- | --- |
| M1 | Shared engine libs (vec, png, gif, raster2d, easing, values) | done-verified | `2026-12-18-m1-m2-shared-libs-and-3d.md`, `tools/motion/tests/media.test.mjs` |
| M2 | 3D mesh tool: lib/mesh/formats/raster3d, models, renders | done-verified | `2026-12-18-m1-m2-shared-libs-and-3d.md`, `docs/showcase/assets/models/`, `mesh.test.mjs` |
| M3 | Animation tool: anim lib, scenes, SVG/GIF/sprite | done-verified | `2026-12-18-m3-m4-animation-and-physics.md`, `docs/showcase/assets/anim/`, `media.test.mjs` |
| M4 | Physics tool: solver, scenes, replay, engine bridges | done-verified | `2026-12-18-m3-m4-animation-and-physics.md`, `docs/showcase/assets/physics/`, `physics.test.mjs` |
| M5 | OpenToonz bridge tool | done-verified | `2026-12-18-m5-m6-toonz-and-showcase.md`, `tools/toonz/tests/` 6/6 |
| M6 | Showcase viewer builder + browser verification | done-verified | `2026-12-18-m5-m6-toonz-and-showcase.md`, `docs/showcase/motion-toolkit.html` |
| M7 | Template repo clone → copy → commit → push | done-verified | `2026-12-18-m7-m8-template-handoff-and-closeout.md`, commit `bbd7544` pushed (`git ls-remote origin main`) |
| M8 | Memory + docs close-out | done-verified | `2026-12-18-m7-m8-template-handoff-and-closeout.md`, `.agents/memory/{MEMORY.md,log.md,project.md}` |

Blocked / pending (not blockers):
- External engine bridge runs (Rapier, Box2D/planck, MuJoCo) and OpenToonz
  `tcomposer` render are install-gated; the user chose on 2026-12-18 to keep
  installs closed, so only plan/refusal/missing-dependency paths are verified.
