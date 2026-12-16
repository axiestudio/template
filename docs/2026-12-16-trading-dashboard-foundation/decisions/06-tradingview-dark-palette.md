# Decision record — TradingView-inspired dark-first palette and Fontshare type

## The convention and its evidence class

- **Convention:** design token / theme systems are used by 10/10 (100%) of
  the sampled dashboards — a measured default; exact palettes vary by brand.
- **Class:** `hard` brand-kit input (user-owned brand direction), with a
  documented AA adjustment to TradingView's muted text.
- **Evidence:** `tools/reports/2026-12-16-ui-behavior-benchmark.md`,
  Aesthetic-Usability Effect — design token / theme system 10/10 (100%),
  N=10; `docs/brand/brand-kit.md` contrast measurements; dated TradingView
  demo observation in `compare-contrast.md`.
- **User direction:** "lets go and follow trading view design!" and
  "Pick from Fontshare (Recommended)" and "name this app Corbi" with an SVG
  logo created via an SVG skill.

## Corbi's deviation

Corbi adopts a dark-first TradingView-family palette (`#131722` background,
`#1E222D` surface, `#2A2E39` borders, `#2962FF` primary, `#26A69A` up,
`#EF5350` down) with AA-adjusted muted text (`#8E93A3` instead of `#787B86`
on dark) and light-mode roles in the kit. Fonts are Clash Display (headings)
and Satoshi (body/UI), both verified on Fontshare. Logo variants live in
`docs/brand/assets/`.

## Why

Explicit user direction to follow TradingView's design; traders already read
that dark chart-workspace grammar fluently (Jakob's Law). The muted-text
change is required by WCAG AA (TradingView's `#787B86` on `#131722` is
4.24:1, below the 4.5:1 body-text threshold), and `#2962FF` is used for fills
and large/UI accents while inline links use `#6B94FF` (6.23:1) on dark.

## Cost to users

Users familiar with TradingView will recognize the workspace; the slightly
lighter muted text is visually close but more legible. Clash Display/Satoshi
require a Fontshare CSS load (system fallback stack provided).

## Softening the change

Publish all roles as CSS variables/Tailwind theme tokens once in
`src/styles.css`; map shadcn/Stealth/shadcn variables and TradingView widget
`--tv-widget-*` tokens to the same brand roles; provide a system fallback
stack; document tokens in the brand kit.

## Review trigger

Next brand review (when the user reviews the dashboard look); confirm the
provisional logo/fonts and decide whether light mode ships as a user toggle.
