---
name: Jakob's Law
description: Apply Jakob's Law when designing or reviewing Corbi UI, navigation, API, naming, or folder organization - copy mental models users already learned from top products, run the tools/ dashboard pipeline for evidence before inventing a new pattern, and pair behavior decisions with ui-behavior (Laws of UX) evidence
---

# Jakob's Law

> Users spend most of their time on other sites. This means that users prefer
> your site to work the same way as all the other sites they already know.
> — Jakob Nielsen, via [lawsofux.com/jakobs-law](https://lawsofux.com/jakobs-law/)

Read `references/jakobs-law.md` for the full law, takeaways, and origins.
Read `references/dashboard-conventions.md` when you need the conventions
top dashboards converge on. Use `references/audit-checklist.md` to review
a screen, API, or folder layout before shipping it.

**UI refinement:** for anything visual — brand kit (logo/color/fonts),
type scale, heading hierarchy, anti-slop layout — load the `corbi-ui`
skill. This skill governs *which* mental model to copy; `corbi-ui`
governs how it looks and reads. Never design a screen from this skill
alone without the brand-kit gate in `corbi-ui` Step 0.

**Behavior refinement:** for how interactions behave over time — loading,
feedback, empty/error/success states, forms, wizards, onboarding, motion
— load the `ui-behavior` skill (Laws of UX). All three skills share the
evidence gate below: every UI/UX rule states its evidence class and cites
a live pipeline report, a law URL, or a dated demo observation.

## When to use this skill

Load it before:

- Designing or changing navigation, layout, a dashboard, forms, tables,
  filters, charts, settings, onboarding, empty/loading/error states
- Designing API endpoints, payloads, pagination, errors, or auth flows
- Choosing folder structure, naming, component, or file conventions
- Reviewing any UI/API proposal that invents a new interaction or label

Do not use it to copy a product wholesale, or to block a justified,
measurable improvement. It says *default to the familiar*; exceptions must
be argued in `templates/decision-record.md`.

## Workflow

1. **Refresh the evidence.** Run both pipelines from the repo root and
   read their newest reports before deciding. They check the top-starred
   open-source dashboards for UI, API, and organization patterns (Jakob's
   Law — what users already know) and UI behavior (Laws of UX — how
   interfaces behave):

   ```sh
   node tools/bin/run-pipeline.mjs --limit 10
   node tools/bin/run-ui-behavior-pipeline.mjs --limit 10
   ```

   Read the newest `tools/reports/*-dashboard-benchmark.md` and
   `tools/reports/*-ui-behavior-benchmark.md` (JSON twins with the same
   names). Use `--source curated` when GitHub search quota is tight; add
   `GITHUB_TOKEN` to the environment (never commit it) for higher limits.
   Offline samples (`*-offline-sample.*`) prove mechanics only — never
   cite them as evidence.

2. **Name the user's existing mental model.** For the decision at hand,
   ask: *where did the user already learn this?* Name the reference
   products from the report (e.g. Grafana, Metabase, Superset, Redash,
   react-admin) and the convention they share — layout, label, verb,
   placement, keyboard shortcut, icon, or file location.

3. **Default to the shared convention.** If a majority (≥50%) of the
   sampled dashboards do it the same way, Corbi does it that way too: same
   vocabulary, same placement, same defaults, same failure behavior.
   Patterns at 25–49% are common — strongly prefer them with a stated
   trade-off. Anything rarer is a deviation needing a decision record
   (step 6). Cite the report row (adoption + evidence file/dependency)
   for every rule you apply.

4. **Audit the specific surface.** Run `references/audit-checklist.md`
   against the design/API/layout. Cover: navigation & layout, search &
   filters, tables & pagination, charts, forms, settings, auth, loading/
   empty/error states, API verbs/errors/pagination/versioning, and folder
   naming. Fix every “invented” item that has a familiar equivalent.

5. **Minimize discord on change.** When Corbi must change a familiar
   pattern, do not yank it away: preview the new flow, keep the old label/
   route working for a transition period, and let users opt in. This is
   the YouTube 2017 lesson — preview, feedback, revert — in
   `references/jakobs-law.md`.

6. **Record deliberate deviations.** Copy
   `templates/decision-record.md`, fill one per deviation, and keep it
   with the change. State: the familiar convention, why Corbi differs,
   what users must relearn, and how the transition is softened.

## Evidence gate (all UI/UX rules)

Every rule stated or applied must name its class and source. The same
gate is used by `corbi-ui` and `ui-behavior`:

| Class | Trigger | Corbi response |
| --- | --- | --- |
| Measured default | ≥50% adoption in a **live** pipeline report | Adopt as Corbi default; state N and the report path |
| Common — strongly prefer | 25–49% adoption in a live report | Prefer it; state the local trade-off |
| Deviation | <25% adoption, or unmeasured | Decision record required (`templates/decision-record.md`) |
| Corbi hard constraint | Explicit repo/user constraint: brand kit first, one H1 per view, shadcn + Stealth UI only, no comments, no fallbacks, no `apps/`, no whiteboard/report UI | Follow it and state the reason; never present it as a measured majority |

- Cite the live report path plus the row and its file/dependency evidence;
  for a Laws-of-UX behavior, also cite the law URL
  (e.g. <https://lawsofux.com/doherty-threshold/>).
- Offline synthetic samples are never evidence. Missing data is
  "unmeasured" — audit it against live demos or list it as a gap; never
  replace it with "best practice says".

## Hard rules

Each rule below is an evidence-backed default from the reports, not
taste. If a live report disagrees, the report wins and this file is
updated.

- **No invented labels or icons** for actions users know from elsewhere
  (Save, Export, Refresh, time-range picker, settings gear, kebab menu).
- **No invented gestures** where a standard click/keyboard pattern exists.
- **No surprising API shapes:** conventional REST verbs, predictable
  URLs, standard error envelopes, cursor/offset pagination users expect.
- **No surprise folder layouts:** use the structure the pipeline shows
  top projects converge on (`src/`, feature/page folders, shared
  components, `docs/`, `.github/workflows/`), unless recorded.
- **Evidence over taste.** “I prefer it this way” is not a reason to
  diverge. Cite the pipeline report or record the deviation.

## Output

When this skill is used, deliver:

1. The convention chosen, its evidence class (measured default / common /
   hard constraint), the live report path + cited evidence, and the
   reference products that taught it
2. Any deviations, each with a decision record
3. The checklist result (pass / fixed / accepted-risk per section)

## Checklist

- [ ] Live dashboard pipeline report read (or dated reason it could not run)
- [ ] Live UI behavior report read when a state, flow, or interaction is touched
- [ ] Every rule labeled with evidence class + citation (report row, law URL, or dated demo)
- [ ] Familiar convention named with reference products
- [ ] Audit checklist run on the surface
- [ ] Deviations recorded; transition/revert path provided
