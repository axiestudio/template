# Corbi Brand Kit

> Single source of truth for logo, color, and type. Components consume
> tokens derived from this file; nothing is invented in component code.
> `TBD` = not yet decided — ask the user (see skill intake), never guess.

| Field | Value |
| --- | --- |
| Status | draft / confirmed / provisional (agent-chosen, date below) |
| Last updated | {{YYYY-MM-DD}} |
| Confirmed by | {{user / provisional}} |

## Logo

| Variant | File | Background |
| --- | --- | --- |
| Primary | `{{assets/logo.svg}}` | light |
| Reversed | `{{assets/logo-reversed.svg}}` | dark |
| Monochrome | `{{assets/logo-mono.svg}}` | any |
| Icon only | `{{assets/icon.svg}}` | any |

- Clear space: {{value}} · Minimum size: {{value}}
- Don'ts: recolor outside kit colors · stretch · add effects

## Color (by role)

| Role | Hex | Used for |
| --- | --- | --- |
| `primary` | `{{#______}}` | Brand emphasis, primary actions, links, focus |
| `primary-hover` | `{{#______}}` | Hover/active state of primary |
| `neutral-0` … `neutral-900` | `{{#______}}` … | Surfaces, text, borders |
| `success` | `{{#______}}` | Status only |
| `warning` | `{{#______}}` | Status only |
| `error` | `{{#______}}` | Status/errors only |
| `info` | `{{#______}}` | Status only |
| `chart-1` … `chart-n` | `{{#______}}` … | Series in fixed order |

- Contrast checked (AA): {{pairs checked + ratios, date}}
- Dark mode roles defined: {{yes/no — values}}
- Gradients: {{none / exact stops + purpose}}

## Fonts (Fontshare: fontshare.com)

| Role | Family | Weights used | Source / delivery |
| --- | --- | --- | --- |
| Display/heading | `{{family}}` | {{e.g. 600, 700}} | Fontshare CSS / self-hosted woff2 |
| Body/UI | `{{family}}` | {{e.g. 400, 500, 700}} | Fontshare CSS / self-hosted woff2 |

- CSS2 request: `{{https://api.fontshare.com/v2/css?f[]=…}}`
- License terms checked: {{date + summary/link}}
- Fallback stack: `{{system stack}}`
- Tabular figures in data tables: {{yes}}

## Type scale (styles — heading element follows outline, not size)

| Style token | Size/line-height | Weight | Use |
| --- | --- | --- | --- |
| `display` | {{40/44}} | {{700}} | Auth/marketing hero title only |
| `title` | {{28/34}} | {{600}} | Page H1 |
| `heading` | {{20/28}} | {{600}} | Section H2 |
| `subheading` | {{16/24}} | {{600}} | H3 / panel titles |
| `body` | {{15/24}} | {{400}} | Default text |
| `caption` | {{13/18}} | {{400}} | Helper text, meta |

## House style

- Spacing unit / scale: {{value}}
- Radius scale: {{values}}
- Elevation/shadows: {{values}}
- Borders: {{width/color role}}
- Icons: {{library + style}}
- Imagery: {{data-only / direction}}

## Tokens

Published at: `{{frontend theme / CSS variables path}}` — token names
by role (`--color-primary`, `--font-display`, `--text-title`, …).

## Changelog

| Date | Change | By |
| --- | --- | --- |
| {{YYYY-MM-DD}} | Kit created: {{TBD items / provisional picks + rationale}} | {{}} |
