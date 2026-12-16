# UI behavior audit checklist (Laws of UX)

Run this before shipping a screen, component, or flow. For every item
mark `Pass`, `Fixed`, or `Accepted risk` (with a decision record), and
write the **evidence class + citation** next to it:

- `default` — ≥50% adoption in the live `*-ui-behavior-benchmark.md`
- `common` — 25–49% adoption (trade-off stated)
- `hard` — Corbi hard constraint with stated reason
- `manual` — dated observation from a live demo (no pipeline frequency)

Never mark an item "Pass — best practice".

## Loading and responsiveness (Doherty Threshold)

- [ ] Every async action shows an immediate busy/skeleton/loading state; no silent wait
- [ ] Loading placeholders match the layout they replace (no jump on resolve)
- [ ] Optimistic updates or deferred rendering used where a round-trip would block typing/navigation
- [ ] Real interaction latency checked (<400ms target); measure, do not infer from code
- [ ] Motion has a purpose and respects `prefers-reduced-motion`
- [ ] Citation: report row + law URL, or dated demo timing

## Choice and decision load (Hick's Law, Choice Overload, Miller's Law, Chunking, Pareto, Serial Position)

- [ ] One primary action per view; secondary actions sit in an overflow menu
- [ ] Large option sets are searchable (command palette or typeahead/combobox)
- [ ] Optional/advanced choices are behind progressive disclosure; presets exist for blank-slate flows
- [ ] Filters/search controls are visible and narrow the data set
- [ ] Navigation is chunked into labelled sections; tabs or segmented views separate peer content
- [ ] Long data sets paginate or virtualize
- [ ] Most-used actions/views are surfaced as quick actions
- [ ] Important destinations sit first/last in navigation (Serial Position)
- [ ] Citation: report row for each pattern used, or demo observation

## Forms and input (Postel's Law, Tesler's Law, Parkinson's Law, Paradox of the Active User)

- [ ] Input is normalized leniently on the way in (trim, case-insensitive, parse) and validated strictly
- [ ] Long forms are chunked into fieldsets/sections with clear labels
- [ ] Smart widgets replace raw text where a known control exists (date picker, slider, switch, combobox)
- [ ] Debounced/autosaved inputs absorb effort; no unnecessary submit clicks
- [ ] Onboarding/first-run help is skippable/dismissible; the user can act immediately
- [ ] Errors are inline, field-level, and say how to fix the input
- [ ] Citation: report rows + demo pass

## Feedback and endings (Peak-End Rule, Mental Model, Zeigarnik Effect, Goal-Gradient Effect, Von Restorff Effect)

- [ ] Success produces explicit feedback (toast/snackbar or inline confirmation)
- [ ] Empty states explain what goes here and offer one next action
- [ ] Destructive actions require confirmation; reversible actions offer undo
- [ ] Multi-step flows show current step and progress; onboarding shows unfinished setup (checklist/progress)
- [ ] Primary CTA has a distinct variant; statuses use semantic badges; active navigation is visibly distinct
- [ ] Peak moment (first success, error recovery) and the ending (completion) are intentionally designed
- [ ] Citation: report rows + law URLs + demo observations

## Memory, attention, and accessibility (Working Memory, Selective Attention, Cognitive Load, Flow, Gestalt laws)

- [ ] Tooltips/help text explain unfamiliar controls; labels do not rely on memory
- [ ] User preferences (theme, layout density, sidebar state) persist
- [ ] Focus is managed explicitly on dialogs/menus; `focus-visible` states exist; no keyboard traps
- [ ] One thing dominates the screen; no competing visual noise
- [ ] Related content shares a bounded container; spacing expresses grouping; similar actions look/behave alike
- [ ] No blocking modal interrupts non-critical work mid-flow (Flow)
- [ ] Every extra field/choice has been justified; optional detail is disclosed on demand (Cognitive Load, Occam's Razor)
- [ ] Defaults and framing are honest; no dark patterns (Cognitive Bias)
- [ ] Citation: report rows where detected; otherwise dated manual demo audit

## Visual and brand gates (from `corbi-ui`)

- [ ] Brand kit exists and was checked/asked (`docs/brand/brand-kit.md`); no invented colors/fonts
- [ ] Exactly one H1, outline H1 → H2 → H3, no H2 → H1 → H2 sandwich, no level skips
- [ ] Product UI, not a report/whiteboard: no hero prose, banner stacks, or essay copy
- [ ] Colors by role with WCAG AA contrast; fonts match the kit; tokens trace to the kit
- [ ] UI built with shadcn/ui as base and Stealth UI for complex components (`docs/lint-policy.md`)

## Hand-off

- [ ] Compare/contrast table filled (`../templates/compare-contrast.md`) with evidence class per row
- [ ] Every deviation has a decision record (`../../jakobs-law/templates/decision-record.md`)
- [ ] Manual-audit laws you could not verify are listed as gaps with a date to verify
