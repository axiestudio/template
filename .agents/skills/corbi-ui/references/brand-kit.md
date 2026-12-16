# Brand kit — intake, contents, and rules

Canonical location: `docs/brand/brand-kit.md` (copy
`../templates/brand-kit.md` to start). The kit is the single source of
truth every color, font, and logo use traces back to. If a component
uses a hex, weight, or logo variant that is not in the kit, either the
kit or the component is wrong — fix one, deliberately.

## Evidence class inside the kit

Every rule in this file belongs to one of two classes:

- **Corbi hard constraint (`hard`):** kit values (logo, colors, fonts,
  tone) are user-owned brand inputs; AA contrast is a WCAG
  accessibility requirement; Fontshare is the repo's font-source policy.
  Follow them and state the reason — they are not votes and never
  presented as pipeline majorities.
- **Execution default pending measurement:** density, tabular numerals,
  radius, shadow/elevation, weight counts, and chart-palette behavior
  are open choices. Confirm them against the live dashboard/behavior
  reports and dated demo observations: ≥50% = measured default, 25–49%
  = common with a stated trade-off, <25% or unmeasured = deviation or
  proposal needing a decision record. If the live report contradicts a
  guideline below, the report wins and this file is updated.

## Ask first (the intake questionnaire)

When the kit is missing or incomplete, ask the user — do not guess:

1. **Logo:** "Do you have a logo? Please share the files (SVG preferred)
   plus variants: primary, monochrome light/dark, icon-only. If none
   yet: should I use a text wordmark placeholder, and is a logo design
   a separate task?"
2. **Colors:** "What are your brand colors (hex if you have them), or a
   brand/site/product whose palette you want to be in the family of?
   Any colors to avoid? Must dark mode ship in v1?"
3. **Fonts:** "Preferred heading and body fonts? If open: may I pick
   from Fontshare (fontshare.com — free, high-quality families, e.g.
   Satoshi)? Any font already loved/hated?"
4. **Tone:** "One line on the feel: e.g. precise/technical, warm/
   friendly, premium/minimal — this decides type pairing and density."

Record answers verbatim-ish in the kit (who said what, when). If the
user authorizes you to choose, your picks are still recorded with
rationale and marked `chosen-by-agent, <date>` — provisional until
confirmed, never silent.

## What a complete kit contains

### Logo

- Variants: primary (light bg), reversed (dark bg), monochrome,
  icon-only; file paths in the repo.
- Clear space = height of the icon's main stroke unit (define in px),
  minimum size (e.g. 24px icon / 96px wordmark — set real values).
- Don'ts: no recoloring outside kit colors, no stretching, no effects
  (shadows/gradients) unless defined.

### Color — by role, never by decoration

| Role | Used for | Example slot |
| --- | --- | --- |
| `primary` | Brand moments, primary actions, links, focus | `#______` |
| `primary-hover/active` | Interactive states of primary | `#______` |
| `neutral-0…900` | Surfaces, text, borders (a full scale) | `#______` … |
| `success / warning / error / info` | Status only — never decoration | `#______` |
| `chart-1…n` | Data series in fixed order | `#______` … |

Rules:

- Contrast: AA minimum — 4.5:1 for body text, 3:1 for large text and
  UI components/icons. Check every text-on-surface pairing in the kit.
  `hard` constraint (WCAG accessibility).
- Semantic colors mean status everywhere (a green "Delete" is a bug).
  `hard` kit rule (user-owned color roles; consistency).
- Chart palette: fixed series order, colorblind-distinguishable,
  legible on the surface colors; never cycle hues decoratively.
- Dark mode (if shipped): same roles, re-valued neutrals — defined in
  the kit, not improvised per component.
- Gradients: allowed only where the kit defines the exact stops and
  purpose. A gradient is not a brand.

### Fonts — Fontshare first

- **Two families maximum by default:** one display/heading face, one
  body/UI face. They may be the same family at different weights.
  Corbi kit rule (`hard` once recorded in the kit; not a measured
  frequency).
- **Source: Fontshare** (<https://www.fontshare.com/>) — repo policy,
  `hard` constraint. Workflow:
  1. Verify the family exists on fontshare.com and note its slug.
  2. Build the CSS2 URL, e.g.
     `https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap`
     (Satoshi verified against this API). Request only the weights
     the kit uses.
  3. Open the family page and record its license terms summary +
     check date in the kit. (Terms change; verify at selection time,
     don't rely on memory.)
  4. Delivery: link the Fontshare CSS **or** self-host the woff2 files
     in the frontend — record which, and keep a sane system-font
     fallback stack either way.
- **Weights:** ≤3 per family in product UI. Black/display weights are
  for the top title style only, never body copy. Record as a kit rule;
  check the live report/demo before calling it a measured majority.
- Tabular figures (`font-variant-numeric: tabular-nums`) for data
  columns: adoption pending live evidence. Check the dashboard report /
  dated demo; if ≥50% it is a measured default, if 25–49% common (state
  the trade-off), if unmeasured record it as a proposal or manual
  observation in the kit — never claim it is what "dashboards do" without
  a citation.

### Type scale — styles, not heading levels

Define sizes/line-heights/weights per role (example starting point —
the kit's real values replace it):

| Style token | Size / line-height | Weight | Typical use |
| --- | --- | --- | --- |
| `display` | 40/44 | 700 | Marketing/auth hero title only — never inside the app shell |
| `title` | 28/34 | 600 | Page H1 |
| `heading` | 20/28 | 600 | Section H2 |
| `subheading` | 16/24 | 600 | H3 / panel titles |
| `body` | 15/24 | 400 | Default text, table cells |
| `caption` | 13/18 | 400 | Helper text, meta, axis labels |

The element follows the outline (see `typography-hierarchy.md`); the
style token follows the design. An H2 that needs `title` size is a
design smell to resolve with spacing, not by promoting it to H1.

### Tokens and house style

- Token names by role: `--color-primary`, `--color-surface`,
  `--color-text`, `--font-display`, `--text-title`, … Publish them in
  the frontend's theme/CSS-variable layer; components consume roles.
- Radius, spacing unit, shadow/elevation, border width: one scale,
  defined once. Icon set: one library, one stroke/fill style.
- Imagery/illustration: style direction or "none — data only", stated
  explicitly (dashboards default to data-only).

## Maintenance

- Brand changes are kit edits with a dated entry (`Changelog` section
  in the kit), then token updates — never drive-by component tweaks.
- Provisional agent-chosen values get confirmed or replaced at the
  next brand review; the kit marks them until then.
