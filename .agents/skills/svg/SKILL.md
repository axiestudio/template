---
name: SVG
description: Create, audit, or fix clean scalable SVG assets — logos, wordmarks, icons, and simple illustrations — with correct viewBox geometry, currentColor, accessibility labels, brand-kit colors, and no raster or slop effects
---

# SVG

Use this skill whenever Corbi needs a logo, icon, wordmark, or diagram-grade
vector asset. SVG is code: keep it small, semantic, and traceable to
`docs/brand/brand-kit.md`.

Read `references/svg-checklist.md` before finalizing an asset. Start from
`templates/logo.svg` for marks and lockups.

## Workflow

1. **Check the brand kit.** Read `docs/brand/brand-kit.md` for logo variants,
   color roles (hex values), clear space, and font families. Missing kit
   values are an intake question, not a guess.
2. **Define the one idea.** Write a sentence: what the mark must communicate
   (e.g. "ascending candlesticks form a raven wing"). If it needs a sentence
   to explain, simplify the geometry until it does not.
3. **Build on a real grid.** Use an integer `viewBox` (e.g. `0 0 32 32` or
   `0 0 240 64`), align edges to whole units, use consistent stroke widths
   (1.5–2 units on a 24/32 grid), and keep optical padding inside the viewBox.
4. **Use brand roles only.** Marks use brand-kit colors; inline UI icons use
   `currentColor`; monochrome variants use one color. No gradients, shadows,
   blur, drop-shadow filters, textures, or emoji unless the brand kit defines
   them explicitly.
5. **Make it accessible.** Standalone SVG files start with
   `role="img"` and a `<title>` (and `aria-labelledby` pointing at it when
   embedded inline). Decorative inline SVG gets `aria-hidden="true"`.
6. **Keep text safe.** Logos may use the kit's display font family with a
   declared fallback stack; icons and marks must be pure geometry (no `<text>`)
   so they render identically everywhere and do not depend on font loading.
7. **No raster, no external references.** Never embed base64 PNGs, `<image>`
   tags, remote URLs, CSS `@import`s, or scripts inside an SVG.
8. **Validate before shipping.**
   - File parses as XML and has a `viewBox` (not fixed `width`/`height` only).
   - No comments or editor metadata left behind.
   - Render it in a browser or with `tools/browser/` and inspect at 16 px,
     24 px, and large size; fix ambiguous shapes, clipping, or thin strokes.
   - Confirm every fill/stroke traces to the brand kit.
9. **Record the asset.** Add the path and variants to the Logo table in
   `docs/brand/brand-kit.md` and note the change in its changelog.

## Logo lockups

- `primary` — for light backgrounds (dark wordmark, brand mark).
- `reversed` — for dark backgrounds (light wordmark, brand mark).
- `monochrome` — single ink color for stamps, favicons, print.
- `icon` — mark only, square, legible at 16 px; used for app icon/favicon.

Keep clear space equal to the main mark's bar width around the lockup.
Minimum size: icon-only 16 px, lockup 96 px wide.

## Checklist

- [ ] Brand kit read; only kit colors/fonts used
- [ ] One idea; grid-aligned integer geometry; consistent stroke/radius
- [ ] `viewBox` present; scales cleanly at 16 px and large
- [ ] Accessible `<title>`/`role="img"` or `aria-hidden` as appropriate
- [ ] No raster, scripts, external URLs, filters, or unapproved gradients
- [ ] No comments or editor metadata
- [ ] Rendered and inspected; brand-kit logo table updated
