# tools/motion — Corbi Motion Studio (3D design + animation + physics)

Zero-dependency Node (>=20) creative engines with the same tool contract as
`tools/font` and `tools/svg`: `check` / permission-gated `install`, local
gitignored `.bin/`, deterministic artifacts, README + tests, loud failures.

| Entry point | Job | Output |
| --- | --- | --- |
| `bin/mesh-tool.mjs` | Parametric 3D models (JSON op-graph) + software renderer | GLB, OBJ, STL, mesh JSON, PNG (2x SSAA + shadow map), turntable GIF |
| `bin/anim-tool.mjs` | Keyframe animation with 30 easings (incl. spring, bounce, elastic) | animated SVG (SMIL), GIF, sprite sheet PNG + JSON |
| `bin/physics-tool.mjs` | Deterministic 2D rigid-body physics + engine bridges | trajectory JSON, animated replay SVG, replay GIF |
| `bin/motion-viewer.mjs` | Builds the self-contained showcase page | `docs/showcase/motion-toolkit.html` |
| `../toonz/bin/toonz-tool.mjs` | OpenToonz bridge (2D animation studio) | scene inspection JSON, `tcomposer` render |

## Commands

```sh
node tools/motion/bin/mesh-tool.mjs check --strict
node tools/motion/bin/mesh-tool.mjs list
node tools/motion/bin/mesh-tool.mjs build gear
node tools/motion/bin/mesh-tool.mjs build gear --set teeth=24
node tools/motion/bin/mesh-tool.mjs render out.mesh.json --out shot.png --yaw 35 --pitch 20
node tools/motion/bin/mesh-tool.mjs info out.obj
node tools/motion/bin/mesh-tool.mjs validate out.glb
node tools/motion/bin/mesh-tool.mjs convert out.obj --to glb
node tools/motion/bin/mesh-tool.mjs render out.mesh.json --turntable 36 --gif out.gif --width 480 --height 360

node tools/motion/bin/anim-tool.mjs check --strict
node tools/motion/bin/anim-tool.mjs list
node tools/motion/bin/anim-tool.mjs easing
node tools/motion/bin/anim-tool.mjs easing spring
node tools/motion/bin/anim-tool.mjs build logo-reveal

node tools/motion/bin/physics-tool.mjs check --strict
node tools/motion/bin/physics-tool.mjs engines
node tools/motion/bin/physics-tool.mjs scenes
node tools/motion/bin/physics-tool.mjs run dominoes
node tools/motion/bin/physics-tool.mjs install --engine rapier      # permission-gated
node tools/motion/bin/physics-tool.mjs install --engine box2d --yes
node tools/motion/bin/physics-tool.mjs install --engine mujoco --yes
node tools/motion/bin/physics-tool.mjs run drop --engine rapier

node tools/motion/bin/motion-viewer.mjs

node --test tools/motion/tests/*.test.mjs tools/toonz/tests/*.test.mjs
```

## Model library (`models/*.json`)

Op-graph JSON executed by `lib/mesh.mjs`. Every op accepts `translate`,
`rotate` (deg xyz), `scale`, `color`, `smooth`; values may reference
`params` via `"$name"` and be overridden with `--set key=value`.

| Op | Description |
| --- | --- |
| `box` `sphere` `cylinder` `cone` `capsule` `torus` | primitives |
| `torusKnot` | (p, q) torus knot tube |
| `lathe` | revolve a `[radius, y]` profile |
| `extrude` | extrude a `polygon` or `roundedRect` shape |
| `gear` | toothed gear polygon extrusion |
| `ring` | repeat a child op around a circle (`radius`, `rotateChild`) |

Models: `corbi-mark`, `gear`, `chess-pawn`, `torus-knot`, `vase`, `rocket`.

## Animation scenes (`scenes/*.anim.json`)

`{name,title,kind,width,height,fps,duration,background,layers[]}`; layers are
`circle | rect | polygon | polyline` with local geometry and keyframes
`{t, x, y, rot, sx, sy, opacity, ease, easeParams}`. Easings: `linear`,
`quad/cubic/quart/quint/sine/expo/circ/back` in/out/inOut, `bounceOut`,
`bounceIn`, `elasticIn`, `elasticOut`, `spring` (`stiffness`, `damping`,
`mass`).

Scenes: `logo-reveal`, `bounce-balls`, `orbits`, `easing`, `wave`.

## Physics scenes (`scenes/*.physics.json`)

`{name,title,kind,width,height,fps,duration,gravity,worldScale,origin,
background,bodies[],joints[]}`; bodies `circle | box | polygon` with
`static`, `density`, `restitution`, `friction`, initial velocity; joints
`distance` (`a`, `b`, `length`, optional `anchorA`/`anchorB`).

Built-in solver `corbi` (`lib/physics.mjs`): fixed 1/120 s step, SAT
manifolds with clipped contacts, accumulated impulse solver (12 iterations),
Coulomb friction, restitution threshold, Baumgarte bias, distance joints,
contact event log, deterministic output.

Scenes: `drop`, `pyramid`, `dominoes`, `pendulum`.

## Engine bridges (install-gated, ask the human first)

| Engine | Upstream | Install |
| --- | --- | --- |
| `rapier` | <https://github.com/dimforge/rapier> | `install --engine rapier` (npm `@dimforge/rapier3d-compat` into `.bin/rapier/`) |
| `box2d` | <https://github.com/erincatto/box2d> | `install --engine box2d` (npm `planck` into `.bin/box2d/`) |
| `mujoco` | <https://github.com/google-deepmind/mujoco> | `install --engine mujoco` (pip `mujoco` into `.bin/mujoco/`) |

`install` prints the plan and exits 2 without `--yes` / a TTY confirm. `run
--engine <id>` fails loudly with the install hint when the bridge is absent;
it never falls back to the built-in solver. Bridges map `circle`/`box`
bodies and reject joint scenes (use `engine corbi`).

**Status (2026-12-18):** the built-in solver is verified end to end. The
bridges were intentionally NOT installed (the user chose to keep all installs
closed); their plan, refusal, missing-dependency and reporting paths are
tested, the bridge runs themselves are unverified.

## Verification

```sh
node --test tools/motion/tests/*.test.mjs    # 21 tests
npm run check                                 # repo gate (oxlint clean)
node tools/motion/bin/motion-viewer.mjs       # rebuild docs/showcase
```

Artifacts land in `docs/showcase/assets/{models,anim,physics}`; scratch work
goes to gitignored `tools/motion/artifacts/`.
