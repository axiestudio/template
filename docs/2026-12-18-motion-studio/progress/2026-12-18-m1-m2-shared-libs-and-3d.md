# 2026-12-18 — M1 shared libs + M2 3D mesh tool

## Done

- M1: `tools/motion/lib/{vec,png,gif,raster2d,easing,values}.mjs` — mat4/vec3
  math, PNG encoder (zlib + CRC32), animated GIF89a encoder (median-cut palette
  + LZW), 2D AA vector rasterizer (polygons, circles, strokes, rounded rects,
  box downsample), 30 easings (incl. spring/bounce/elastic/back).
- M2: `tools/motion/lib/{mesh,formats,raster3d}.mjs` + `bin/mesh-tool.mjs` —
  op-graph mesh builder (box, sphere, cylinder, cone, capsule, torus,
  torusKnot, lathe, extrude, gear, ring repeat), OBJ/STL/GLB/mesh JSON
  writers + OBJ/STL/JSON readers, software renderer (corner-fit perspective
  camera, z-buffer, smooth normals, hemisphere + diffuse + fill + Blinn spec +
  rim, 1024 shadow map with 2x2 PCF, brand-blue background glow, ground fade,
  2x SSAA), CLI `check/list/build/render/info/validate/convert`.
- 6 model library JSONs: `corbi-mark`, `gear`, `chess-pawn`, `torus-knot`,
  `vase`, `rocket`.

## Verification

```
$ node tools/motion/bin/mesh-tool.mjs check --strict
✓ node: v22.24.0 (>=20)
✓ models: 6 in tools/motion/models: chess-pawn, corbi-mark, gear, rocket, torus-knot, vase
✓ renderer: software z-buffer + shadow map + 2x SSAA (zero dependencies)
✓ formats: OBJ, STL (binary), GLB (glTF 2.0), mesh JSON, PNG, GIF

$ node tools/motion/bin/mesh-tool.mjs build torus-knot  (earlier scratch run)
ok torus-knot: 3240 verts, 6480 tris, 1 materials
   bounds 5.03 x 2.13 x 5.28, area 35.97, edges boundary 0 non-manifold 0
   png 900x675 in ~1.1 s
```

Renders reviewed with `look_at_image` contact sheets:
- 6-up sheet: mark/gear/pawn/knot/vase/rocket recognizable, smooth shading,
  cast shadows, no inside-out faces. Two defects found and fixed: rocket
  porthole floated because op transform order was `R * T_local` instead of
  `T * R` (fixed in `opMatrix`); shadow acne streak on the rocket body
  (bias 0.004 → 0.009).
- 2-up re-check: porthole attached to the hull, fins + nozzle connected, vase
  interior reads as hollow and shaded (inner shell color `#0C4A9E`).

All 6 builds + 24-frame turntable GIFs written to
`docs/showcase/assets/models/` (55 s total).

## Notes

- `edgeStats` welds vertices by rounded position so flat-shaded primitives
  with duplicated vertices report watertight correctly (box 0 boundary).
- Lint: later refactor replaced every nullish ternary with `valueOr` helpers
  (`lib/values.mjs`) to satisfy `corbi/no-fallbacks` (see M6 entry).
- Next: M3 animation tool.
