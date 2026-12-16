---
name: Corbi UI
description: Design, build, or review Corbi UI with a proper brand kit (ask for logo, colors, and fonts — Fontshare at fontshare.com — when missing), strict heading hierarchy (one H1 per view, no H2-H1-H2 stacks, no whiteboard/report-style AI slop), and mandatory compare/contrast evidence from the tools/ dashboard + UI behavior (Laws of UX) pipelines with an explicit evidence class for every UI/UX rule
---

# Corbi UI

This skill refines Jakob's Law (`jakobs-law` skill) into UI practice:
users arrive with mental models from top products, *and* with visual
expectations — color meaning, type hierarchy, layout grammar. Corbi
earns trust by matching what they already read fluently, grounded in a
real brand kit, and by never shipping AI-generated "whiteboard" pages.

Read `references/brand-kit.md` for the brand intake and token rules,
`references/typography-hierarchy.md` for the heading/anti-slop rules,
and `references/research-compare.md` for the compare/contrast workflow.

This skill shares an **evidence gate** with `jakobs-law` (which familiar
conventions users learned) and `ui-behavior` (Laws of UX behavior over
time): every UI/UX rule states its class and source.

| Class | Trigger | Corbi response |
| --- | --- | --- |
| **Measured default** | ≥50% adoption in a **live** pipeline report | Adopt as Corbi default; cite report path + row/evidence |
| **Common — strongly prefer** | 25–49% adoption in a live report | Prefer it; state the local trade-off |
| **Deviation** | <25% adoption, or unmeasured | Decision record (`jakobs-law/templates/decision-record.md`) |
| **Corbi hard constraint** | Repo/user policy (brand kit, one H1/outline, anti-slop, shadcn + Stealth UI only, no comments/fallbacks/`apps/`) | Follow it and state the reason; never disguise it as a measured majority |

Offline synthetic samples (`*-offline-sample.*`) prove mechanics only and
are never evidence. Missing data is **unmeasured** — audit it against
live demos or list it as a gap; never replace it with "best practice says".

## Non-negotiables

1. **Brand kit first.** No screen is designed from invented colors or
   fonts. If the kit is missing or incomplete, ask (Step 0). Never
   silently default to a trendy gradient/purple/pairing-of-the-week.
2. **One H1 per view.** Heading outline is H1 → H2 → H3, in document
   order, with no level-skipping and no H2→H1→H2 sandwich. Ever.
3. **Research before designing.** Every screen/API surface gets a
   compare/contrast pass against top-starred open-source dashboards
   (Step 1) *before* pixels or endpoints are proposed.
4. **Product UI, not a report.** No whiteboard/marketing/essay layout:
   no centered hero prose, no stacked section banners, no explanatory
   paragraphs narrating the app. Interface copy is labels, values,
   states, and actions.
5. **Evidence-gated rules.** Every rule applied or reported names its
   class and cites a live report row, a law URL, or a dated demo
   observation. Items 1–4 are Corbi hard constraints with stated reasons;
   visual conventions, density, type/color execution, components, and
   behavior follow the classes above. Never invent a majority for a hard
   constraint.

## Step 0 — Brand intake gate (ask, don't invent)

Canonical kit: `docs/brand/brand-kit.md` (template:
`templates/brand-kit.md`). Before designing anything, check it for:

- **Logo** — primary/alternate/monochrome variants, clear space, min size
- **Color** — primary, neutrals, semantic (success/warning/error/info),
  and chart palette, as hex values with roles
- **Fonts** — heading font + body font, weights, source
  (Fontshare: <https://www.fontshare.com/>)

If any are missing, **stop and ask the user** using the questionnaire in
`references/brand-kit.md`: supply assets/hex values, point at a reference
brand, or authorize you to choose. Only with explicit authorization may
you select fonts/colors yourself — from Fontshare for fonts (verify the
family slug and weights via `api.fontshare.com/v2/css`, check its terms
on fontshare.com, record the choice + rationale in the kit). "We have no
brand yet" is a valid answer: record provisional choices as provisional,
dated, in the kit — still never an unexamined default.

## Step 1 — Compare/contrast research (mandatory)

1. Run both pipelines from the repo root and read the newest live reports:

   ```sh
   node tools/bin/run-pipeline.mjs --limit 10
   node tools/bin/run-ui-behavior-pipeline.mjs --limit 10
   ```

   - `tools/reports/*-dashboard-benchmark.md` — stack, layout, API,
     organization, and Jakob's Law conventions.
   - `tools/reports/*-ui-behavior-benchmark.md` — Laws of UX behavior
     frequencies with per-repo source/dependency evidence.

   Use `--source curated` when GitHub search quota is tight; set
   `GITHUB_TOKEN` in the environment only (never commit it) for higher
   limits. Offline samples (`*-offline-sample.*`) are not evidence.

2. Open the live demo/homepage of the top 2–3 most similar dashboards
   (`tools/browser/`), exercise loading, empty/error/success, destructive,
   search/filter, keyboard/focus, and onboarding flows, and record what
   you observed with product + date.
3. Fill `templates/compare-contrast.md` per surface — UI patterns
   (layout, color use, type, components, states), **behavior patterns**
   (Laws of UX), **and** API patterns (endpoints, payload/error shapes,
   pagination, auth). For each row record the evidence class (`default`
   ≥50%, `common` 25–49%, `deviation` <25% + decision record, `hard`
   constraint, `manual` dated demo observation), the report adoption
   (count/total + %), and the citation. Load `ui-behavior` for behavior,
   state, and flow depth and its audit checklist.

## Step 2 — Apply the brand kit as tokens

- Color by **role**, not vibe: primary = brand/interactive emphasis;
  neutrals = surfaces/text/borders; semantic = status only; chart
  palette ordered and colorblind-checked. Meet WCAG AA contrast
  (4.5:1 text, 3:1 large/UI). Gradients only if the brand kit defines
  them.
- Type by **style token**, not by heading level: define
  display/title/body/caption sizes+weights in the kit; choose the
  heading *element* by outline position, then style it. Never promote
  an element to H1 because you want it bigger. Load only the weights
  the kit uses (typically ≤3 per family).
- Publish tokens where the frontend reads them (CSS variables /
  framework theme) once the frontend exists; the kit in `docs/brand/`
  is the source every token traces back to. No raw hex/px inventions
  in components.
- **Evidence class for visual rules:** kit values (colors, fonts, logo)
  are user-owned brand inputs — hard constraints, not votes. Execution
  choices the kit leaves open (density, radius, tabular numerals, chart
  palette behavior, state styling) follow the live dashboard/behavior
  reports and dated demo observations: ≥50% measured default, 25–49%
  common with a stated trade-off, <25% deviation with a decision record.
  If research suggests the kit itself should change, propose the kit edit
  explicitly with compare/contrast evidence — never change it silently.

## Step 3 — Heading hierarchy and anti-slop layout

The full rules and good/bad outlines are in
`references/typography-hierarchy.md`. The invariant:

```text
H1  Page title (exactly one per view)
└── H2  Section
    └── H3  Subsection / panel group
```

- Never H2 before H1, never a second H1, never H1→H3 skip, never
  H2→H1→H2 sandwich, never a heading chosen for its font size,
  never repeated identical headings as decoration.
- Test: read only the headings — they must form a coherent table of
  contents a screen reader can navigate by.
- Layout is an app shell (sidebar/topbar/content) filled with tasks,
  data, and controls — not a report. Empty states get one short line
  plus one action; dashboards get filters/data/states. If a block of
  UI text reads like an essay introduction, delete it and replace it
  with the control it was describing.
- These heading and layout rules are **Corbi hard constraints** (reason:
  screen-reader navigation, visual scanning, anti-slop discipline), not
  measured majorities. Keep them labeled that way in the compare/contrast
  table. Spacing, density, panel grouping, and state presentation that the
  text leaves open follow the evidence classes — cite the report row or
  dated demo observation; 25–49% states the trade-off; <25% gets a
  decision record.

## Step 4 — Build and audit

Audit every surface against this list before calling it done. Each item
names its evidence class + citation (report row, law URL, demo date, or
hard-constraint reason):

- [ ] Both live pipeline reports read (or dated reason one could not run)
- [ ] Brand kit exists; logo/colors/fonts used exactly as recorded
      (or Step 0 answers recorded as provisional)
- [ ] Compare/contrast table filled with evidence class + citation per row;
      deviations justified/recorded
- [ ] Behavior/state/flow checklist run
      (`ui-behavior/references/behavior-audit-checklist.md`); manual-audit
      gaps listed honestly, never given invented frequencies
- [ ] Exactly one H1; outline passes (no skips, no sandwich) — `hard`
- [ ] No whiteboard/report patterns (hero prose, banner stacks,
      decorative sections, card-in-card nesting) — `hard`
- [ ] Colors by role with AA contrast; fonts = kit families/weights — `hard` (brand kit)
- [ ] API surface matches the compared conventions (or recorded)

## Output

Deliver: the brand-kit path + intake status, the reports read (paths +
sample size N), the compare/contrast table, the heading outline of the
surface, the evidence class + citation for every rule/claim, and any
deviations with decision records (see `jakobs-law` templates).

## Checklist

- [ ] Kit checked/asked (logo, color, fonts) — nothing invented silently
- [ ] Live dashboard + UI behavior reports read; top demos compared (UI + behavior + API)
- [ ] Every rule labeled with evidence class + citation (offline samples never cited)
- [ ] Tokens trace to the kit; contrast verified
- [ ] One H1, ordered outline, zero slop patterns (`hard` constraints stated)
