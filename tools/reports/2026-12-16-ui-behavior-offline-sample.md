# Corbi UI behavior benchmark — top open-source dashboards through Laws of UX

> Generated 2026-12-16T14:04:46.291Z by `tools/bin/run-ui-behavior-pipeline.mjs`.
> Grounded in [Laws of UX](https://lawsofux.com/) and the repository's Jakob's Law benchmark.
> Behaviors below are **observed** in real source files/dependencies of top-starred open-source dashboards, not assumed. >=50% = Corbi default; 25-49% = common / strongly prefer; <25% = deviation needing a decision record.

## Method

- OFFLINE synthetic sample (tools/fixtures/sample-behavior-repo.json) — mechanics only, not live evidence. Re-run without --offline for real data.

## Shortlist

| Repo | ★ | Lang | License | Pushed | Behavior source files | Why sampled |
| --- | --- | --- | --- | --- | --- | --- |
| [corbi-fixture/sample-behavior-dashboard]() | 0 | TypeScript | MIT | 2026-01-01 | 13/13 fetched (10 candidate paths) | synthetic fixture |

## Laws of UX synthesis — observed behavior patterns

Sample size N=1. **Offline synthetic sample — verdicts illustrate the format and are not evidence.**

### Aesthetic-Usability Effect

Source: <https://lawsofux.com/aesthetic-usability-effect/> — Users often perceive aesthetically pleasing design as design that's more usable.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Design token / theme system | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/theme/tokens.css |

### Choice Overload

Source: <https://lawsofux.com/choice-overload/> — People get overwhelmed when presented with a large number of options, often called paradox of choice.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Progressive disclosure (accordion / collapsible / disclosure) | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: dep: @radix-ui/react-accordion |

### Chunking

Source: <https://lawsofux.com/chunking/> — Individual pieces of an information set are broken down and grouped into meaningful wholes.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Pagination or virtualized lists for long data sets | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: dep: @tanstack/react-table |

### Doherty Threshold

Source: <https://lawsofux.com/doherty-threshold/> — Productivity soars when a computer and its users interact at a pace (<400ms) that ensures neither waits on the other.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Motion / easing transitions with reduced-motion awareness | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: dep: framer-motion |
| Skeleton loading placeholders | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: dep: react-loading-skeleton |

### Hick's Law

Source: <https://lawsofux.com/hicks-law/> — The time it takes to make a decision increases with the number and complexity of choices.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Command palette / quick switcher | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: dep: cmdk |

### Law of Prägnanz

Source: <https://lawsofux.com/law-of-pr%C3%A4gnanz/> — People perceive ambiguous or complex images in the simplest form possible, requiring the least cognitive effort.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Consistent icon-system dependency | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: dep: lucide-react |

### Law of Similarity

Source: <https://lawsofux.com/law-of-similarity/> — Elements that look similar are perceived as a complete picture, shape, or group even when separated.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Shared component variants (cva / styled / variants) | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/ui/button.tsx -> cva( |

### Miller's Law

Source: <https://lawsofux.com/millers-law/> — The average person can keep only about seven (plus or minus two) items in working memory.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Navigation grouped into labelled sections | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/navigation/Sidebar.tsx -> SidebarSection |

### Paradox of the Active User

Source: <https://lawsofux.com/paradox-of-the-active-user/> — Users never read manuals but start using the software immediately.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Skippable / dismissible onboarding and hints | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/onboarding/OnboardingChecklist.tsx -> SkipForNow |

### Peak-End Rule

Source: <https://lawsofux.com/peak-end-rule/> — People judge an experience largely by its peak and its end, not the sum of every moment.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Guided empty states with a next action | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/empty/EmptyState.tsx |
| Inline field-level validation and error messages | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/forms/FormField.tsx |
| Toast / snackbar confirmation for action outcomes | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: dep: sonner |

### Postel's Law

Source: <https://lawsofux.com/postels-law/> — Be liberal in what you accept and conservative in what you send.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Lenient input normalization (trim / case-insensitive / parsing) | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/forms/FormField.tsx -> .trim() |

### Von Restorff Effect

Source: <https://lawsofux.com/von-restorff-effect/> — When similar objects are present, the one that differs is most likely to be remembered.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Distinct primary CTA variant in the component system | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/buttons/PrimaryButton.tsx -> variant="primary" |
| Visually distinct active navigation item | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/navigation/Sidebar.tsx -> aria-current |

### Working Memory

Source: <https://lawsofux.com/working-memory/> — A cognitive system temporarily holding and manipulating information needed for tasks.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Persisted UI preferences (local/session storage) | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: src/components/navigation/Sidebar.tsx -> useLocalStorage |

### Zeigarnik Effect

Source: <https://lawsofux.com/zeigarnik-effect/> — People remember uncompleted or interrupted tasks better than completed tasks.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Onboarding checklist / product tour for unfinished setup | 1/1 (100%) | Adopt as Corbi default | corbi-fixture/sample-behavior-dashboard | corbi-fixture/sample-behavior-dashboard: dep: react-joyride |

## Laws with no detected behavior in this sample

- [Cognitive Bias](https://lawsofux.com/cognitive-bias/) — no code detector — manual audit only. Audit prompt: Audit defaults, anchoring, confirmation copy, and loss framing against real user decisions.
- [Cognitive Load](https://lawsofux.com/cognitive-load/) — no code detector — manual audit only. Audit prompt: Count decisions and fields per screen; move optional detail behind disclosure.
- [Fitts's Law](https://lawsofux.com/fittss-law/) — 2 code detector(s), no match in sample. Audit prompt: Keep primary targets large, close, and pinned where the action lives.
- [Flow](https://lawsofux.com/flow/) — no code detector — manual audit only. Audit prompt: Remove interruptions: no blocking modals for non-critical work; preserve context.
- [Goal-Gradient Effect](https://lawsofux.com/goal-gradient-effect/) — 1 code detector(s), no match in sample. Audit prompt: Show visible step/progress toward the goal in multi-step flows.
- [Jakob's Law](https://lawsofux.com/jakobs-law/) — 2 code detector(s), no match in sample. Audit prompt: Use learned interaction conventions: keyboard shortcuts, URL-backed view state, standard controls.
- [Law of Common Region](https://lawsofux.com/law-of-common-region/) — 1 code detector(s), no match in sample. Audit prompt: Bound related content in a card, panel, or widget container.
- [Law of Proximity](https://lawsofux.com/law-of-proximity/) — no code detector — manual audit only. Audit prompt: Spacing must express grouping; keep related controls close and unrelated ones apart.
- [Law of Uniform Connectedness](https://lawsofux.com/law-of-uniform-connectedness/) — no code detector — manual audit only. Audit prompt: Use lines, shared containers, or explicit connectors; never rely on color alone.
- [Mental Model](https://lawsofux.com/mental-model/) — 1 code detector(s), no match in sample. Audit prompt: Match expectation: confirm destructive actions, keep state transitions predictable.
- [Occam's Razor](https://lawsofux.com/occams-razor/) — no code detector — manual audit only. Audit prompt: Remove controls, fields, and steps that do not earn their place.
- [Pareto Principle](https://lawsofux.com/pareto-principle/) — 1 code detector(s), no match in sample. Audit prompt: Surface the most-used actions, filters, and views as quick actions.
- [Parkinson's Law](https://lawsofux.com/parkinsons-law/) — 1 code detector(s), no match in sample. Audit prompt: Absorb effort: autosave, debounce, smart defaults, no unnecessary waits.
- [Selective Attention](https://lawsofux.com/selective-attention/) — 1 code detector(s), no match in sample. Audit prompt: Guide focus: one primary action, visible focus states, no competing noise.
- [Serial Position Effect](https://lawsofux.com/serial-position-effect/) — 1 code detector(s), no match in sample. Audit prompt: Put important destinations first and last in navigation.
- [Tesler's Law](https://lawsofux.com/teslers-law/) — 1 code detector(s), no match in sample. Audit prompt: Move unavoidable complexity into smart widgets and defaults, not the user's head.

## Per-repo evidence

### corbi-fixture/sample-behavior-dashboard _(synthetic sample)_

Tree: 16 files; behavior source files scanned: 13/13; candidate UI source paths: 10; UI stack: React, TypeScript.

- **Hick's Law · Command palette / quick switcher** — `dep: cmdk` (dependency)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `dep: @radix-ui/react-accordion` (dependency)
- **Doherty Threshold · Skeleton loading placeholders** — `dep: react-loading-skeleton` (dependency)
- **Doherty Threshold · Motion / easing transitions with reduced-motion awareness** — `dep: framer-motion` (dependency)
- **Miller's Law · Navigation grouped into labelled sections** — `src/components/navigation/Sidebar.tsx -> SidebarSection` (source)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: @tanstack/react-table` (dependency)
- **Peak-End Rule · Toast / snackbar confirmation for action outcomes** — `dep: sonner` (dependency)
- **Peak-End Rule · Guided empty states with a next action** — `src/components/empty/EmptyState.tsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `src/components/forms/FormField.tsx` (path)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `dep: react-joyride` (dependency)
- **Von Restorff Effect · Distinct primary CTA variant in the component system** — `src/components/buttons/PrimaryButton.tsx -> variant="primary"` (source)
- **Von Restorff Effect · Visually distinct active navigation item** — `src/components/navigation/Sidebar.tsx -> aria-current` (source)
- **Postel's Law · Lenient input normalization (trim / case-insensitive / parsing)** — `src/components/forms/FormField.tsx -> .trim()` (source)
- **Working Memory · Persisted UI preferences (local/session storage)** — `src/components/navigation/Sidebar.tsx -> useLocalStorage` (source)
- **Paradox of the Active User · Skippable / dismissible onboarding and hints** — `src/components/onboarding/OnboardingChecklist.tsx -> SkipForNow` (source)
- **Aesthetic-Usability Effect · Design token / theme system** — `src/theme/tokens.css` (path)
- **Law of Prägnanz · Consistent icon-system dependency** — `dep: lucide-react` (dependency)
- **Law of Similarity · Shared component variants (cva / styled / variants)** — `src/components/ui/button.tsx -> cva(` (source)

## Corbi behavior defaults (majority patterns only)

_Offline synthetic sample — no Corbi defaults are claimed from fixture data._

## How to apply this report

1. Load the `ui-behavior` skill and fill its compare/contrast template for the surface being designed.
2. Adopt every >=50% behavior above by default; for 25-49% behaviors prefer them and state the local trade-off; record any <25% choice in `.agents/skills/jakobs-law/templates/decision-record.md`.
3. Open the live demo/homepage of the top 2-3 most similar repos (`tools/browser/`) to confirm how the behavior actually feels; code proxies say *what* exists, demos show *how* it lands.
4. Cite the law URL + this report file whenever a UI/UX rule is applied; never cite the offline synthetic sample as evidence.

## Limitations

- Static code proxies only: selected source files plus dependency names. No screenshots, runtime timing (Doherty <400ms is not measured), or usability testing.
- Content matching reads a bounded set of prioritized files per repo (`--files`, default 28); patterns may exist in files not selected.
- Regex heuristics can miss framework-specific idioms or match a token without the intended behavior; verify the cited file before relying on a single observation.
- Star counts reflect age and exposure as well as craft; with a small sample, frequencies are directional. Discovery mode and a GitHub token widen the sample.
