# SVG review checklist

Run every item before an SVG asset is called done.

## Structure

- [ ] Root `<svg>` has `xmlns="http://www.w3.org/2000/svg"` and an integer `viewBox`
- [ ] No `width`/`height` on the root when the asset must scale (lockups may
      declare only `width`/`height` if a fixed intrinsic aspect is required)
- [ ] One `<title>` describing the asset; `role="img"` on standalone files
- [ ] `aria-labelledby` wired when the title id is referenced
- [ ] No `<script>`, `<foreignObject>`, `<image>`, external styles, or
      remote references
- [ ] No XML comments, editor metadata, or generator tags

## Geometry

- [ ] Coordinates land on whole or half units of the grid
- [ ] Consistent stroke width and corner radius across repeated shapes
- [ ] Optical padding is even; nothing touches the viewBox edge
- [ ] Shape still reads at 16 px, 24 px, and 128 px
- [ ] Overlapping paths are intentional (no accidental seams or hairlines)

## Color and type

- [ ] Every color matches a role in `docs/brand/brand-kit.md`
- [ ] Inline UI icons use `currentColor` for fill/stroke
- [ ] No gradients, blurs, shadows, or filters unless the brand kit defines them
- [ ] Icons/marks are pure geometry (no `<text>`)
- [ ] Wordmarks use the kit's display font with a system fallback stack

## Verification

```sh
node tools/browser/bin/corbi-browser.mjs screenshot file:///absolute/path/logo.svg --mode headless --engine chrome --width 400 --height 200
```

Open the screenshot (or the SVG in a browser) and inspect. Record the asset
path and variants in `docs/brand/brand-kit.md`.
