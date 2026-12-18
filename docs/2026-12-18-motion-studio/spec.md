# Spec — Corbi Motion Studio (3D design + animation + physics tools)

## Summary

Add a motion tool tier that mirrors the `tools/font` + `tools/svg` pattern:
zero-dependency Node (≥20) engines with CLI entry points, `check` /
permission-gated `install`, gitignored `.bin/`, deterministic verified
artifacts, and a self-contained HTML showcase viewer. Two homes:

- `tools/motion/` — 3D mesh design + software renderer (`mesh-tool.mjs`),
  keyframe animation (`anim-tool.mjs`), rigid-body physics
  (`physics-tool.mjs`) with permission-gated bridges to Rapier, Box2D
  (`planck`) and MuJoCo (Google DeepMind), and the showcase builder
  (`motion-viewer.mjs`).
- `tools/toonz/` — OpenToonz bridge (`toonz-tool.mjs`): check / install
  (permission-gated) / inspect / render / run.

Deliverables are copied into a temp clone of `axiestudio/template`, committed
and pushed there (the only place git runs).

## Problem + evidence

- `tools/` has font (FontForge), svg (Inkscape), browser, gold, rename — no
  3D, animation, or physics capability at all.
- `docs/2026-12-17-logo-font-refresh/` proved the pattern works: tool →
  validated artifacts → self-contained viewer the user picks from.
- Node ≥20 ships `zlib`, `node:test`, `spawnSync`: PNG/GIF/GLB writers, a
  software rasterizer, and a rigid-body solver need zero dependencies.
- npm registry reachable (`npm ping` PONG), `@dimforge/rapier3d-compat`
  0.21.0, `planck` 1.5.1 exist; Python 3.15 pip present (MuJoCo bridge is
  install-gated, not installed in this session).

## Goals

- A complete, fun, genuinely usable 3D + animation + physics toolkit driven
  by JSON specs and CLIs, producing real files (OBJ/STL/GLB/PNG/GIF/SVG).
- Built-in deterministic engines that work offline with zero installs.
- Permission-gated bridges to the user's top picks (OpenToonz, Rapier,
  Box2D, MuJoCo) that fail loudly when the dependency is absent.
- One showcase HTML viewer built by a tool, brand-kit styled, verified in a
  real browser.
- Copy tools + showcase + initiative docs to `axiestudio/template`, commit,
  push from the temp clone.

## Non-goals

- Not touching the trading app, panel, gold data, or the shipped brand logo.
- Not installing external engines/binaries without explicit human permission.
- Not vendoring external packages into the repo (installs go to gitignored
  `tools/motion/.bin/` / `tools/toonz/.bin/`).
- No git commands in the `corbi` repo.

## Scope

| Path | Role |
| --- | --- |
| `tools/motion/bin/mesh-tool.mjs` | 3D design CLI: list/build/render/info/validate/convert |
| `tools/motion/bin/anim-tool.mjs` | animation CLI: list/build/easing |
| `tools/motion/bin/physics-tool.mjs` | physics CLI: check/engines/install/run/scenes |
| `tools/motion/bin/motion-viewer.mjs` | builds `docs/showcase/motion-toolkit.html` |
| `tools/motion/lib/vec.mjs` | vec3/mat4 math |
| `tools/motion/lib/mesh.mjs` | mesh model + primitives + ops (box, sphere, lathe, extrude, torus, knot, gear, capsule) |
| `tools/motion/lib/formats.mjs` | OBJ/STL/GLB/mesh JSON writers + OBJ/STL/mesh JSON readers |
| `tools/motion/lib/png.mjs` | PNG encoder (zlib, CRC32) |
| `tools/motion/lib/gif.mjs` | animated GIF89a encoder (LZW, median-cut palette) |
| `tools/motion/lib/raster3d.mjs` | z-buffer software renderer (shadow map, AA, ground, shading) |
| `tools/motion/lib/raster2d.mjs` | 2D vector rasterizer (AA polygons, circles, lines) |
| `tools/motion/lib/easing.mjs` | easing + spring/bounce/elastic/back sampler |
| `tools/motion/lib/anim.mjs` | animation scene interpreter, animated SVG, sprites |
| `tools/motion/lib/physics.mjs` | 2D rigid-body solver (SAT, impulses, joints) + replay renders |
| `tools/motion/lib/engines.mjs` | bridge scripts for rapier / box2d / mujoco (installed under `.bin/`) |
| `tools/motion/models/*.json` | parametric 3D model library (6 models) |
| `tools/motion/scenes/*.anim.json` | animation scenes (4 scenes) |
| `tools/motion/scenes/*.physics.json` | physics scenes (4 scenes) |
| `tools/motion/viewer/{viewer.css,viewer.js}` | showcase viewer assets (interactive 3D canvas) |
| `tools/motion/tests/*.test.mjs` | `node:test` suite |
| `tools/motion/README.md`, `tools/motion/.gitignore` | docs + ignores for `.bin/` artifacts |
| `tools/toonz/bin/toonz-tool.mjs`, `README.md`, `tests/` | OpenToonz bridge |
| `docs/showcase/motion-toolkit.html` + `docs/showcase/assets/` | built showcase |
| `tools/README.md` (tool map), `.agents/memory/` | docs + memory updates |

## Requirements

- **REQ-1 (mesh tool)** `mesh-tool.mjs` commands:
  - `check [--strict]` — node ≥20, model count, output dirs; exit 1 if
    unusable.
  - `list` — table of models + kinds.
  - `build <model> [--out <dir>] [--set k=v,...] [--frames <n>]` — executes
    the model op-graph, writes `<name>.glb`, `.obj`, `.stl`, `.mesh.json`,
    hero `<name>.png` (900×675, 2× SSAA, shadow, ground), turntable
    `<name>.turn.gif` (24 frames, 480×360). Param overrides via `--set`.
  - `render <file> --out <png> [--width N] [--height N] [--yaw deg]
    [--pitch deg] [--zoom f] [--bg hex] [--no-shadow] [--turntable <frames>
    --gif out]` — renders `.obj/.stl/.mesh.json`.
  - `info <file>` — vertices, triangles, bounds, size, center, surface area,
    watertight flag.
  - `validate <file>` — finite positions, valid indices, non-degenerate
    triangles, non-empty; exit 1 on violation.
  - `convert <in> --to obj|stl|glb [--out file]`.
- **REQ-2 (model library)** 6 parametric models built only from op-graph
  JSON: `corbi-mark` (rounded-candle extrude on plinth), `gear` (toothed
  extrude + hub), `chess-pawn` (lathe + sphere), `torus-knot` (tube along
  (p,q) torus knot), `vase` (rippled lathe), `rocket` (lathe body + 3
  extruded fins). Each builds, validates, renders.
- **REQ-3 (renderer)** `raster3d.mjs` perspective camera (yaw/pitch/zoom),
  per-vertex smooth normals, Z-buffer, directional light + ambient + rim +
  Blinn specular, orthographic shadow map with PCF, ground plane with
  vignette/fade, 2× supersampling box filter, multiple material colors.
  Deterministic bytes for identical inputs.
- **REQ-4 (formats)** OBJ (with vn/v groups by color), binary STL, glTF 2.0
  binary (.glb: positions, normals, indices, materials, min/max), mesh JSON
  (`positions`, `normals`, `triangles`, `materials`, `bounds`, `meta`).
  Readers for OBJ, binary+ASCII STL, mesh JSON.
- **REQ-5 (anim tool)** `anim-tool.mjs` `check`, `list`, `easing`,
  `build <scene> [--out <dir>] [--gif]`:
  - scene schema: `name,width,height,fps,duration,background,layers[]`;
    layers `circle|rect|polygon|polyline` with local geometry, fill/stroke,
    per-keyframe numeric tracks (`x,y,rot,sx,sy,opacity`) and `ease`
    (`linear,quadIn..cubicInOut,backOut,elasticOut,bounceOut,spring`).
  - outputs: `<name>.svg` (animated SMIL: nested translate/rotate/scale
    `<animateTransform>` + opacity `<animate>`, sampled per frame, loops),
    `<name>.gif` (rasterized 2×AA via `raster2d.mjs` + `gif.mjs`),
    `<name>.sprite.png` + `<name>.sprite.json` (8×n grid sheet + frame
    descriptors).
  - 4 scenes: `logo-reveal` (Corbi mark bars spring in), `bounce-balls`
    (squash & stretch + shadows), `orbits` (trails + easing), `easing`
    (racers per easing curve).
- **REQ-6 (physics tool)** `physics-tool.mjs` `check [--strict]`,
  `engines`, `install --engine rapier|box2d|mujoco [--yes]`, `scenes`,
  `run <scene> [--out <dir>] [--engine corbi] [--json]`.
  - Built-in solver `corbi`: fixed dt (1/120), gravity, circles + convex
    polygons (SAT + clipped manifolds), restitution threshold, Coulomb
    friction, accumulated impulse solver (10 iterations), positional
    correction, distance joints, collision event log, deterministic.
  - Outputs: `<name>.trajectory.json` (config, frames per body, events),
    `<name>.replay.svg` (animated SMIL), `<name>.replay.gif`.
  - 4 scenes: `drop` (mixed shapes into crate), `pyramid` (box stack holds),
    `dominoes` (chain reaction; replaced the planned `bowling` — see decision
    log), `pendulum` (distance joint swing).
  - Engine bridges: installed under gitignored `tools/motion/.bin/<engine>/`
    via npm (`@dimforge/rapier3d-compat`, `planck`) or pip (`mujoco`);
    read by `engines`/`check`; `run --engine <x>` fails loudly with the
    install hint when missing and never silently falls back.
- **REQ-7 (toonz tool)** `toonz-tool.mjs`: `check [--strict]` (locate
  `tcomposer` + `toonz` in `.bin`, PATH, standard dirs), `install [--yes]`
  (permission-gated plan + extraction like font-tool), `inspect <path>`
  (parses `.tnz`/scene XML or project folder → columns/levels/frame ranges,
  JSON with `--json`), `render <scene.tnz> --out <dir> [--from N --to N]`
  (invokes `tcomposer`), `run -- <args...>` passthrough.
- **REQ-8 (showcase viewer)** `motion-viewer.mjs [--no-browser-check]`
  builds `docs/showcase/motion-toolkit.html` + copies assets under
  `docs/showcase/assets/`:
  - self-contained HTML: Corbi Grotesk embedded when present (else system
    stack), inline animated SVGs, relative PNG/GIF assets, inline mesh JSON
    for the interactive canvas.
  - one H1, ordered H2 sections (Tool map, 3D studio, Animation, Physics,
    OpenToonz bridge, Formats + commands).
  - interactive 3D canvas: drag to orbit, idle auto-turntable, model switcher,
    software z-buffer renderer (same shading look as the CLI renderer),
    respects `prefers-reduced-motion`.
  - brand tokens from `docs/brand/brand-kit.md` (`#000`, `#0A0A0A`,
    `#1F1F1F`, `#EDEDED`, `#A1A1A1`, `#0070F3`, `#52A8FF`, chart palette).
  - verified in Chrome via `tools/browser` (loads, zero console errors,
    screenshots reviewed at 1440 + 390).
- **REQ-9 (tests)** `node --test tools/motion/tests/*.test.mjs` and
  `tools/toonz/tests/*.test.mjs` cover: mesh primitives + watertight box,
  OBJ/STL/GLB roundtrips, PNG/GIF signatures + dimensions, easing endpoints,
  physics free-fall + rest + stack stability + joint, SVG has no NaN,
  inspect fixture, engine-missing failure.
- **REQ-10 (template handoff)** temp clone of `axiestudio/template`:
  copy `tools/motion`, `tools/toonz`, `docs/showcase`, initiative docs;
  update `tools/README.md` tool map, `AGENTS.md` tool table + standing rules
  (motion + toonz binary rule), `.gitignore` (`.bin/` + artifacts), then
  `git add`, commit (author `agent <agent@local>`), `git push`. The template
  repo must not carry gitignored binaries; all copied files must be tracked.
- **REQ-11 (memory + docs)** update `.agents/memory/{log.md,MEMORY.md,
  project.md}` and `tools/README.md` tool map in corbi.

## Non-functional requirements

- Zero new runtime dependencies for built-in commands; Node ≥20 only.
- Deterministic outputs (seeded/no randomness); tests stable.
- Tools are lean: no comments in `.mjs` (repo oxlint `corbi/no-comments`),
  no `??`/`||`/default-parameter fallbacks, no `compat`/`legacy`/`shim`
  identifiers (oxlint gate must stay green in corbi).
- CLI output is copy-paste evidence (`ok <name> ... -> <path>` lines).

## Design

### Suite layout

```text
tools/motion/
├── bin/{mesh-tool,anim-tool,physics-tool,motion-viewer}.mjs
├── lib/{vec,mesh,formats,png,gif,raster3d,raster2d,easing,anim,physics,engines}.mjs
├── models/*.json            # 6 parametric 3D models
├── scenes/*.anim.json       # 4 animation scenes
├── scenes/*.physics.json    # 4 physics scenes
├── viewer/{viewer.css,viewer.js}
├── tests/*.test.mjs
├── README.md
└── .gitignore               # .bin/ artifacts/ .cache/
```

### Model op-graph

```json
{ "name": "gear", "params": { "teeth": 14 },
  "ops": [
    { "op": "gear", "teeth": 14, "rOuter": 2.2, "rRoot": 1.75, "hole": 0.5,
      "depth": 0.5, "translate": [0, 0.25, 0], "color": "#0070F3", "smooth": false },
    { "op": "cylinder", "radius": 0.55, "height": 0.9, "segments": 32,
      "translate": [0, 0.45, 0], "color": "#52A8FF", "smooth": true }
  ] }
```

Ops: `box`, `sphere`, `cylinder`, `cone`, `capsule`, `torus`,
`torusKnot`, `lathe`, `extrude`, `gear`. Every op takes optional
`translate`, `rotate` (deg xyz), `scale`, `color`, `smooth`. Values may use
`$param` strings resolved from `params` + `--set`.

### Physics schema

```json
{ "name": "pyramid", "width": 640, "height": 400, "fps": 30, "duration": 4,
  "gravity": [0, 9.8], "worldScale": 42, "origin": [320, 380],
  "background": "#050505",
  "bodies": [ { "id": "ground", "shape": "box", "w": 30, "h": 0.6,
    "x": 0, "y": 3.4, "static": true, "color": "#1F1F1F" } ],
  "joints": [ { "type": "distance", "a": "pivot", "b": "ball",
    "length": 6 } ] }
```

### Viewer layout + evidence classes

| Surface | Decision | Class | Source |
| --- | --- | --- | --- |
| Page chrome | one H1, ordered H2 sections, no H2→H1 stacks | hard | `corbi-ui` skill |
| Tokens | brand-kit dark roles only | hard | `docs/brand/brand-kit.md` |
| Tool map table | table per tool: command / output | hard + default | `corbi-ui`; tools/reports/2026-12-16-dashboard-benchmark.md `Left sidebar navigation 10/10 (100%)` |
| Interactive 3D stage | drag-to-orbit + labeled model switcher (segmented control) | hard (direct manipulation) | `corbi-ui` anti-slop; ui-behavior report `Miller's Law · Tabs / segmented views` (row 250) |
| Motion | reduced-motion respect; auto-turntable pauses on hover/focus; drag always works | default | tools/reports/2026-12-16-ui-behavior-benchmark.md `Doherty Threshold · Motion / easing transitions with reduced-motion awareness` (rows 249, 280) |
| Copy | labels, values, states, actions only (no marketing prose) | hard | `corbi-ui` |
| Loading | no spinner needed; images have width/height + `alt`; canvas draws first frame synchronously | default | ui-behavior report Doherty row (row 247/278) |

### Bridges (permission-gated)

- `physics-tool.mjs install --engine rapier --yes` → `npm install --prefix
  tools/motion/.bin/rapier @dimforge/rapier3d-compat` (JS bridge loaded via
  dynamic import from that path by `lib/engines.mjs`).
- `--engine box2d` → `npm install --prefix tools/motion/.bin/box2d planck`.
- `--engine mujoco` → `python -m pip install --target tools/motion/.bin/mujoco
  mujoco` (bridge Python script run with `PYTHONPATH`).
- `toonz-tool.mjs install --yes` → Windows: innoextract + OpenToonz installer
  into `tools/toonz/.bin` (same pattern as font-tool), else manual steps.

## Interfaces

- `node tools/motion/bin/mesh-tool.mjs build gear`
- `node tools/motion/bin/mesh-tool.mjs render docs/showcase/assets/models/gear.mesh.json --out out.png --yaw 35`
- `node tools/motion/bin/anim-tool.mjs build logo-reveal`
- `node tools/motion/bin/physics-tool.mjs run pyramid`
- `node tools/motion/bin/physics-tool.mjs engines`
- `node tools/motion/bin/motion-viewer.mjs`
- `node tools/toonz/bin/toonz-tool.mjs inspect path/to/scene.tnz --json`
- `node --test tools/motion/tests/*.test.mjs tools/toonz/tests/*.test.mjs`

## Risks / tradeoffs

- **Own rasterizer instead of Three.js/Blender** — zero-dep, deterministic,
  offline; quality is lower than path tracing but enough for real shaded
  turntables and an interactive viewer. Tradeoff accepted for portability.
- **Own rigid-body solver instead of requiring Rapier/Box2D** — the tool
  works offline; bridges give the real engines when permission is granted.
  Solver is 2D (Rapier is 3D) — documented; Box2D parity by design.
- **GIF palette** — median cut 256 colors; gradients may band slightly;
  acceptable for turntables/replays. Animated SVG is the crisp vector output.
- **OpenToonz/MuJoCo installs not executed this session** — permission-gated
  by rule; their check/install/plan/missing-dependency paths are tested.
- **Template push auth** — depends on local git credentials; if push fails,
  the commit stays in the temp clone and the blocker is reported with the
  exact remote error.

## Decision log

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-18 | One home `tools/motion/` with four bins + shared libs | Shared raster/math/format code stays single-source; mirrors `tools/font` home style | spec |
| 2026-12-18 | Built-in zero-dep engines are the verified product; external picks are permission-gated bridges | Works offline, no silent installs, user's picks respected | request + AGENTS binary rule |
| 2026-12-18 | 2D physics built-in (Box2D-style), Rapier bridge is 3D | Deterministic, fast to verify, matches Box2D reference | spec |
| 2026-12-18 | Showcase references PNG/GIF relatively, inlines SVG + mesh JSON + fonts | Keeps HTML lean while opening from disk with zero network | spec |
| 2026-12-18 | Renderer/interactive canvas are pure JS software rasterizers | No WebGL/headless risk; identical look CLI ↔ viewer | spec |
| 2026-12-18 | Physics scene `bowling` replaced by `dominoes` | A 2D row of pins cannot form a bowling rack; a domino chain is the honest Box2D-style showcase | M4 run |
| 2026-12-18 | Engine bridges (rapier, box2d/mujoco) and OpenToonz kept install-gated; no installs executed | User chose "Keep everything install-gated" in ask_user on 2026-12-18 | ask_user answer |
| 2026-12-18 | Nullish ternaries/`||` in new tool code refactored into `lib/values.mjs` helpers (`valueOr`, `valueOrNull`, `valueOrAbsent`) | Satisfy `corbi/no-fallbacks` without weakening `.oxlintrc.json` | `npm run check` |
| 2026-12-18 | Viewer inspector shows 8 rows (Model ID, Kind, Vertices, Triangles, Materials, Bounds, Hero render, Turntable) and the hero grid aligns to start | First screenshot showed a sparse inspector card | `verify-1440.png` |

## Acceptance criteria

- **AC-1** — `mesh-tool.mjs` builds all 6 models: each has `.glb`, `.obj`,
  `.stl`, `.mesh.json`, `.png`, `.turn.gif`; `validate` exits 0 for all.
- **AC-2** — `mesh-tool.mjs info/render/convert` work on OBJ/STL/mesh JSON;
  PNG renders inspected visually (shadow, shading, clean silhouette).
- **AC-3** — `anim-tool.mjs build` produces valid animated SVGs (no `NaN`,
  SMIL tags present), GIF, sprite sheet for all 4 scenes.
- **AC-4** — `physics-tool.mjs run` produces trajectory JSON + animated SVG +
  GIF for all 4 scenes; free-fall/rest, stack stability and joint tests pass;
  `string` evidence of deterministic repeat runs.
- **AC-5** — `physics-tool.mjs engines` reports 4 engines; `run --engine
  rapier` without install exits non-zero with the install hint; `install` plan
  prints and refuses without `--yes`.
- **AC-6** — `toonz-tool.mjs` check/install-plan/inspect fixture/run-missing
  behave; tests pass.
- **AC-7** — `motion-viewer.mjs` builds `docs/showcase/motion-toolkit.html`;
  Chrome opens it with 0 console errors, fonts loaded, interactive canvas
  renders + drags, screenshots inspected (1440 + 390, no overflow).
- **AC-8** — `node --test tools/motion/tests/*.test.mjs tools/toonz/tests/*.test.mjs`
  all pass; `npm run check` in corbi stays green.
- **AC-9** — template repo clone has the tools + showcase + docs committed
  and pushed; `git log` in the clone shows the commit; remote accepts push.
- **AC-10** — memory + tool-map docs updated with dated evidence.
