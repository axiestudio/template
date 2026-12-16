# Corbi Brand Kit

> Single source of truth for logo, color, and type. Components consume
> tokens derived from this file; nothing is invented in component code.

| Field | Value |
| --- | --- |
| Status | provisional (agent-chosen logo/fonts/values from user direction; confirm or adjust) |
| Last updated | 2026-12-16 |
| Confirmed by | user direction (name Corbi, TradingView design, Fontshare pick) + agent provisional assets |

## Intake record (2026-12-16)

- **Name / logo:** user: "install a skill svg skill and create a svg logo and name this app Corbi" — agent created SVG mark + lockups (see Logo).
- **Color direction:** user: "lets go and follow trading view design!" — palette follows TradingView's dark-first chart workspace with the brand blue and semantic up/down colors; muted text adjusted for WCAG AA (see Color).
- **Fonts:** user chose "Pick from Fontshare (Recommended)" — agent selected Clash Display (headings) + Satoshi (body/UI), both verified on `api.fontshare.com/v2/css` on 2026-12-16.
- **Tone / scope:** user: "focus on the dashboard first = proper auth ... PROPER LOGIN = FOR NOW HAVE A .env centric. no sign up! ... focus on the looks first! ... grid 2:1 = 90 | 10 = charts | selector!" — dense, precise, data-first trading workspace.

## Logo

| Variant | File | Background |
| --- | --- | --- |
| Primary | `docs/brand/assets/corbi-logo.svg` | light |
| Reversed | `docs/brand/assets/corbi-logo-reversed.svg` | dark |
| Monochrome | `docs/brand/assets/corbi-logo-mono.svg` | any (single ink) |
| Icon only | `docs/brand/assets/corbi-icon.svg` | any (square, rounded) |

- Mark concept: three ascending candlesticks forming a rising wing — the
  corvid wing plus a market chart; pure geometry (no `<text>` in the mark).
- Lockup: mark + "Corbi" wordmark in Clash Display SemiBold; wordmark uses
  `font-family: 'Clash Display', 'Satoshi', system-ui, sans-serif`.
- Clear space: height of the tallest bar (6 units) on all sides of the mark;
  lockup clear space equals the mark's bar width.
- Minimum size: icon 16 px; lockup 96 px wide; icon-only mark remains legible
  at 16 px (three bars on a 48-unit grid).
- Don'ts: recolor outside kit colors · stretch · add effects · place the
  primary (dark wordmark) lockup on dark surfaces (use reversed).

## Color (by role)

Dark is the default theme (TradingView-style chart workspace). Light roles
are defined for the token layer and future theme switch.

### Dark (default)

| Role | Hex | Used for |
| --- | --- | --- |
| `background` | `#131722` | App + chart canvas background |
| `surface` | `#1E222D` | Panels, sidebar, topbar, cards |
| `surface-2` | `#2A2E39` | Elevated/hover rows, inputs, borders |
| `border` | `#2A2E39` | Dividers, input borders, panel outlines |
| `border-strong` | `#3A4152` | Hover/secondary borders, elevated edge |
| `text` | `#D1D4DC` | Primary text and data values |
| `text-muted` | `#8E93A3` | Secondary text, labels, helper text (AA-adjusted from TradingView's `#787B86`, which is 4.24:1 on `#131722`) |
| `primary` | `#2962FF` | Brand emphasis, primary actions, focus rings |
| `primary-hover` | `#1E53E5` | Hover/active state of primary |
| `primary-foreground` | `#FFFFFF` | Text/icons on primary fills (4.90:1) |
| `link` | `#6B94FF` | Inline links on dark surfaces (6.23:1 on `#131722`; `#2962FF` is 3.65:1 and is not used for body text) |
| `success` | `#22AB94` | Positive change, success status only (6.24:1 on bg, 5.54:1 on surface; live TradingView `--color-minty-green-400`) |
| `error` | `#F23645` | Negative change, error status only (4.59:1 on bg; live TradingView `--color-ripe-red-500`). Small error text on `surface` uses `error-text` `#FF6B6B` (5.72:1) |
| `error-text` | `#FF6B6B` | Inline error text/badges on dark surfaces |
| `warning` | `#FFB74D` | Warning status only (10.34:1 on bg) |
| `info` | `#6B94FF` | Informational status only (6.23:1 on bg) |
| `chart-1` | `#2962FF` | Series 1 (price/primary) |
| `chart-2` | `#22AB94` | Series 2 (up/positive) |
| `chart-3` | `#F23645` | Series 3 (down/negative) |
| `chart-4` | `#FFB74D` | Series 4 |
| `chart-5` | `#B388FF` | Series 5 |
| `chart-6` | `#4DD0E1` | Series 6 |

### Light

| Role | Hex | Used for |
| --- | --- | --- |
| `background` | `#FFFFFF` | App background |
| `surface` | `#F0F3FA` | Panels, sidebar, topbar |
| `surface-2` | `#E0E3EB` | Hover rows, borders, inputs |
| `border` | `#E0E3EB` | Dividers and panel outlines |
| `border-strong` | `#CDD2DE` | Hover/secondary borders, elevated edge |
| `text` | `#131722` | Primary text (17.90:1 on white) |
| `text-muted` | `#5D606B` | Secondary text (6.27:1 on white, 5.64:1 on `#F0F3FA`) |
| `primary` | `#2962FF` | Brand emphasis, primary actions (4.90:1 on white) |
| `primary-hover` | `#1E53E5` | Hover/active state |
| `primary-foreground` | `#FFFFFF` | Text/icons on primary fills |
| `link` | `#2962FF` | Inline links |
| `success` | `#00796B` | Status only (5.32:1 on white) |
| `error` | `#D32F2F` | Status only (4.98:1 on white) |
| `warning` | `#8F5100` | Status only |
| `info` | `#1E53E5` | Status only (6.13:1 on white) |

- Live TradingView observation 2026-12-16 (headless Chrome, `https://www.tradingview.com/chart/`):
  computed vars confirm primary `--color-tv-blue-500 #2962ff`,
  hover `#1e53e5`, up `#22ab94` (`#089981` 500), down `#f23645`,
  dark hues `#131722` and `#1e222d99` in the stylesheet, chart pane
  canvas, 38px topbar, 56px left drawing rail, right watchlist ~346px,
  UI type 14px base with 10–13px labels. Corbi follows this palette and
  layout grammar but keeps its own Fontshare type (Clash Display +
  Satoshi) and a wider 90/10 chart|selector split.
- Contrast checked (AA) 2026-12-16 via WCAG relative-luminance script:
  dark text/bg 12.07:1, muted/bg 5.84:1, white/primary 4.90:1, link/bg
  6.23:1, success/bg 6.24:1 (surface 5.54:1), error/bg 4.59:1
  (error-text on surface 5.72:1); light text/bg 17.90:1, muted/bg
  6.27:1, primary/bg 4.90:1, success 5.32:1, error 4.98:1,
  warning 6.28:1.
- Chart palette: fixed series order (`chart-1`…`chart-6`), TradingView-derived
  blue/teal/red/amber/violet/cyan; do not cycle hues decoratively.
- Semantic colors mean status only (a green "Delete" is a bug).
- Gradients: none. Flat surfaces and 1px role borders only.

## Fonts (Fontshare: fontshare.com)

| Role | Family | Weights used | Source / delivery |
| --- | --- | --- | --- |
| Display/heading | `Clash Display` | 600, 700 | Fontshare CSS link |
| Body/UI | `Satoshi` | 400, 500, 700 | Fontshare CSS link |

- CSS2 request:
  `https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=satoshi@400,500,700&display=swap`
- Verified 2026-12-16 against `api.fontshare.com/v2/css`: HTTP 200 with woff2/woff/ttf font-face rules for both families and the requested weights.
- License terms: Fontshare (Indian Type Foundry) fonts are free for personal and commercial use per fontshare.com; re-check the family page terms at selection time if redistributing files.
- Fallback stack: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Tabular figures in data tables/values: `font-variant-numeric: tabular-nums` (execution choice pending live evidence; recorded as a proposal here and applied to quote/price values).
- Weight budget: 2 weights per family (Clash Display 600/700; Satoshi 400/500/700 = 3) — at most 3 per family.

## Type scale (styles — heading element follows outline, not size)

| Style token | Size/line-height | Weight | Use |
| --- | --- | --- | --- |
| `display` | 40/44 | 600 | Auth panel title only |
| `title` | 24/30 | 600 | Page H1 |
| `heading` | 16/24 | 600 | Section H2 |
| `subheading` | 14/20 | 600 | H3 / panel titles |
| `body` | 14/20 | 400 | Default text, controls |
| `caption` | 12/16 | 500 | Helper text, meta, axis labels |

Compact dashboard density: body 14 px, panel padding 12–16 px, control height
32–36 px.

## House style

- Spacing unit / scale: 4 px base; 4/8/12/16/24/32.
- Radius scale: `2px` (TradingView-style panel/badge squareness), `4px` inputs/buttons, `8px` modal/card max, `10px` app icon tile.
- Elevation/shadows: none or subtle 1px borders; no drop shadows on panels.
- Borders: 1px solid `border` role.
- Icons: `lucide-react`, 16–18 px, 1.75 stroke, inherited color.
- Imagery: none — data-only (charts, quotes, tables); no illustrations or decorative art.
- Motion: 150–200 ms ease-out for hover/feedback; respect `prefers-reduced-motion`.

## Tokens

Published at: `app/frontend/src/styles.css` — token names by role
(`--color-background`, `--color-surface`, `--color-text`, `--color-primary`,
`--font-display`, `--font-sans`, `--text-title`, …), mapped into Tailwind v4
`@theme` and shadcn/Stealth CSS variables. Every component color traces to
this kit.

## Changelog

| Date | Change | By |
| --- | --- | --- |
| 2026-12-16 | Kit created: user chose Corbi name + TradingView design + Fontshare; agent created SVG logo variants and provisional palette/type tokens (AA-verified). | agent |
