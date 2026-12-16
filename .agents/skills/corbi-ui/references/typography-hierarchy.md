# Typography & heading hierarchy — the anti-slop rules

Agents default to writing pages like reports/whiteboards: an H2 banner,
then a big H1 in the middle, then another H2 at the bottom, with
paragraphs of explanation between. That is AI slop in a product UI. It
breaks screen-reader navigation, visual scanning, and user trust.
These rules are absolute for Corbi UI.

**Evidence class:** rules 1–10 below are **Corbi hard constraints**
(`hard`) with the reason stated — screen-reader outline navigation,
visual scanning, anti-slop discipline, and the user's explicit policy.
They are *not* measured majorities and must never be presented as one.
They override any pipeline frequency. Execution choices the rules leave
open (type scale sizes, density, spacing, radius, panel styling) follow
the shared evidence gate in `../SKILL.md`: cite the live dashboard/
behavior report row or a dated demo observation; 25–49% states the
trade-off; <25% or unmeasured needs a decision record.

## The rules

1. **Exactly one H1 per view** — the page/screen title. Not per
   section, not per card, not "the big text". If a screen is a view,
   it has one H1.
2. **Outline order is document order:** H1 → H2 → H3 → H4. Never H2
   before the H1. Never H1 again after H2s begun (the
   H2 → H1 → H2 sandwich is the signature slop pattern — banned).
3. **No level-skipping:** H1 → H3 is wrong even if H3 "looks right".
   Insert the H2 or use H2.
4. **Headings are structure, not styling.** Choose the element by
   outline position; achieve size/weight/color with the type-scale
   token (brand kit). Needing a bigger H2? Fix spacing/weight — do
   not promote it to H1. Needing smaller? Style down, don't demote.
5. **No decorative or repeated headings.** Every heading must
   uniquely name its section ("Revenue by region", not "Overview"
   four times). If text repeats as a label 6×, it is a component
   label, not a heading.
6. **Panels/cards:** a panel inside an H2 section titles at H3 (or is
   a labelled widget via `aria-labelledby` pointing at its title).
   Card grids of peers share one parent H2 — they don't each become
   H1/H2 banners.
7. **Tables/figures** use `<caption>`/labels; chart titles are
   figure labels (H3 under their section, or aria-label) — charts
   don't mint H1s.
8. **Empty/loading/error states** get a short heading at the correct
   outline level (usually H2 under the page H1) plus one line of
   guidance and one action. No essay.
9. **The TOC test:** extract only the headings, in order. They must
   read as a coherent outline of the screen. If the outline looks
   like a blog post, the page is wrong.
10. **No report/whiteboard layout in product UI:** no centered hero
    text blocks, no stacked full-width section banners, no
    alternating marketing sections, no paragraphs explaining what the
    app does above the work area. App shell = sidebar/topbar +
    controls + data. Copy = labels, values, states, actions.

## Examples

### ❌ Slop (banned)

```text
H2  Welcome to Corbi            ← banner before any H1
H1  Your powerful analytics     ← H1 in the middle, report voice
p   Corbi helps you... (3 lines)
H2  Powerful dashboards
H2  Beautiful charts
H1  Get started today           ← second H1, marketing close
```

Fails rules 1, 2, 5, 9, 10 — and screen readers announce nonsense.

### ✅ Dashboard view

```text
H1  Revenue                       (page title, in the topbar/content head)
└── H2  Last 30 days              (filter section — or a labelled control, see below)
H2  Revenue by region
└── H3  Europe
└── H3  Americas
H2  Top products
```

Filters/time-range are usually *controls*, not headings — prefer a
labelled toolbar over an H2 "Filters" when the live dashboard/behavior
report or a dated demo shows that as the dominant pattern; otherwise
record the choice as common/deviation with its trade-off.

### ✅ Settings view

```text
H1  Settings
H2  Profile
H2  Notifications
H2  API tokens
```

Peer sections are peer H2s under one H1. Never promote the first
section to H1 because it renders first.

## Review checks

Each check is a `hard` constraint (reason: outline navigation, scanning,
anti-slop) — label it as such in the compare/contrast table:

- [ ] One H1; outline extracted and read — coherent TOC?
- [ ] No H2-before-H1, no H1 reappearance, no level skips
- [ ] No heading picked for its default font size
- [ ] No hero/report prose; copy is labels/values/states/actions
- [ ] Panel/chart titles sit at the correct level under their section
- [ ] Open execution choices (scale/density/spacing) cite a live report
      row, a dated demo observation, or a decision record — never an
      offline synthetic sample
