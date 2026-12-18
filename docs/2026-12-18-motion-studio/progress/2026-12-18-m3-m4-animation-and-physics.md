# 2026-12-18 — M3 animation tool + M4 physics tool

## Done

- M3: `lib/anim.mjs` + `bin/anim-tool.mjs` — keyframe scene interpreter with
  carry-forward props, easing sampling, animated SVG (SMIL: nested
  translate/rotate/scale `animateTransform` + opacity `animate`, per-frame
  sample values), raster frames → GIF89a, 8-column sprite sheet PNG + JSON
  descriptors. 5 scenes: `logo-reveal`, `bounce-balls`, `orbits`, `easing`,
  `wave` (409 KiB scene JSON kept small by sampling every 0.2 s in `wave`).
- M4: `lib/physics.mjs` + `lib/engines.mjs` + bridges (`lib/bridges/{rapier.mjs,
  box2d.mjs,mujoco.py}`) + `bin/physics-tool.mjs` — deterministic 2D impulse
  solver (fixed 1/120 s, circle/polygon SAT + clipped manifolds, accumulated
  impulses ×12, Coulomb friction, restitution threshold, Baumgarte bias,
  distance joints, contact event log), replay SVG/GIF via the anim lib
  (pendulum rods drawn from joints), 4 scenes: `drop`, `pyramid`, `dominoes`,
  `pendulum`.
- Engines: `check`, `engines`, `install --engine rapier|box2d|mujoco [--yes]`
  (prints plan + exits 2 without `--yes`), `run --engine`. **User decision
  (ask_user 2026-12-18): keep everything install-gated — no installs run.**

## Verification

```
$ node tools/motion/bin/anim-tool.mjs list
bounce-balls   640x400 30fps  2.6s 13 layers  physics-style bounce
easing         640x400 30fps    2s 12 layers  easing curves
logo-reveal    640x400 30fps  2.6s 12 layers  brand intro
orbits         640x400 30fps  2.6s 24 layers  looping motion study
wave           640x400 30fps  3.2s 40 layers  grid choreography

$ node tools/motion/bin/anim-tool.mjs build logo-reveal  (scratch run)
ok logo-reveal: 12 layers, 2.6s @ 30fps -> logo-reveal.svg (43629 bytes)
   gif 493137 bytes / sprite 615062 bytes
```

All 5 scenes written to `docs/showcase/assets/anim/` (svg + gif + sprite png +
sprite json).

```
$ node tools/motion/bin/physics-tool.mjs run pyramid
ok pyramid [engine corbi]: 16 bodies, 90 frames, 31 contact events
   max speed 0.13 m/s, displacement 0.03 m, moving at end 0/15

$ node tools/motion/bin/physics-tool.mjs run dominoes
ok dominoes [engine corbi]: 18 bodies, 120 frames, 132 contact events
   max speed 6.12 m/s, displacement 1.75 m, moving at end 7/17

$ node tools/motion/bin/physics-tool.mjs run pendulum
ok pendulum [engine corbi]: 5 bodies, 120 frames, 0 contact events
   max speed 5.79 m/s, displacement 2.11 m, moving at end 2/2

$ node tools/motion/bin/physics-tool.mjs run drop
ok drop [engine corbi]: 9 bodies, 78 frames, 27 contact events
   max speed 9.69 m/s, displacement 6.54 m, moving at end 2/6

$ node tools/motion/bin/physics-tool.mjs engines
✓ corbi   installed   Corbi impulse solver (built in, 2D)
- rapier  not installed (install-gated) ... install hint printed
- box2d   not installed (install-gated) ...
- mujoco  not installed (install-gated) ...
```

Visual review (`look_at_image`, 2×2 contact sheet):
- first pass found drop shapes still mid-fall (scene start height too high),
  pendulum had no rods, static floor low contrast → drop start y lowered,
  rods drawn via joint polyline layers, static colors brightened.
- second pass: shapes rest on the crate floor, rods end at ball centers, no
  body out of frame, dominoes chain + pyramid stack read correctly.

Note: scene `bowling` was renamed/replaced with `dominoes` (2D chain reaction
is the natural Box2D showcase; pins in a 2D row cannot form a bowling rack).
Logged in spec decision log.

## Notes

- `buildSpriteSheet` now fills padding cells with the scene background color
  (was pure black, read as dead tiles); `bounce-balls` shadow opacity raised;
  `easing` lanes lightened + dot travel narrowed to 110→500.
- Next: M5 OpenToonz bridge.
