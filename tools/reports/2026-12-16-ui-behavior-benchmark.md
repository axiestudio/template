# Corbi UI behavior benchmark — top open-source dashboards through Laws of UX

> Generated 2026-12-16T15:12:44.256Z by `tools/bin/run-ui-behavior-pipeline.mjs`.
> Grounded in [Laws of UX](https://lawsofux.com/) and the repository's Jakob's Law benchmark.
> Behaviors below are **observed** in real source files/dependencies of top-starred open-source dashboards, not assumed. >=50% = Corbi default; 25-49% = common / strongly prefer; <25% = deviation needing a decision record.

## Method

- Source: curated; limit: 10; candidates: grafana/grafana, metabase/metabase, apache/superset, getredash/redash, elastic/kibana, marmelab/react-admin, refinedev/refine, appsmithorg/appsmith, budibase/budibase, ToolJet/ToolJet.
- Per repo: repo metadata, recursive tree, root + nested manifests, README, and up to 28 behavior-prioritized UI source files fetched raw and cached under tools/.cache/github.
- Detectors read dependency manifests, UI path names, and fetched source content. Every behavior finding cites a dependency, path, or source match.

## Shortlist

| Repo | ★ | Lang | License | Pushed | Behavior source files | Why sampled |
| --- | --- | --- | --- | --- | --- | --- |
| [grafana/grafana](https://github.com/grafana/grafana) | 78567 | Go | AGPL-3.0 | 2026-12-16 | 28/28 fetched (6559 candidate paths) | curated:observability dashboards |
| [metabase/metabase](https://github.com/metabase/metabase) | 50967 | Clojure | NOASSERTION | 2026-12-16 | 28/28 fetched (10190 candidate paths) | curated:BI / analytics dashboards |
| [apache/superset](https://github.com/apache/superset) | 75966 | Python | Apache-2.0 | 2026-12-16 | 28/28 fetched (2644 candidate paths) | curated:BI dashboards |
| [getredash/redash](https://github.com/getredash/redash) | 28924 | TypeScript | BSD-2-Clause | 2026-12-06 | 28/28 fetched (698 candidate paths) | curated:BI dashboards |
| [elastic/kibana](https://github.com/elastic/kibana) | 21428 | TypeScript | NOASSERTION | 2026-12-16 | 28/28 fetched (21327 candidate paths) | curated:observability / analytics dashboards (very large monorepo) |
| [marmelab/react-admin](https://github.com/marmelab/react-admin) | 27030 | TypeScript | MIT | 2026-12-16 | 28/28 fetched (820 candidate paths) | curated:admin framework |
| [refinedev/refine](https://github.com/refinedev/refine) | 36142 | TypeScript | MIT | 2026-09-10 | 28/28 fetched (1917 candidate paths) | curated:admin framework |
| [appsmithorg/appsmith](https://github.com/appsmithorg/appsmith) | 41379 | TypeScript | Apache-2.0 | 2026-12-16 | 28/28 fetched (5197 candidate paths) | curated:low-code dashboards / internal apps |
| [Budibase/budibase](https://github.com/Budibase/budibase) | 28475 | TypeScript | NOASSERTION | 2026-12-16 | 28/28 fetched (3143 candidate paths) | curated:low-code dashboards / internal apps |
| [ToolJet/ToolJet](https://github.com/ToolJet/ToolJet) | 41390 | HTML | AGPL-3.0 | 2026-12-16 | 28/28 fetched (5918 candidate paths) | curated:low-code dashboards / internal apps |

## Laws of UX synthesis — observed behavior patterns

Sample size N=10.

### Aesthetic-Usability Effect

Source: <https://lawsofux.com/aesthetic-usability-effect/> — Users often perceive aesthetically pleasing design as design that's more usable.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Design token / theme system | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: packages/grafana-data/src/themes/breakpoints.ts |

### Choice Overload

Source: <https://lawsofux.com/choice-overload/> — People get overwhelmed when presented with a large number of options, often called paradox of choice.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Visible filter / search controls to narrow options | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: packages/grafana-ui/src/components/Table/TableNG/Filter/DateRangeFilter.tsx |
| Progressive disclosure (accordion / collapsible / disclosure) | 8/10 (80%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, elastic/kibana | grafana/grafana: packages/grafana-ui/src/components/Segment/useExpandableLabel.tsx |
| Presets / templates to avoid blank-page choice | 1/10 (10%) | Deviation — needs a decision record | refinedev/refine | refinedev/refine: documentation/src/refine-theme/templates-filter-button.tsx -> Templates |

### Chunking

Source: <https://lawsofux.com/chunking/> — Individual pieces of an information set are broken down and grouped into meaningful wholes.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Pagination or virtualized lists for long data sets | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: dep: @tanstack/react-virtual |
| Forms chunked into fieldsets / labelled sections | 6/10 (60%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, marmelab/react-admin | grafana/grafana: packages/grafana-ui/src/components/Forms/FieldSet.tsx |

### Doherty Threshold

Source: <https://lawsofux.com/doherty-threshold/> — Productivity soars when a computer and its users interact at a pace (<400ms) that ensures neither waits on the other.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Spinner / loading / busy indicators for async work | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: packages/grafana-data/src/utils/withLoadingIndicator.ts |
| Skeleton loading placeholders | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: dep: react-loading-skeleton |
| Motion / easing transitions with reduced-motion awareness | 5/10 (50%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, marmelab/react-admin, refinedev/refine | grafana/grafana: dep: react-transition-group |
| Optimistic or deferred UI updates | 2/10 (20%) | Deviation — needs a decision record | elastic/kibana, marmelab/react-admin | elastic/kibana: dep: @tanstack/react-query |

### Fitts's Law

Source: <https://lawsofux.com/fittss-law/> — The time to acquire a target is a function of the distance to and size of the target.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Pinned / footer action bar for primary actions | 6/10 (60%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, elastic/kibana | grafana/grafana: public/app/features/home/FooterActions.tsx |
| Comfortable hit areas for interactive controls | 1/10 (10%) | Deviation — needs a decision record | refinedev/refine | refinedev/refine: documentation/src/refine-theme/doc-search-button.tsx -> w-10 |

### Goal-Gradient Effect

Source: <https://lawsofux.com/goal-gradient-effect/> — The tendency to approach a goal increases with proximity to the goal.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Multi-step wizard with visible step progress | 7/10 (70%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, elastic/kibana, refinedev/refine | grafana/grafana: public/app/features/alerting/unified/components/import-to-gma/Wizard/NextButton.tsx |

### Hick's Law

Source: <https://lawsofux.com/hicks-law/> — The time it takes to make a decision increases with the number and complexity of choices.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Searchable typeahead / combobox selects | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: dep: downshift |
| Overflow menu for secondary actions | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: packages/grafana-flamegraph/src/FlameGraph/FlameGraphContextMenu.tsx |
| Command palette / quick switcher | 5/10 (50%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, refinedev/refine, Budibase/budibase | grafana/grafana: dep: kbar |

### Jakob's Law

Source: <https://lawsofux.com/jakobs-law/> — Users spend most of their time on other sites and prefer yours to work the same way as the sites they already know.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Keyboard shortcuts for core actions | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: dep: is-hotkey |
| URL-synced view state (filters / paging survive back button) | 1/10 (10%) | Deviation — needs a decision record | apache/superset | apache/superset: superset-frontend/src/explore/components/controls/FilterControl/AdhocFilterEditPopoverSimpleTabContent/useAdvancedDataTypes.ts -> queryParams |

### Law of Common Region

Source: <https://lawsofux.com/law-of-common-region/> — Elements sharing an area with a clearly defined boundary are perceived as a group.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Bounded card / panel containers group related content | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: packages/grafana-ui/src/components/Card/Card.tsx |

### Law of Prägnanz

Source: <https://lawsofux.com/law-of-pr%C3%A4gnanz/> — People perceive ambiguous or complex images in the simplest form possible, requiring the least cognitive effort.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Consistent icon-system dependency | 4/10 (40%) | Common — strongly prefer | getredash/redash, refinedev/refine, appsmithorg/appsmith, ToolJet/ToolJet | getredash/redash: dep: @ant-design/icons |

### Law of Similarity

Source: <https://lawsofux.com/law-of-similarity/> — Elements that look similar are perceived as a complete picture, shape, or group even when separated.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Shared component variants (cva / styled / variants) | 1/10 (10%) | Deviation — needs a decision record | refinedev/refine | refinedev/refine: packages/refine-ui/registry/new-york/ui/navigation-menu.tsx -> cva( |

### Mental Model

Source: <https://lawsofux.com/mental-model/> — A compressed model based on what users believe they know about a system and how it works.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Confirmation dialog for destructive actions | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, elastic/kibana | grafana/grafana: packages/grafana-sql/src/components/ConfirmModal.tsx |

### Miller's Law

Source: <https://lawsofux.com/millers-law/> — The average person can keep only about seven (plus or minus two) items in working memory.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Tabs / segmented views to chunk related content | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, elastic/kibana | grafana/grafana: packages/grafana-ui/src/components/Tabs/Counter.tsx |

### Pareto Principle

Source: <https://lawsofux.com/pareto-principle/> — Roughly 80% of effects come from 20% of causes.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Quick actions for the most-used operations | 1/10 (10%) | Deviation — needs a decision record | appsmithorg/appsmith | appsmithorg/appsmith: app/client/src/git/components/QuickActions/BranchButton.tsx |

### Parkinson's Law

Source: <https://lawsofux.com/parkinsons-law/> — Any task will inflate until all available time is spent.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Debounced inputs or autosave to absorb effort | 7/10 (70%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: dep: debounce-promise |

### Peak-End Rule

Source: <https://lawsofux.com/peak-end-rule/> — People judge an experience largely by its peak and its end, not the sum of every moment.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Inline field-level validation and error messages | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: packages/grafana-ui/src/components/FormField/FormField.tsx |
| Guided empty states with a next action | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: packages/grafana-ui/src/components/EmptyState/EmptyState.tsx |
| Toast / snackbar confirmation for action outcomes | 7/10 (70%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, elastic/kibana | grafana/grafana: packages/grafana-ui/src/components/InlineToast/InlineToast.tsx |
| Undo affordance for reversible actions | 2/10 (20%) | Deviation — needs a decision record | metabase/metabase, apache/superset | metabase/metabase: dep: redux-undo |

### Postel's Law

Source: <https://lawsofux.com/postels-law/> — Be liberal in what you accept and conservative in what you send.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Lenient input normalization (trim / case-insensitive / parsing) | 2/10 (20%) | Deviation — needs a decision record | apache/superset, appsmithorg/appsmith | apache/superset: superset-frontend/src/features/databases/DatabaseModal/DatabaseConnectionForm/EmbeddedCredentialsField.tsx -> .trim() |

### Selective Attention

Source: <https://lawsofux.com/selective-attention/> — People focus attention on a subset of stimuli, usually those related to their goals.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Explicit focus management and visible focus states | 8/10 (80%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: dep: @react-aria/focus |

### Tesler's Law

Source: <https://lawsofux.com/teslers-law/> — Every system has irreducible complexity; the question is who absorbs it.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Smart input widgets (date pickers, sliders, switches, comboboxes) | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: dep: react-calendar |

### Von Restorff Effect

Source: <https://lawsofux.com/von-restorff-effect/> — When similar objects are present, the one that differs is most likely to be remembered.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Semantic status badges / pills | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, elastic/kibana | grafana/grafana: packages/grafana-alerting/src/grafana/matchers/components/MatcherBadge.tsx |
| Distinct primary CTA variant in the component system | 1/10 (10%) | Deviation — needs a decision record | ToolJet/ToolJet | ToolJet/ToolJet: frontend/src/modules/common/components/BasePromoteReleaseButton/components/PromoteVersionButton/components/PromoteConfirmationModal/PromoteConfirmationModal.jsx -> variant="primary" |

### Working Memory

Source: <https://lawsofux.com/working-memory/> — A cognitive system temporarily holding and manipulating information needed for tasks.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Tooltips / help text for unfamiliar controls | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash | grafana/grafana: packages/grafana-flamegraph/src/FlameGraph/FlameGraphTooltip.tsx |
| Persisted UI preferences (local/session storage) | 1/10 (10%) | Deviation — needs a decision record | ToolJet/ToolJet | ToolJet/ToolJet: frontend/src/modules/common/components/UsersTable/components/UsersActionMenu.jsx -> localStorage |

### Zeigarnik Effect

Source: <https://lawsofux.com/zeigarnik-effect/> — People remember uncompleted or interrupted tasks better than completed tasks.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Onboarding checklist / product tour for unfinished setup | 8/10 (80%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, getredash/redash, elastic/kibana | grafana/grafana: public/app/features/alerting/unified/home/GettingStarted.tsx |
| Progress bars / rings toward completion | 6/10 (60%) | Adopt as Corbi default | metabase/metabase, apache/superset, getredash/redash, elastic/kibana | metabase/metabase: frontend/src/metabase/ui/components/feedback/Progress/Progress.config.tsx |

## Laws with no detected behavior in this sample

- [Cognitive Bias](https://lawsofux.com/cognitive-bias/) — no code detector — manual audit only. Audit prompt: Audit defaults, anchoring, confirmation copy, and loss framing against real user decisions.
- [Cognitive Load](https://lawsofux.com/cognitive-load/) — no code detector — manual audit only. Audit prompt: Count decisions and fields per screen; move optional detail behind disclosure.
- [Flow](https://lawsofux.com/flow/) — no code detector — manual audit only. Audit prompt: Remove interruptions: no blocking modals for non-critical work; preserve context.
- [Law of Proximity](https://lawsofux.com/law-of-proximity/) — no code detector — manual audit only. Audit prompt: Spacing must express grouping; keep related controls close and unrelated ones apart.
- [Law of Uniform Connectedness](https://lawsofux.com/law-of-uniform-connectedness/) — no code detector — manual audit only. Audit prompt: Use lines, shared containers, or explicit connectors; never rely on color alone.
- [Occam's Razor](https://lawsofux.com/occams-razor/) — no code detector — manual audit only. Audit prompt: Remove controls, fields, and steps that do not earn their place.
- [Paradox of the Active User](https://lawsofux.com/paradox-of-the-active-user/) — 1 code detector(s), no match in sample. Audit prompt: Support immediate use: skippable onboarding, sensible starting points, no manual walls.
- [Serial Position Effect](https://lawsofux.com/serial-position-effect/) — 1 code detector(s), no match in sample. Audit prompt: Put important destinations first and last in navigation.

## Per-repo evidence

### grafana/grafana

Tree: 26038 files; behavior source files scanned: 28/28; candidate UI source paths: 6559; UI stack: React, TypeScript.

- **Hick's Law · Command palette / quick switcher** — `dep: kbar` (dependency)
- **Hick's Law · Searchable typeahead / combobox selects** — `dep: downshift` (dependency)
- **Hick's Law · Overflow menu for secondary actions** — `packages/grafana-flamegraph/src/FlameGraph/FlameGraphContextMenu.tsx` (path)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `packages/grafana-ui/src/components/Segment/useExpandableLabel.tsx` (path)
- **Choice Overload · Visible filter / search controls to narrow options** — `packages/grafana-ui/src/components/Table/TableNG/Filter/DateRangeFilter.tsx` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `dep: is-hotkey` (dependency)
- **Doherty Threshold · Skeleton loading placeholders** — `dep: react-loading-skeleton` (dependency)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `packages/grafana-data/src/utils/withLoadingIndicator.ts` (path)
- **Doherty Threshold · Motion / easing transitions with reduced-motion awareness** — `dep: react-transition-group` (dependency)
- **Miller's Law · Tabs / segmented views to chunk related content** — `packages/grafana-ui/src/components/Tabs/Counter.tsx` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: @tanstack/react-virtual` (dependency)
- **Chunking · Forms chunked into fieldsets / labelled sections** — `packages/grafana-ui/src/components/Forms/FieldSet.tsx` (path)
- **Fitts's Law · Pinned / footer action bar for primary actions** — `public/app/features/home/FooterActions.tsx` (path)
- **Peak-End Rule · Toast / snackbar confirmation for action outcomes** — `packages/grafana-ui/src/components/InlineToast/InlineToast.tsx` (path)
- **Peak-End Rule · Guided empty states with a next action** — `packages/grafana-ui/src/components/EmptyState/EmptyState.tsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `packages/grafana-ui/src/components/FormField/FormField.tsx` (path)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `public/app/features/alerting/unified/home/GettingStarted.tsx` (path)
- **Goal-Gradient Effect · Multi-step wizard with visible step progress** — `public/app/features/alerting/unified/components/import-to-gma/Wizard/NextButton.tsx` (path)
- **Von Restorff Effect · Semantic status badges / pills** — `packages/grafana-alerting/src/grafana/matchers/components/MatcherBadge.tsx` (path)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `dep: react-calendar` (dependency)
- **Mental Model · Confirmation dialog for destructive actions** — `packages/grafana-sql/src/components/ConfirmModal.tsx` (path)
- **Parkinson's Law · Debounced inputs or autosave to absorb effort** — `dep: debounce-promise` (dependency)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `packages/grafana-flamegraph/src/FlameGraph/FlameGraphTooltip.tsx` (path)
- **Selective Attention · Explicit focus management and visible focus states** — `dep: @react-aria/focus` (dependency)
- **Aesthetic-Usability Effect · Design token / theme system** — `packages/grafana-data/src/themes/breakpoints.ts` (path)
- **Law of Common Region · Bounded card / panel containers group related content** — `packages/grafana-ui/src/components/Card/Card.tsx` (path)

### metabase/metabase

Tree: 24635 files; behavior source files scanned: 28/28; candidate UI source paths: 10190; UI stack: React, TypeScript.

- **Hick's Law · Command palette / quick switcher** — `dep: kbar` (dependency)
- **Hick's Law · Searchable typeahead / combobox selects** — `enterprise/frontend/src/metabase-enterprise/data-apps/data-studio/pages/DataAppPermissionsPage/AddDataAppGroupsModal/AddDataAppsGroupsCombobox.tsx` (path)
- **Hick's Law · Overflow menu for secondary actions** — `enterprise/frontend/src/metabase-enterprise/data-apps/data-studio/components/DataAppMoreMenu/DataAppMoreMenu.tsx` (path)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `frontend/src/metabase/common/components/AccordionList/AccordionList.module.css` (path)
- **Choice Overload · Visible filter / search controls to narrow options** — `enterprise/frontend/src/metabase-enterprise/caching/components/StrategyEditorForQuestionsAndDashboards/CachingPoliciesFilters.tsx` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `dep: tinykeys` (dependency)
- **Doherty Threshold · Skeleton loading placeholders** — `frontend/src/metabase/common/collections/components/CompactPinnedItemCard/CompactPinnedItemCardSkeleton.tsx` (path)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `enterprise/frontend/src/embedding/data-picker/DataSelectorLoading/DataSelectorLoading.tsx` (path)
- **Doherty Threshold · Motion / easing transitions with reduced-motion awareness** — `dep: react-transition-group` (dependency)
- **Miller's Law · Tabs / segmented views to chunk related content** — `frontend/src/metabase/common/components/Tab/TabContext.tsx` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: @tanstack/react-table` (dependency)
- **Chunking · Forms chunked into fieldsets / labelled sections** — `enterprise/frontend/src/metabase-enterprise/ai-controls/pages/MetabotUsageLimitsPage/GeneralLimitsSettingsSection.module.css` (path)
- **Fitts's Law · Pinned / footer action bar for primary actions** — `frontend/src/metabase/common/components/FormFooter/FormFooter.tsx` (path)
- **Peak-End Rule · Toast / snackbar confirmation for action outcomes** — `enterprise/frontend/src/metabase-enterprise/custom_viz/utils/unavailable-toast.ts` (path)
- **Peak-End Rule · Guided empty states with a next action** — `enterprise/frontend/src/embedding-sdk-ee/metabot/MetabotQuestionEmptyState.tsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `frontend/src/metabase/actions/components/ActionFormFieldWidget/ActionFormFieldWidget.tsx` (path)
- **Peak-End Rule · Undo affordance for reversible actions** — `dep: redux-undo` (dependency)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `enterprise/frontend/src/metabase-enterprise/tenants/components/CreateTenantsOnboardingStep/CreateTenantsOnboardingStep.module.css` (path)
- **Zeigarnik Effect · Progress bars / rings toward completion** — `frontend/src/metabase/ui/components/feedback/Progress/Progress.config.tsx` (path)
- **Goal-Gradient Effect · Multi-step wizard with visible step progress** — `frontend/src/embedding-sdk-bundle/components/private/util/MultiStepPopover/MultiStepPopover.tsx` (path)
- **Von Restorff Effect · Semantic status badges / pills** — `enterprise/frontend/src/metabase-enterprise/permission_preview/components/AttributeChip.module.css` (path)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `dep: @mantine/dates` (dependency)
- **Mental Model · Confirmation dialog for destructive actions** — `enterprise/frontend/src/metabase-enterprise/monitor/content-diagnostics/components/ContentDiagnosticsBulkActionsBar/use-bulk-trash-confirmation.ts` (path)
- **Parkinson's Law · Debounced inputs or autosave to absorb effort** — `dep: lodash.debounce` (dependency)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `enterprise/frontend/src/metabase-enterprise/ai-controls/pages/MetabotUsageLimitsPage/GroupLimitsSettingsSection/GroupLimitsTab/AllUsersHigherAccessTooltipIcon.module.css` (path)
- **Selective Attention · Explicit focus management and visible focus states** — `enterprise/frontend/src/metabase-enterprise/security_center/advisories/NotificationChannelConfigModal/EmailChannelCard/EmailChannelCard.tsx -> autoFocus` (source)
- **Aesthetic-Usability Effect · Design token / theme system** — `frontend/src/embedding-sdk-bundle/lib/theme/color-tuple.ts` (path)
- **Law of Common Region · Bounded card / panel containers group related content** — `frontend/src/metabase/admin/settings/components/widgets/CurrencyFormattingSection.tsx` (path)

### apache/superset

Tree: 12517 files; behavior source files scanned: 28/28; candidate UI source paths: 2644; UI stack: React, TypeScript, Flask.

- **Hick's Law · Searchable typeahead / combobox selects** — `superset-frontend/packages/superset-ui-core/src/components/AutoComplete/index.tsx` (path)
- **Hick's Law · Overflow menu for secondary actions** — `superset-frontend/packages/superset-ui-chart-controls/src/components/Dropdown.tsx` (path)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `superset-frontend/src/components/Modal/CollapsibleModalSection.tsx` (path)
- **Choice Overload · Visible filter / search controls to narrow options** — `superset-frontend/plugins/plugin-chart-ag-grid-table/src/AgGridTable/components/Filter.tsx` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `dep: mousetrap` (dependency)
- **Jakob's Law · URL-synced view state (filters / paging survive back button)** — `superset-frontend/src/explore/components/controls/FilterControl/AdhocFilterEditPopoverSimpleTabContent/useAdvancedDataTypes.ts -> queryParams` (source)
- **Doherty Threshold · Skeleton loading placeholders** — `superset-frontend/packages/superset-ui-core/src/components/Skeleton/index.tsx` (path)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `superset-frontend/packages/superset-ui-core/src/components/Loading/index.tsx` (path)
- **Miller's Law · Tabs / segmented views to chunk related content** — `superset-frontend/packages/superset-ui-core/src/components/Tabs/Tabs.tsx` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: react-window` (dependency)
- **Chunking · Forms chunked into fieldsets / labelled sections** — `superset-frontend/src/components/Datasource/components/Fieldset/index.tsx` (path)
- **Fitts's Law · Pinned / footer action bar for primary actions** — `superset-frontend/src/dashboard/components/nativeFilters/ConfigModal/ModalFooter.tsx` (path)
- **Peak-End Rule · Toast / snackbar confirmation for action outcomes** — `superset-frontend/src/components/MessageToasts/Toast.tsx` (path)
- **Peak-End Rule · Guided empty states with a next action** — `superset-frontend/packages/superset-ui-core/src/chart/components/NoResultsComponent.tsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `superset-frontend/src/components/Modal/ModalFormField.tsx` (path)
- **Peak-End Rule · Undo affordance for reversible actions** — `dep: redux-undo` (dependency)
- **Zeigarnik Effect · Progress bars / rings toward completion** — `superset-frontend/packages/superset-ui-core/src/components/Progress/index.tsx` (path)
- **Von Restorff Effect · Semantic status badges / pills** — `superset-frontend/packages/superset-ui-core/src/components/Badge/index.tsx` (path)
- **Postel's Law · Lenient input normalization (trim / case-insensitive / parsing)** — `superset-frontend/src/features/databases/DatabaseModal/DatabaseConnectionForm/EmbeddedCredentialsField.tsx -> .trim()` (source)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `superset-frontend/packages/superset-ui-core/src/components/ColorPicker/index.tsx` (path)
- **Mental Model · Confirmation dialog for destructive actions** — `superset-frontend/packages/superset-ui-core/src/components/ConfirmModal/index.tsx` (path)
- **Parkinson's Law · Debounced inputs or autosave to absorb effort** — `superset-frontend/src/explore/components/controls/FilterControl/AdhocFilterEditPopoverSimpleTabContent/useAdvancedDataTypes.ts -> debounce` (source)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `superset-frontend/packages/superset-core/src/components/Tooltip/index.tsx` (path)
- **Selective Attention · Explicit focus management and visible focus states** — `superset-frontend/src/explore/components/controls/FilterControl/AdhocFilterEditPopoverSimpleTabContent/index.tsx -> autoFocus` (source)
- **Aesthetic-Usability Effect · Design token / theme system** — `superset-frontend/packages/superset-core/src/theme/GlobalStyles.tsx` (path)
- **Law of Common Region · Bounded card / panel containers group related content** — `superset-frontend/packages/superset-ui-core/src/components/Card/index.tsx` (path)

### getredash/redash

Tree: 1976 files; behavior source files scanned: 28/28; candidate UI source paths: 698; UI stack: React, TypeScript, Django.

- **Hick's Law · Searchable typeahead / combobox selects** — `client/app/components/queries/QueryEditor/AutocompleteToggle.jsx` (path)
- **Hick's Law · Overflow menu for secondary actions** — `client/app/assets/less/inc/dropdown.less` (path)
- **Choice Overload · Visible filter / search controls to narrow options** — `client/app/components/Filters.jsx` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `dep: mousetrap` (dependency)
- **Doherty Threshold · Skeleton loading placeholders** — `client/app/components/items-list/components/ItemsTable.jsx -> Skeleton` (source)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `client/app/assets/less/redash/loading-indicator.less` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: react-virtualized` (dependency)
- **Peak-End Rule · Guided empty states with a next action** — `client/app/components/empty-state/EmptyState.jsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `client/app/components/dynamic-form/DynamicFormField.jsx` (path)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `website/src/react/components/SectionGetStarted.jsx` (path)
- **Zeigarnik Effect · Progress bars / rings toward completion** — `client/app/assets/less/inc/progress-bar.less` (path)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `client/app/components/dynamic-parameters/DynamicDatePicker.jsx` (path)
- **Parkinson's Law · Debounced inputs or autosave to absorb effort** — `dep: use-debounce` (dependency)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `client/app/assets/less/inc/tooltips.less` (path)
- **Selective Attention · Explicit focus management and visible focus states** — `client/app/components/SelectItemsDialog.jsx -> autoFocus` (source)
- **Aesthetic-Usability Effect · Design token / theme system** — `client/app/assets/less/inc/variables.less` (path)
- **Law of Prägnanz · Consistent icon-system dependency** — `dep: @ant-design/icons` (dependency)
- **Law of Common Region · Bounded card / panel containers group related content** — `client/app/components/dashboards/dashboard-widget/Widget.jsx` (path)

### elastic/kibana

Tree: 43361 files; behavior source files scanned: 28/28; candidate UI source paths: 21327; UI stack: React, TypeScript.

- **Hick's Law · Searchable typeahead / combobox selects** — `src/platform/packages/shared/esql/kbn-esql-language/src/commands/definitions/utils/autocomplete/expressions/comma_decision_engine.ts` (path)
- **Hick's Law · Overflow menu for secondary actions** — `src/platform/packages/private/kbn-esql-editor/src/editor_menu/overflow_menu.tsx` (path)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `src/core/packages/chrome/browser-components/src/classic/collapsible_nav.tsx` (path)
- **Choice Overload · Visible filter / search controls to narrow options** — `src/core/packages/root/browser-internal/src/filters/ebt_span_filter.mock.ts` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `src/platform/packages/private/kbn-esql-editor/src/editor_footer/keyboard_shortcuts.tsx` (path)
- **Doherty Threshold · Skeleton loading placeholders** — `src/platform/kbn-ui/app-header/src/app_header_skeleton.tsx` (path)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `src/core/packages/chrome/app-header/src/app_header/app_header_loading.tsx` (path)
- **Doherty Threshold · Optimistic or deferred UI updates** — `dep: @tanstack/react-query` (dependency)
- **Miller's Law · Tabs / segmented views to chunk related content** — `src/platform/packages/shared/as-code/discover-schema/src/schemas/tab.ts` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: @tanstack/react-table` (dependency)
- **Fitts's Law · Pinned / footer action bar for primary actions** — `src/platform/packages/shared/shared-ux/file/file_picker/impl/src/components/modal_footer.tsx` (path)
- **Peak-End Rule · Toast / snackbar confirmation for action outcomes** — `packages/kbn-eslint-plugin-kbn-ui/rules/prefer_toast_action_props.cases.ts` (path)
- **Peak-End Rule · Guided empty states with a next action** — `src/platform/packages/shared/content-management/content_list/kbn-content-list/src/empty_state/content_list_empty_state.tsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `src/platform/packages/shared/kbn-config-schema/src/errors/validation_error.ts` (path)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `src/platform/packages/shared/deeplinks/observability/locators/observability_onboarding.ts` (path)
- **Zeigarnik Effect · Progress bars / rings toward completion** — `src/core/packages/saved-objects/migration-server-internal/src/model/progress.ts` (path)
- **Goal-Gradient Effect · Multi-step wizard with visible step progress** — `src/platform/packages/shared/kbn-search-connectors/components/decorative_horizontal_stepper/decorative_horizontal_stepper.tsx` (path)
- **Von Restorff Effect · Semantic status badges / pills** — `src/core/packages/apps/browser-internal/src/status/components/status_badge.tsx` (path)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `dep: react-day-picker` (dependency)
- **Mental Model · Confirmation dialog for destructive actions** — `src/core/packages/application/browser-internal/src/navigation_confirm.ts` (path)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `src/platform/packages/private/kbn-controls-renderer/src/components/control_label_tooltip.tsx` (path)
- **Aesthetic-Usability Effect · Design token / theme system** — `packages/kbn-rspack-optimizer/src/loaders/theme_loader.ts` (path)
- **Law of Common Region · Bounded card / panel containers group related content** — `src/platform/packages/shared/shared-ux/card/no_data/impl/index.ts` (path)

### marmelab/react-admin

Tree: 3231 files; behavior source files scanned: 28/28; candidate UI source paths: 820; UI stack: React, TypeScript.

- **Hick's Law · Searchable typeahead / combobox selects** — `packages/ra-core/src/test-ui/AutocompleteArrayInput.tsx` (path)
- **Choice Overload · Visible filter / search controls to narrow options** — `packages/ra-ui-materialui/src/list/filter/AddSavedQueryDialog.tsx` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `dep: react-hotkeys-hook` (dependency)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `packages/ra-core/src/dataProvider/useLoading.ts` (path)
- **Doherty Threshold · Optimistic or deferred UI updates** — `dep: @tanstack/react-query` (dependency)
- **Doherty Threshold · Motion / easing transitions with reduced-motion awareness** — `dep: react-transition-group` (dependency)
- **Miller's Law · Tabs / segmented views to chunk related content** — `packages/ra-ui-materialui/src/detail/Tab.tsx` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `packages/ra-core/codemods/__testfixtures__/replace-Datagrid-DataTable-Basic.input.tsx` (path)
- **Chunking · Forms chunked into fieldsets / labelled sections** — `packages/ra-core/src/form/groups/FormGroupContext.ts` (path)
- **Peak-End Rule · Guided empty states with a next action** — `packages/ra-ui-materialui/src/list/ListNoResults.tsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `packages/ra-core/src/form/validation/ValidationError.tsx` (path)
- **Von Restorff Effect · Semantic status badges / pills** — `packages/ra-ui-materialui/src/field/ChipField.tsx` (path)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `packages/ra-ui-materialui/src/button/ToggleThemeButton.tsx` (path)
- **Mental Model · Confirmation dialog for destructive actions** — `packages/ra-core/src/controller/button/useDeleteWithConfirmController.tsx` (path)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `packages/ra-ui-materialui/src/button/IconButtonWithTooltip.tsx` (path)
- **Selective Attention · Explicit focus management and visible focus states** — `packages/ra-ui-materialui/src/list/datatable/ColumnsSelector.tsx -> autoFocus` (source)
- **Aesthetic-Usability Effect · Design token / theme system** — `packages/ra-ui-materialui/src/theme/ThemeProvider.tsx` (path)

### refinedev/refine

Tree: 11521 files; behavior source files scanned: 28/28; candidate UI source paths: 1917; UI stack: Next.js, React, TypeScript.

- **Hick's Law · Command palette / quick switcher** — `dep: cmdk` (dependency)
- **Hick's Law · Searchable typeahead / combobox selects** — `dep: @radix-ui/react-select` (dependency)
- **Hick's Law · Overflow menu for secondary actions** — `documentation/src/refine-theme/doc-version-dropdown.tsx` (path)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `dep: @radix-ui/react-accordion` (dependency)
- **Choice Overload · Visible filter / search controls to narrow options** — `documentation/src/refine-theme/icons/filter.tsx` (path)
- **Choice Overload · Presets / templates to avoid blank-page choice** — `documentation/src/refine-theme/templates-filter-button.tsx -> Templates` (source)
- **Doherty Threshold · Skeleton loading placeholders** — `packages/refine-ui/registry/new-york/ui/skeleton.tsx` (path)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `documentation/src/refine-theme/spinner.tsx` (path)
- **Doherty Threshold · Motion / easing transitions with reduced-motion awareness** — `dep: framer-motion` (dependency)
- **Miller's Law · Tabs / segmented views to chunk related content** — `documentation/src/theme/Tabs/index.tsx` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: @tanstack/react-table` (dependency)
- **Fitts's Law · Comfortable hit areas for interactive controls** — `documentation/src/refine-theme/doc-search-button.tsx -> w-10` (source)
- **Peak-End Rule · Toast / snackbar confirmation for action outcomes** — `dep: sonner` (dependency)
- **Peak-End Rule · Inline field-level validation and error messages** — `packages/nestjsx-crud/src/utils/transformErrorMessages.ts` (path)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `documentation/src/components/checklist-item/index.tsx` (path)
- **Zeigarnik Effect · Progress bars / rings toward completion** — `packages/refine-ui/registry/new-york/ui/progress.tsx` (path)
- **Goal-Gradient Effect · Multi-step wizard with visible step progress** — `documentation/src/components/landing/icons/wizards-icon.tsx` (path)
- **Von Restorff Effect · Semantic status badges / pills** — `documentation/src/components/badge-tooltip/index.tsx` (path)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `dep: react-day-picker` (dependency)
- **Mental Model · Confirmation dialog for destructive actions** — `packages/refine-ui/registry/new-york/ui/alert-dialog.tsx -> AlertDialog` (source)
- **Parkinson's Law · Debounced inputs or autosave to absorb effort** — `packages/devtools/src/components/selectable-elements.tsx -> debounce` (source)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `dep: @radix-ui/react-tooltip` (dependency)
- **Selective Attention · Explicit focus management and visible focus states** — `packages/refine-ui/registry/new-york/ui/navigation-menu.tsx -> focus-visible` (source)
- **Aesthetic-Usability Effect · Design token / theme system** — `documentation/src/theme/Admonition/index.tsx` (path)
- **Law of Prägnanz · Consistent icon-system dependency** — `dep: lucide-react` (dependency)
- **Law of Common Region · Bounded card / panel containers group related content** — `documentation/src/components/integrations/card/index.tsx` (path)
- **Law of Similarity · Shared component variants (cva / styled / variants)** — `packages/refine-ui/registry/new-york/ui/navigation-menu.tsx -> cva(` (source)

### appsmithorg/appsmith

Tree: 14235 files; behavior source files scanned: 28/28; candidate UI source paths: 5197; UI stack: React, TypeScript.

- **Hick's Law · Searchable typeahead / combobox selects** — `app/client/packages/design-system/widgets/src/components/ComboBox/index.ts` (path)
- **Hick's Law · Overflow menu for secondary actions** — `app/client/packages/design-system/ads-old/src/Dropdown/index.tsx` (path)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `app/client/packages/design-system/ads/src/Collapsible/Collapsible.constants.ts` (path)
- **Choice Overload · Visible filter / search controls to narrow options** — `app/client/src/pages/Templates/TemplatesLayoutWithFilters.tsx` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `app/client/src/components/editorComponents/CodeEditor/utils/keyboardShortcutConstants.ts` (path)
- **Doherty Threshold · Skeleton loading placeholders** — `app/client/src/components/utils/Skeleton.tsx` (path)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `app/client/packages/design-system/ads/src/Spinner/Spinner.constants.ts` (path)
- **Doherty Threshold · Motion / easing transitions with reduced-motion awareness** — `dep: react-spring` (dependency)
- **Miller's Law · Tabs / segmented views to chunk related content** — `dep: react-tabs` (dependency)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: react-window` (dependency)
- **Chunking · Forms chunked into fieldsets / labelled sections** — `app/client/packages/design-system/ads-old/src/FormGroup/index.tsx` (path)
- **Fitts's Law · Pinned / footer action bar for primary actions** — `app/client/packages/design-system/widgets/src/components/Modal/src/ModalFooter.tsx` (path)
- **Peak-End Rule · Toast / snackbar confirmation for action outcomes** — `app/client/packages/design-system/ads/src/Toast/Toast.constants.ts` (path)
- **Peak-End Rule · Guided empty states with a next action** — `app/client/packages/design-system/ads/src/Templates/EntityExplorer/EmptyState/EmptyState.tsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `app/client/packages/design-system/ads-old/src/FieldError/index.tsx` (path)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `app/client/src/actions/onboardingActions.ts` (path)
- **Goal-Gradient Effect · Multi-step wizard with visible step progress** — `app/client/src/components/propertyControls/ZoneStepperControl.tsx` (path)
- **Von Restorff Effect · Semantic status badges / pills** — `app/client/packages/design-system/ads/src/Badge/Badge.styles.tsx` (path)
- **Postel's Law · Lenient input normalization (trim / case-insensitive / parsing)** — `app/client/src/components/formControls/DropDownControl/NoSearchCommandFound.tsx -> .toLowerCase()` (source)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `app/client/packages/design-system/ads-old/src/RectangularSwitcher/index.tsx` (path)
- **Mental Model · Confirmation dialog for destructive actions** — `app/client/src/components/formControls/SwitchWithConfirmationControl.tsx` (path)
- **Pareto Principle · Quick actions for the most-used operations** — `app/client/src/git/components/QuickActions/BranchButton.tsx` (path)
- **Parkinson's Law · Debounced inputs or autosave to absorb effort** — `app/client/src/widgets/TableWidgetV2/component/header/actions/filter/CascadeFields.tsx -> debounce` (source)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `app/client/packages/design-system/ads-old/src/Tooltip/index.tsx` (path)
- **Selective Attention · Explicit focus management and visible focus states** — `dep: focus-trap-react` (dependency)
- **Aesthetic-Usability Effect · Design token / theme system** — `app/client/packages/design-system/ads-old/jest.config.js` (path)
- **Law of Prägnanz · Consistent icon-system dependency** — `dep: @blueprintjs/icons` (dependency)
- **Law of Common Region · Bounded card / panel containers group related content** — `app/client/generators/widget/index.js` (path)

### Budibase/budibase

Tree: 4815 files; behavior source files scanned: 28/28; candidate UI source paths: 3143; UI stack: Nuxt, Svelte, TypeScript.

- **Hick's Law · Command palette / quick switcher** — `packages/builder/src/components/commandPalette/CommandPalette.svelte` (path)
- **Hick's Law · Searchable typeahead / combobox selects** — `packages/bbui/src/Form/Combobox.svelte` (path)
- **Hick's Law · Overflow menu for secondary actions** — `packages/bbui/src/Actions/positionDropdown.ts` (path)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `packages/bbui/src/Accordion/Accordion.svelte` (path)
- **Choice Overload · Visible filter / search controls to narrow options** — `packages/builder/src/components/design/settings/controls/FilterConfiguration/EditFilterPopover.svelte` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `packages/frontend-core/src/components/grid/layout/KeyboardShortcut.svelte` (path)
- **Doherty Threshold · Skeleton loading placeholders** — `packages/frontend-core/src/components/ClientAppSkeleton.svelte` (path)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `packages/builder/src/components/common/Spinner.svelte` (path)
- **Miller's Law · Tabs / segmented views to chunk related content** — `packages/bbui/src/Tabs/Tab.svelte` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `packages/bbui/src/Pagination/Pagination.svelte` (path)
- **Chunking · Forms chunked into fieldsets / labelled sections** — `packages/builder/src/components/design/settings/controls/FieldConfiguration/FieldSetting.svelte` (path)
- **Peak-End Rule · Guided empty states with a next action** — `packages/builder/src/components/backend/RoleEditor/EmptyStateNode.svelte` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `packages/builder/src/components/design/settings/controls/FormFieldSelect.svelte` (path)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `packages/builder/src/pages/builder/get-started/_components/ExampleApp.svelte` (path)
- **Goal-Gradient Effect · Multi-step wizard with visible step progress** — `packages/bbui/src/Form/Core/Stepper.svelte` (path)
- **Von Restorff Effect · Semantic status badges / pills** — `packages/bbui/src/Badge/Badge.svelte` (path)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `packages/bbui/src/ColorPicker/ColorPicker.svelte` (path)
- **Mental Model · Confirmation dialog for destructive actions** — `packages/builder/src/components/backend/modals/DeleteDataConfirmationModal.svelte` (path)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `packages/bbui/src/Tooltip/AbsTooltip.svelte` (path)
- **Aesthetic-Usability Effect · Design token / theme system** — `packages/builder/src/pages/builder/workspace/[workspaceId]/data/datasource/[datasourceId]/_components/panels/Variables/ViewDynamicVariables.svelte` (path)
- **Law of Common Region · Bounded card / panel containers group related content** — `packages/client/src/components/app/deprecated/Card.svelte` (path)

### ToolJet/ToolJet

Tree: 14443 files; behavior source files scanned: 28/28; candidate UI source paths: 5918; UI stack: React, TypeScript.

- **Hick's Law · Command palette / quick switcher** — `dep: cmdk` (dependency)
- **Hick's Law · Searchable typeahead / combobox selects** — `dep: react-select` (dependency)
- **Hick's Law · Overflow menu for secondary actions** — `frontend/assets/images/icons/widgets/dropdown.jsx` (path)
- **Choice Overload · Progressive disclosure (accordion / collapsible / disclosure)** — `dep: @radix-ui/react-collapsible` (dependency)
- **Choice Overload · Visible filter / search controls to narrow options** — `frontend/src/AppBuilder/Widgets/NewTable/_components/Header/_components/Filter/Filter.jsx` (path)
- **Jakob's Law · Keyboard shortcuts for core actions** — `dep: react-hotkeys-hook` (dependency)
- **Doherty Threshold · Skeleton loading placeholders** — `dep: react-loading-skeleton` (dependency)
- **Doherty Threshold · Spinner / loading / busy indicators for async work** — `frontend/assets/images/icons/widgets/spinner.jsx` (path)
- **Miller's Law · Tabs / segmented views to chunk related content** — `frontend/assets/images/icons/widgets/tabs.jsx` (path)
- **Chunking · Pagination or virtualized lists for long data sets** — `dep: @tanstack/react-table` (dependency)
- **Fitts's Law · Pinned / footer action bar for primary actions** — `frontend/src/_ui/Drawer/DrawerFooter/index.jsx` (path)
- **Peak-End Rule · Toast / snackbar confirmation for action outcomes** — `dep: sonner` (dependency)
- **Peak-End Rule · Guided empty states with a next action** — `frontend/src/AppBuilder/LeftSidebar/Dependencies/EmptyState.tsx` (path)
- **Peak-End Rule · Inline field-level validation and error messages** — `frontend/src/AppBuilder/RightSideBar/Inspector/Components/Form/_components/FormField.jsx` (path)
- **Zeigarnik Effect · Onboarding checklist / product tour for unfinished setup** — `dep: driver.js` (dependency)
- **Zeigarnik Effect · Progress bars / rings toward completion** — `packs/shadcn/src/components/Progress.tsx` (path)
- **Goal-Gradient Effect · Multi-step wizard with visible step progress** — `packs/shadcn/src/components/Stepper.tsx` (path)
- **Von Restorff Effect · Distinct primary CTA variant in the component system** — `frontend/src/modules/common/components/BasePromoteReleaseButton/components/PromoteVersionButton/components/PromoteConfirmationModal/PromoteConfirmationModal.jsx -> variant="primary"` (source)
- **Von Restorff Effect · Semantic status badges / pills** — `frontend/src/AppBuilder/QueryLibrary/QueryLibraryBadge.jsx` (path)
- **Tesler's Law · Smart input widgets (date pickers, sliders, switches, comboboxes)** — `dep: react-datepicker` (dependency)
- **Mental Model · Confirmation dialog for destructive actions** — `frontend/src/AppBuilder/AppCanvas/DeleteWidgetConfirmation.jsx` (path)
- **Parkinson's Law · Debounced inputs or autosave to absorb effort** — `frontend/src/AppBuilder/RightSideBar/PageSettingsTab/PageMenu/Tree/SortableTree.js -> debounce` (source)
- **Working Memory · Tooltips / help text for unfamiliar controls** — `dep: @radix-ui/react-tooltip` (dependency)
- **Working Memory · Persisted UI preferences (local/session storage)** — `frontend/src/modules/common/components/UsersTable/components/UsersActionMenu.jsx -> localStorage` (source)
- **Selective Attention · Explicit focus management and visible focus states** — `dep: focus-trap-react` (dependency)
- **Aesthetic-Usability Effect · Design token / theme system** — `frontend/src/AppBuilder/LeftSidebar/Variables/VariableConfigurationPanel.tsx` (path)
- **Law of Prägnanz · Consistent icon-system dependency** — `dep: lucide-react` (dependency)
- **Law of Common Region · Bounded card / panel containers group related content** — `frontend/assets/images/icons/widgets/accordion.jsx` (path)

## Corbi behavior defaults (majority patterns only)

- **Aesthetic-Usability Effect: Design token / theme system** (100% — 10/10 dashboards)
- **Peak-End Rule: Inline field-level validation and error messages** (100% — 10/10 dashboards)
- **Chunking: Pagination or virtualized lists for long data sets** (100% — 10/10 dashboards)
- **Hick's Law: Searchable typeahead / combobox selects** (100% — 10/10 dashboards)
- **Tesler's Law: Smart input widgets (date pickers, sliders, switches, comboboxes)** (100% — 10/10 dashboards)
- **Doherty Threshold: Spinner / loading / busy indicators for async work** (100% — 10/10 dashboards)
- **Working Memory: Tooltips / help text for unfamiliar controls** (100% — 10/10 dashboards)
- **Choice Overload: Visible filter / search controls to narrow options** (100% — 10/10 dashboards)
- **Law of Common Region: Bounded card / panel containers group related content** (90% — 9/10 dashboards)
- **Mental Model: Confirmation dialog for destructive actions** (90% — 9/10 dashboards)
- **Peak-End Rule: Guided empty states with a next action** (90% — 9/10 dashboards)
- **Jakob's Law: Keyboard shortcuts for core actions** (90% — 9/10 dashboards)
- **Hick's Law: Overflow menu for secondary actions** (90% — 9/10 dashboards)
- **Von Restorff Effect: Semantic status badges / pills** (90% — 9/10 dashboards)
- **Doherty Threshold: Skeleton loading placeholders** (90% — 9/10 dashboards)
- **Miller's Law: Tabs / segmented views to chunk related content** (90% — 9/10 dashboards)
- **Selective Attention: Explicit focus management and visible focus states** (80% — 8/10 dashboards)
- **Zeigarnik Effect: Onboarding checklist / product tour for unfinished setup** (80% — 8/10 dashboards)
- **Choice Overload: Progressive disclosure (accordion / collapsible / disclosure)** (80% — 8/10 dashboards)
- **Parkinson's Law: Debounced inputs or autosave to absorb effort** (70% — 7/10 dashboards)
- **Goal-Gradient Effect: Multi-step wizard with visible step progress** (70% — 7/10 dashboards)
- **Peak-End Rule: Toast / snackbar confirmation for action outcomes** (70% — 7/10 dashboards)
- **Chunking: Forms chunked into fieldsets / labelled sections** (60% — 6/10 dashboards)
- **Fitts's Law: Pinned / footer action bar for primary actions** (60% — 6/10 dashboards)
- **Zeigarnik Effect: Progress bars / rings toward completion** (60% — 6/10 dashboards)
- **Hick's Law: Command palette / quick switcher** (50% — 5/10 dashboards)
- **Doherty Threshold: Motion / easing transitions with reduced-motion awareness** (50% — 5/10 dashboards)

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
