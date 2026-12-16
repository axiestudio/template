# Laws of UX — catalog and code-observable signals

Source: <https://lawsofux.com/> (verified 2026-12-16 against the site's
`llms.txt` and per-page Markdown). The runnable source of truth for
frequencies is `tools/reports/*-ui-behavior-benchmark.md`; the detector
tables live in `tools/lib/laws-of-ux.mjs`. If a report and this page
disagree, the report wins.

## How to read this catalog

Each law lists its definition (laws-of-ux.com), the UI behavior it
governs, and how the behavior pipeline observes it:

- **Code signals** — detector ids in `tools/lib/laws-of-ux.mjs`. A match
  yields a real file path, dependency name, or source snippet in the
  report. Absence in a run is not proof the behavior is missing; the
  sample reads a bounded set of prioritized source files per repo.
- **Manual audit only** — no honest static-code proxy exists. Audit these
  against live demos; never assign them a pipeline frequency.

## Theory and usability laws

| Law | Source | What it governs | Corbi audit |
| --- | --- | --- | --- |
| Aesthetic-Usability Effect | <https://lawsofux.com/aesthetic-usability-effect/> | Attractive design is perceived as more usable, masking minor issues | Code signals: `design-tokens` (theme/token system). Manual: visual coherence, spacing rhythm |
| Choice Overload | <https://lawsofux.com/choice-overload/> | Too many options overwhelm decision-making | Code signals: `progressive-disclosure`, `visible-filter-controls`, `presets-templates` |
| Chunking | <https://lawsofux.com/chunking/> | Information grouped into meaningful wholes is easier to process | Code signals: `pagination-virtualization`, `form-sections` |
| Doherty Threshold | <https://lawsofux.com/doherty-threshold/> | Interaction pace under ~400ms keeps users productive | Code signals: `skeleton-loading`, `loading-indicator`, `optimistic-ui`, `motion-transitions`. Manual: measure real latency (<400ms) |
| Fitts's Law | <https://lawsofux.com/fittss-law/> | Target acquisition time depends on target size and distance | Code signals: `touch-sized-controls`, `pinned-action-bar`. Manual: real hit-area inspection at viewport sizes |
| Goal-Gradient Effect | <https://lawsofux.com/goal-gradient-effect/> | Effort accelerates as a visible goal gets closer | Code signals: `multi-step-wizard`. Manual: does progress visibly advance per step? |
| Hick's Law | <https://lawsofux.com/hicks-law/> | Decision time grows with number and complexity of choices | Code signals: `command-palette`, `typeahead-select`, `overflow-menu` |
| Jakob's Law | <https://lawsofux.com/jakobs-law/> | Users prefer products that work like ones they already know | Code signals: `keyboard-shortcuts`, `url-synced-state`. Broader conventions: `jakobs-law` pipeline |
| Law of Common Region | <https://lawsofux.com/law-of-common-region/> | A shared boundary makes elements read as a group | Code signals: `card-containers`. Manual: grouping boundaries in screenshots |
| Law of Proximity | <https://lawsofux.com/law-of-proximity/> | Nearby objects are perceived as a group | Manual audit only: spacing expresses grouping and separation |
| Law of Prägnanz | <https://lawsofux.com/law-of-pr%C3%A4gnanz/> | Ambiguous/complex visuals are perceived in the simplest form | Code signals: `icon-system`. Manual: icon/form simplicity |
| Law of Similarity | <https://lawsofux.com/law-of-similarity/> | Similar-looking elements are perceived as related | Code signals: `shared-component-variants`. Manual: same action looks/behaves the same everywhere |
| Law of Uniform Connectedness | <https://lawsofux.com/law-of-uniform-connectedness/> | Visually connected elements feel more related | Manual audit only: connectors, shared containers, not color alone |
| Mental Model | <https://lawsofux.com/mental-model/> | Users act on what they believe the system is | Code signals: `destructive-confirm`. Manual: predictable transitions and state naming |
| Miller's Law | <https://lawsofux.com/millers-law/> | Working memory holds about 7 ± 2 items | Code signals: `grouped-navigation`, `tabbed-content` |
| Occam's Razor | <https://lawsofux.com/occams-razor/> | Prefer the explanation/interaction with fewest assumptions | Manual audit only: remove controls/fields/steps that do not earn their place |
| Paradox of the Active User | <https://lawsofux.com/paradox-of-the-active-user/> | Users start using software without reading manuals | Code signals: `skippable-onboarding`. Manual: time-to-first-meaningful-action |
| Pareto Principle | <https://lawsofux.com/pareto-principle/> | ~80% of effects come from ~20% of causes | Code signals: `quick-actions`. Manual: are the most-used actions surfaced first? |
| Parkinson's Law | <https://lawsofux.com/parkinsons-law/> | Tasks expand to fill available time | Code signals: `debounced-autosave`. Manual: unnecessary steps or waits |
| Peak-End Rule | <https://lawsofux.com/peak-end-rule/> | Experiences are judged by peak and ending | Code signals: `toast-feedback`, `empty-state`, `inline-validation`, `undo-action` |
| Postel's Law | <https://lawsofux.com/postels-law/> | Be liberal accepting input; conservative emitting output | Code signals: `input-normalization`. Manual: error copy for messy input |
| Selective Attention | <https://lawsofux.com/selective-attention/> | Attention focuses on a goal-relevant subset | Code signals: `focus-management`. Manual: one dominant CTA, no competing noise |
| Serial Position Effect | <https://lawsofux.com/serial-position-effect/> | First and last items in a series are remembered best | Code signals: `pinned-nav-extremes`. Manual: what sits first/last in navigation? |
| Tesler's Law | <https://lawsofux.com/teslers-law/> | Irreducible complexity must live somewhere | Code signals: `smart-input-widgets`. Manual: who absorbs complexity — system or user? |
| Von Restorff Effect | <https://lawsofux.com/von-restorff-effect/> | The item that differs is remembered most | Code signals: `primary-cta-variant`, `status-badges`, `active-nav-indicator` |
| Zeigarnik Effect | <https://lawsofux.com/zeigarnik-effect/> | Unfinished tasks are remembered better than finished ones | Code signals: `onboarding-checklist`, `progress-to-goal` |

## Psychology laws

| Law | Source | What it governs | Corbi audit |
| --- | --- | --- | --- |
| Cognitive Bias | <https://lawsofux.com/cognitive-bias/> | Systematic judgment errors shape perception and decisions | Manual audit only: defaults, anchoring, confirmation copy, loss framing |
| Cognitive Load | <https://lawsofux.com/cognitive-load/> | Mental resources needed to understand and use the interface | Manual audit only: count choices/fields per screen; move optional detail behind disclosure |
| Flow | <https://lawsofux.com/flow/> | Full immersion with energized focus and enjoyment | Manual audit only: remove interruptions and blocking modals for non-critical work |
| Working Memory | <https://lawsofux.com/working-memory/> | Temporary holding and manipulation of task information | Code signals: `tooltips-help`, `persisted-preferences` |

## Evidence rules for applying a law

1. **Cite the law URL and the report row** (adoption count/total, verdict,
   example evidence path or dependency) whenever you invoke a law.
2. **≥50% adoption** → measured Corbi default. **25–49%** → common,
   strongly prefer with a stated trade-off. **<25%** → deviation needing
   a decision record. This matches the Jakob's Law pipeline thresholds.
3. **Manual-only laws** are audited against live demos and recorded as
   dated observations; they never get a fabricated percentage.
4. **Never cite the offline synthetic sample** as evidence.
5. **Hard constraints win without pretending to be evidence** (one H1
   per view, brand kit, shadcn + Stealth UI only, no comments, no
   fallbacks, no `apps/`). State the constraint and its reason.
