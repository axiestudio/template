# My thoughts — what is actually being asked

Restated in my own words (not the user's).

## The ask

1. **Repeat the font/svg tool success for 3D + animation.** The logo font
   refresh worked because each tool is a real, runnable production step with
   verified artifacts and a self-contained viewer. The user wants the same
   thing for the missing creative tier: 3D design and animation (and
   everything adjacent — rendering, physics, replay, export formats).

2. **New tools live under `tools/`, styled like `tools/font` and `tools/svg`.**
   One home per tool family, CLI entry points in `bin/`, `check` (and
   `--strict`), permission-gated `install` where a binary/package is needed,
   gitignored `.bin/` and artifact folders, README, tests, and loud failures
   (no silent fallbacks).

3. **Use the user's top picks as the engine references:**
   - OpenToonz → the 2D animation studio (scene inspection + render bridge,
     permission-gated install like FontForge/Inkscape).
   - Rapier → impulse-based rigid-body physics (bridge to the real
     `@dimforge/rapier3d-compat` package, plus our own zero-dep solver so the
     tool works out of the box).
   - Google DeepMind → MuJoCo (articulated physics bridge, install-gated pip).
   - Box2D → Box2D-style 2D rigid bodies (bridge to the JS Box2D port
     `planck`, plus our own zero-dep 2D solver modeled on Box2D-lite).
   - "add more if needed" → 3D mesh design + software renderer
     (OBJ/STL/GLB), 2D/keyframe animation (animated SVG, GIF, sprite sheet),
     and a showcase viewer builder.

4. **The HTML viewer is the showpiece.** The user explicitly asks for a
   viewer that *showcases creativity* — not a changelog page. It should open
   from disk, use the Corbi brand kit, and actually show what the tools make:
   rendered 3D models (interactive turntable canvas), animated SVGs, GIF
   replays, physics simulations, and a tool map with the real commands.

5. **Ship it to the template repo.** Work happens here in `corbi` (docs,
   tools, tests, memory). When verified, clone `axiestudio/template` into a
   temp folder, copy the new tools + showcase + docs, update the template's
   tool map / AGENTS / gitignore, `git add`, commit, push. Git in the corbi
   repo stays untouched.

## What the user keeps/rejects

- Keeps: zero-dependency Node tools, permission-gated installs, local `.bin`
  folders, brand-kit tokens (`#000` page, `#0A0A0A` surface, `#0070F3` accent,
  `#EDEDED` text), one H1 + ordered outline, copy as labels/values/states.
- Rejects: sketchy samples that are not production-grade; installs without
  asking; git commands in the corbi repo; showing off with something that
  does not actually run.

## The concrete picture I now hold

- `tools/motion/` — one home, four CLIs and a shared zero-dep engine:
  - `bin/mesh-tool.mjs` — parametric 3D models (JSON op-graph) → OBJ / STL /
    GLB / mesh JSON, validation, software-rendered PNG (z-buffer, shadows,
    AA) and turntable GIF.
  - `bin/anim-tool.mjs` — keyframe/easing animation (spring, bounce,
    elastic, back, curves) → animated SVG (SMIL), GIF, sprite sheet + JSON.
  - `bin/physics-tool.mjs` — deterministic 2D rigid-body solver (circle +
    convex polygon SAT, impulse solver, distance joints) → trajectory JSON,
    animated SVG replay, GIF; plus permission-gated engine bridges for
    Rapier, Box2D (`planck`), and MuJoCo (Google DeepMind).
  - `bin/motion-viewer.mjs` — builds the self-contained showcase HTML from
    generated artifacts.
  - `lib/` — vec/mesh/formats/png/gif/raster3d/raster2d/easing/anim/physics.
  - `models/`, `scenes/`, `viewer/`, `tests/`, `README.md`.
- `tools/toonz/` — OpenToonz bridge: `check`, `install` (permission-gated),
  `inspect` (.tnz scene + project audit), `render` via `tcomposer`, `run`
  passthrough.
- `docs/showcase/motion-toolkit.html` + `docs/showcase/assets/` — the
  showcase viewer, embedded fonts, inline SVGs, images/GIFs, interactive
  canvas 3D turntable.

## Assumptions

- The user wants real, verified tools more than prose; every claim gets a
  command output, file, or browser screenshot.
- The external engine bridges (Rapier, Box2D npm packages, MuJoCo pip
  package, OpenToonz installer) are permission-gated and not silently
  installed; the suite's built-in engines are fully verified in this session.
- The template repo receives the tools + the built showcase + the initiative
  docs; Corbi-specific docs/brand stay here.

## Open questions

- None blocking. Follow-up the user may want: grant permission to run the
  bridge installs (Rapier/Box2D/MuJoCo/OpenToonz) and verify them end to end.
