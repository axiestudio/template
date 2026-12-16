---
name: UI Behavior
description: Apply evidence-based Laws of UX (lawsofux.com) to Corbi UI behavior - loading, feedback, navigation, forms, onboarding, motion, errors - by running tools/bin/run-ui-behavior-pipeline.mjs and comparing top-starred open-source implementations before stating any behavioral rule
---

# UI Behavior

This skill governs how Corbi's interface **behaves over time**: what
happens while data loads, after an action, on empty/error states, across
steps, when navigating, and when the user is interrupted. Its grounding
is [Laws of UX](https://lawsofux.com/) — all 30 laws are catalogued in
`references/laws-of-ux.md`.

It sits beside the other two UI/UX skills and shares one evidence gate:

- `jakobs-law` — *which* familiar conventions users already learned
  (layout, labels, API shapes, organization).
- `ui-behavior` — *how* interactions behave through time (this skill).
- `corbi-ui` — *how* the product looks, reads, and is branded (brand kit,
  heading law, anti-slop layout). Its Step 0 brand gate still applies
  before any pixels.

Read `references/laws-of-ux.md` for the 30-law catalog, code-observable
signals, and manual-only laws. Read `references/behavior-audit-checklist.md`
before shipping a surface. Fill `templates/compare-contrast.md` per
surface.

## Evidence gate (applies to every UI/UX rule)

Every rule you apply or state must declare which class it belongs to and
where its evidence lives. Never present a preference as a measured fact.

| Class | Trigger | What Corbi does |
| --- | --- | --- |
| **Measured default** | ≥50% adoption in a **live** pipeline report | Adopt as Corbi default |
| **Common — strongly prefer** | 25–49% adoption in a live report | Prefer it; state the local trade-off in one line |
| **Deviation** | <25% adoption, or no evidence in the report | Needs a decision record (`jakobs-law/templates/decision-record.md`) |
| **Corbi hard constraint** | Repo policy / explicit user decision (brand kit, one H1 per view, shadcn + Stealth UI only, no comments, no fallbacks, no `apps/`, no whiteboard/report UI) | Follow it; state the reason. Never disguise it as a majority finding |

Rules for citing evidence:

- Cite the live report file (`tools/reports/YYYY-MM-DD-dashboard-benchmark.md`
  and/or `tools/reports/YYYY-MM-DD-ui-behavior-benchmark.md`), the law URL
  (e.g. <https://lawsofux.com/doherty-threshold/>), and at least one
  cited file or dependency from the report.
- Offline synthetic samples (`*-offline-sample.*`) prove the pipeline
  mechanics only — never cite them as evidence for a rule.
- A law listed under "Laws with no detected behavior" is a **manual audit
  gap**, not a default. Audit it by hand against live demos, or mark it
  unverified — do not invent a frequency.
- If the live report disagrees with a convention written in a skill file,
  the report wins; log the skill update.

## Workflow

1. **Refresh the evidence.** From the repo root run both pipelines and
   read the newest reports:

   ```sh
   node tools/bin/run-pipeline.mjs --limit 10
   node tools/bin/run-ui-behavior-pipeline.mjs --limit 10
   ```

   Read `tools/reports/*-dashboard-benchmark.md` (stack, layout, API,
   organization, Jakob's Law) and `tools/reports/*-ui-behavior-benchmark.md`
   (Laws of UX behavior frequencies with per-repo source/dependency
   evidence). Use `--source curated` when GitHub search quota is tight;
   add `GITHUB_TOKEN` in the environment only (never commit it) for
   higher limits. `--files N` changes source files scanned per repo
   (default 28). If reports are stale or cover different repos, re-run
   before deciding.

2. **Compare and contrast the actual products.** Frequencies say *what
   exists in code*; demos show *how it lands*. Open the live
   demo/homepage of the top 2–3 most similar repos from the dashboard
   report (`tools/browser/`), exercise loading, empty/error, success,
   destructive, search/filter, keyboard/focus, and onboarding flows,
   and record what you observed with product + date.

3. **Fill `templates/compare-contrast.md` per surface.** For each law and
   behavior touched by the surface record: law URL, reference products,
   behavior observed, report adoption (count/total + %), evidence class,
   Corbi adopts/differs, and the source you cite. For each deviation copy
   `jakobs-law/templates/decision-record.md`.

4. **Design with the defaults.**
   - Loading: acknowledge interaction fast; skeletons/spinners/busy
     states; no blocking waits without feedback (Doherty Threshold).
   - Choice: cut decisions per view; command palette, typeahead,
     overflow menus, progressive disclosure, visible filters (Hick's Law,
     Choice Overload).
   - Grouping: chunk navigation/forms/data; tabs, fieldsets, pagination
     or virtualization (Miller's Law, Chunking, Law of Common Region).
   - Endings: toast/snackbar confirmation, guided empty states, inline
     validation, undo for reversible actions (Peak-End Rule).
   - Direction: step/wizard progress and onboarding checklists
     (Goal-Gradient Effect, Zeigarnik Effect).
   - Targets & emphasis: touch-sized controls, pinned action bars,
     distinct primary CTA, semantic status badges (Fitts's Law, Von
     Restorff Effect).
   - Input & complexity: lenient input normalization, smart widgets,
     skippable onboarding, sensible defaults (Postel's Law, Tesler's Law,
     Paradox of the Active User).
   - Memory & focus: tooltips/help, persisted preferences, visible focus
     management (Working Memory, Selective Attention).

5. **Audit before done.** Run `references/behavior-audit-checklist.md`.
   Mark each item `Pass`, `Fixed`, or `Accepted risk` (decision record
   required) and include the evidence class + citation on every rule you
   report to the user.

## Hard rules

- **Evidence over taste.** No "users expect…", "best practice says…", or
  "studies show…" without a live report citation, law URL, or dated demo
  observation.
- **No fabricated majorities.** Only call something a Corbi default when
  the live report shows ≥50% adoption across its sample, and state N.
- **Do not measure microseconds from static code.** Doherty's <400ms target
  is a runtime property; verify with browser/DevTools timing, not the
  pipeline's existence check.
- **Motion needs reduced-motion handling** (`prefers-reduced-motion`) and a
  reason; animation is never decoration alone.
- **Use only shadcn/ui as the base and Stealth UI for complex components**
  (repo UI library policy in `docs/lint-policy.md`); behavioral patterns
  must be implemented with those, not a new component library.
- **No dark patterns.** Cognitive Bias / Selective Attention findings
  must serve the user's goal; confirm destructive actions and keep
  defaults honest.

## Output

When this skill is used, deliver:

1. Which live reports were read (paths + sample size N) and the laws
   applied, each with its URL and evidence class
2. The filled compare/contrast table path
3. Adopted defaults and common preferences; deviations with decision
   record links
4. The behavior audit result (pass / fixed / accepted-risk) and any
   manual-audit laws you could not verify from code evidence

## Checklist

- [ ] Both live pipeline reports read (or dated reason one could not run)
- [ ] Top 2–3 live demos exercised and observations dated
- [ ] Every rule cites law URL + report/demo evidence (offline sample never cited)
- [ ] Deviations have decision records; hard constraints state their reason
- [ ] Behavior audit checklist run; gaps listed honestly
