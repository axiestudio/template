# 2026-12-18 — M5 OpenToonz bridge + M6 showcase viewer

## Done

- M5: `tools/toonz/bin/toonz-tool.mjs` + `README.md` + `fixtures/corbi-demo.tnz`
  (+ placeholder drawing PNGs) — `check [--strict]` (resolves tcomposer +
  toonz from `OPENTOONZ_BIN_DIR`, `tools/toonz/.bin`, PATH, standard dirs),
  `install [--yes]` (permission-gated; resolves latest Windows asset from the
  GitHub releases API + extract), `inspect <file.tnz> [--json]` (scene XML →
  fps, resolution, columns, levels, frame range, missing drawing sequences),
  `render` (tcomposer), `run` / `gui` passthrough.
- M6: `tools/motion/bin/motion-viewer.mjs` + `viewer/{viewer.css,viewer.js}` →
  `docs/showcase/motion-toolkit.html` (948 KiB). Self-contained CSS/JS,
  embedded Corbi Grotesk WOFF2 (weights 400/500/600/700), inline mesh data for
  the interactive canvas, relative asset links for PNG/GIF/SVG/sprite/
  trajectory files.
  - Hero: interactive 3D canvas (software z-buffer renderer in the browser,
    drag to orbit, arrow keys, idle turntable that pauses on hover/focus,
    `prefers-reduced-motion` stops auto-rotation, model switcher chips,
    inspector with 8 stat rows + format links).
  - Sections: 3D studio (6 model cards, turntable GIFs + PNG/GLB/OBJ/STL/JSON
    links), Animation (5 animated SVG cards + GIF/sprite links), Physics
    (4 replay SVG cards + GIF/trajectory links), Tool map (command table),
    Engines (corbi on; rapier/box2d/mujoco install-gated), Formats legend.
- Lint compliance refactor: added `lib/values.mjs` (`valueOr`, `valueOrNull`,
  `valueOrAbsent`), replaced all nullish ternaries / `||` fallbacks / `new
  Array(n)` / separator dots (`·` → `/` or `-`) across the new tool files.

## Verification

```
$ node --test tools/motion/tests/*.test.mjs tools/toonz/tests/*.test.mjs
# tests 27
# pass 27
# fail 0       (motion 21, toonz 6)

$ npm run check
Structure OK: no apps/ directory. Application code stays under app/.
Found 0 warnings and 0 errors.   (oxlint, 157 files)
# tests 108
# pass 108
```

Browser verification (Chrome headless via `tools/browser`, session
`corbi-motion`, file:// page):
- outline: H1 `Motion Studio` → H2 `3D studio`, `Animation`, `Physics`,
  `Tool map` (ordered, single H1).
- 3 fonts loaded (`Corbi Grotesk` 400/500/600), 15/15 images loaded after
  scrolling (`broken: []`), `errors` + `console` empty.
- canvas rendered (3,825 blue-ish pixels sampled at load), model switcher
  click changes inspector to `Trefoil torus knot` + canvas checksum
  (2,818,662 → 2,864,209), pointer drag changes checksum (2,957,517 →
  2,827,094), `aria-pressed` follows the active chip.
- overflow `0` at 1440×900 and 390×844 (mobile single column, chips wrap).
- screenshots reviewed with `look_at_image`: `verify-1440.png` (hero: stage +
  inspector + chips clean; inspector was sparse → added 2 rows + align-start,
  "Model ID" label), `verify-3d.png` (3D studio cards render turntables),
  `verify-physics.png` (dominoes/crate/pendulum/pyramid replays render),
  `verify-tools.png` (tool table, engines row, formats legend aligned),
  `verify-390.png` (mobile clean).

Evidence files: `tools/motion/artifacts/verify-*.png` (gitignored scratch),
artifacts in `docs/showcase/` (14 MiB incl. 13 MiB generated assets).

## Notes

- OpenToonz `tcomposer` render was not run (install-gated; user declined
  installs). `install` plan/refusal, `check` missing-binary, `render` missing
  tcomposer and `inspect` on the fixture are verified (toonz tests 6/6).
- Next: M7 copy to `axiestudio/template` temp clone + commit + push.
