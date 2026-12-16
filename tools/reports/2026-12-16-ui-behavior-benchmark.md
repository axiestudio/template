# Corbi UI behavior benchmark — top open-source dashboards through Laws of UX

> Generated 2026-12-16T14:04:46.571Z by `tools/bin/run-ui-behavior-pipeline.mjs`.
> Grounded in [Laws of UX](https://lawsofux.com/) and the repository's Jakob's Law benchmark.
> Behaviors below are **observed** in real source files/dependencies of top-starred open-source dashboards, not assumed. >=50% = Corbi default; 25-49% = common / strongly prefer; <25% = deviation needing a decision record.

## Method

- Source: curated; limit: 3; candidates: grafana/grafana, metabase/metabase, apache/superset.
- Per repo: repo metadata, recursive tree, root + nested manifests, README, and up to 28 behavior-prioritized UI source files fetched raw and cached under tools/.cache/github.
- Detectors read dependency manifests, UI path names, and fetched source content. Every behavior finding cites a dependency, path, or source match.

## Shortlist

| Repo | ★ | Lang | License | Pushed | Behavior source files | Why sampled |
| --- | --- | --- | --- | --- | --- | --- |
| [grafana/grafana](https://github.com/grafana/grafana) | 78567 | Go | AGPL-3.0 | 2026-12-16 | 28/28 fetched (6559 candidate paths) | curated:observability dashboards |
| [metabase/metabase](https://github.com/metabase/metabase) | 50967 | Clojure | NOASSERTION | 2026-12-16 | 28/28 fetched (10190 candidate paths) | curated:BI / analytics dashboards |
| [apache/superset](https://github.com/apache/superset) | 75966 | Python | Apache-2.0 | 2026-12-16 | 28/28 fetched (2644 candidate paths) | curated:BI dashboards |

## Laws of UX synthesis — observed behavior patterns

Sample size N=3.

### Aesthetic-Usability Effect

Source: <https://lawsofux.com/aesthetic-usability-effect/> — Users often perceive aesthetically pleasing design as design that's more usable.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Design token / theme system | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-data/src/themes/breakpoints.ts |

### Choice Overload

Source: <https://lawsofux.com/choice-overload/> — People get overwhelmed when presented with a large number of options, often called paradox of choice.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Progressive disclosure (accordion / collapsible / disclosure) | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-ui/src/components/Segment/useExpandableLabel.tsx |
| Visible filter / search controls to narrow options | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-ui/src/components/Table/TableNG/Filter/DateRangeFilter.tsx |

### Chunking

Source: <https://lawsofux.com/chunking/> — Individual pieces of an information set are broken down and grouped into meaningful wholes.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Forms chunked into fieldsets / labelled sections | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-ui/src/components/Forms/FieldSet.tsx |
| Pagination or virtualized lists for long data sets | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: dep: @tanstack/react-virtual |

### Doherty Threshold

Source: <https://lawsofux.com/doherty-threshold/> — Productivity soars when a computer and its users interact at a pace (<400ms) that ensures neither waits on the other.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Skeleton loading placeholders | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: dep: react-loading-skeleton |
| Spinner / loading / busy indicators for async work | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-data/src/utils/withLoadingIndicator.ts |
| Motion / easing transitions with reduced-motion awareness | 2/3 (67%) | Adopt as Corbi default | grafana/grafana, metabase/metabase | grafana/grafana: dep: react-transition-group |

### Fitts's Law

Source: <https://lawsofux.com/fittss-law/> — The time to acquire a target is a function of the distance to and size of the target.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Pinned / footer action bar for primary actions | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: public/app/features/home/FooterActions.tsx |

### Goal-Gradient Effect

Source: <https://lawsofux.com/goal-gradient-effect/> — The tendency to approach a goal increases with proximity to the goal.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Multi-step wizard with visible step progress | 2/3 (67%) | Adopt as Corbi default | grafana/grafana, metabase/metabase | grafana/grafana: public/app/features/alerting/unified/components/import-to-gma/Wizard/NextButton.tsx |

### Hick's Law

Source: <https://lawsofux.com/hicks-law/> — The time it takes to make a decision increases with the number and complexity of choices.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Overflow menu for secondary actions | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-flamegraph/src/FlameGraph/FlameGraphContextMenu.tsx |
| Searchable typeahead / combobox selects | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: dep: downshift |
| Command palette / quick switcher | 2/3 (67%) | Adopt as Corbi default | grafana/grafana, metabase/metabase | grafana/grafana: dep: kbar |

### Jakob's Law

Source: <https://lawsofux.com/jakobs-law/> — Users spend most of their time on other sites and prefer yours to work the same way as the sites they already know.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Keyboard shortcuts for core actions | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: dep: is-hotkey |
| URL-synced view state (filters / paging survive back button) | 1/3 (33%) | Common — strongly prefer | apache/superset | apache/superset: superset-frontend/src/explore/components/controls/FilterControl/AdhocFilterEditPopoverSimpleTabContent/useAdvancedDataTypes.ts -> queryParams |

### Law of Common Region

Source: <https://lawsofux.com/law-of-common-region/> — Elements sharing an area with a clearly defined boundary are perceived as a group.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Bounded card / panel containers group related content | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-ui/src/components/Card/Card.tsx |

### Mental Model

Source: <https://lawsofux.com/mental-model/> — A compressed model based on what users believe they know about a system and how it works.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Confirmation dialog for destructive actions | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-sql/src/components/ConfirmModal.tsx |

### Miller's Law

Source: <https://lawsofux.com/millers-law/> — The average person can keep only about seven (plus or minus two) items in working memory.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Tabs / segmented views to chunk related content | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-ui/src/components/Tabs/Counter.tsx |

### Parkinson's Law

Source: <https://lawsofux.com/parkinsons-law/> — Any task will inflate until all available time is spent.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Debounced inputs or autosave to absorb effort | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: dep: debounce-promise |

### Peak-End Rule

Source: <https://lawsofux.com/peak-end-rule/> — People judge an experience largely by its peak and its end, not the sum of every moment.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Guided empty states with a next action | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-ui/src/components/EmptyState/EmptyState.tsx |
| Inline field-level validation and error messages | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-ui/src/components/FormField/FormField.tsx |
| Toast / snackbar confirmation for action outcomes | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-ui/src/components/InlineToast/InlineToast.tsx |
| Undo affordance for reversible actions | 2/3 (67%) | Adopt as Corbi default | metabase/metabase, apache/superset | metabase/metabase: dep: redux-undo |

### Postel's Law

Source: <https://lawsofux.com/postels-law/> — Be liberal in what you accept and conservative in what you send.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Lenient input normalization (trim / case-insensitive / parsing) | 1/3 (33%) | Common — strongly prefer | apache/superset | apache/superset: superset-frontend/src/features/databases/DatabaseModal/DatabaseConnectionForm/EmbeddedCredentialsField.tsx -> .trim() |

### Selective Attention

Source: <https://lawsofux.com/selective-attention/> — People focus attention on a subset of stimuli, usually those related to their goals.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Explicit focus management and visible focus states | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: dep: @react-aria/focus |

### Tesler's Law

Source: <https://lawsofux.com/teslers-law/> — Every system has irreducible complexity; the question is who absorbs it.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Smart input widgets (date pickers, sliders, switches, comboboxes) | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: dep: react-calendar |

### Von Restorff Effect

Source: <https://lawsofux.com/von-restorff-effect/> — When similar objects are present, the one that differs is most likely to be remembered.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Semantic status badges / pills | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-alerting/src/grafana/matchers/components/MatcherBadge.tsx |

### Working Memory

Source: <https://lawsofux.com/working-memory/> — A cognitive system temporarily holding and manipulating information needed for tasks.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Tooltips / help text for unfamiliar controls | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset | grafana/grafana: packages/grafana-flamegraph/src/FlameGraph/FlameGraphTooltip.tsx |

### Zeigarnik Effect

Source: <https://lawsofux.com/zeigarnik-effect/> — People remember uncompleted or interrupted tasks better than completed tasks.

| Behavior | Adoption | Verdict | Example repos | Example evidence |
| --- | --- | --- | --- | --- |
| Onboarding checklist / product tour for unfinished setup | 2/3 (67%) | Adopt as Corbi default | grafana/grafana, metabase/metabase | grafana/grafana: public/app/features/alerting/unified/home/GettingStarted.tsx |
| Progress bars / rings toward completion | 2/3 (67%) | Adopt as Corbi default | metabase/metabase, apache/superset | metabase/metabase: frontend/src/metabase/ui/components/feedback/Progress/Progress.config.tsx |

## Laws with no detected behavior in this sample

- [Cognitive Bias](https://lawsofux.com/cognitive-bias/) — no code detector — manual audit only. Audit prompt: Audit defaults, anchoring, confirmation copy, and loss framing against real user decisions.
- [Cognitive Load](https://lawsofux.com/cognitive-load/) — no code detector — manual audit only. Audit prompt: Count decisions and fields per screen; move optional detail behind disclosure.
- [Flow](https://lawsofux.com/flow/) — no code detector — manual audit only. Audit prompt: Remove interruptions: no blocking modals for non-critical work; preserve context.
- [Law of Proximity](https://lawsofux.com/law-of-proximity/) — no code detector — manual audit only. Audit prompt: Spacing must express grouping; keep related controls close and unrelated ones apart.
- [Law of Prägnanz](https://lawsofux.com/law-of-pr%C3%A4gnanz/) — 1 code detector(s), no match in sample. Audit prompt: Prefer simple, recognizable iconography and uncluttered forms.
- [Law of Similarity](https://lawsofux.com/law-of-similarity/) — 1 code detector(s), no match in sample. Audit prompt: Shared component variants keep similar actions visually and behaviorally alike.
- [Law of Uniform Connectedness](https://lawsofux.com/law-of-uniform-connectedness/) — no code detector — manual audit only. Audit prompt: Use lines, shared containers, or explicit connectors; never rely on color alone.
- [Occam's Razor](https://lawsofux.com/occams-razor/) — no code detector — manual audit only. Audit prompt: Remove controls, fields, and steps that do not earn their place.
- [Paradox of the Active User](https://lawsofux.com/paradox-of-the-active-user/) — 1 code detector(s), no match in sample. Audit prompt: Support immediate use: skippable onboarding, sensible starting points, no manual walls.
- [Pareto Principle](https://lawsofux.com/pareto-principle/) — 1 code detector(s), no match in sample. Audit prompt: Surface the most-used actions, filters, and views as quick actions.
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

## Corbi behavior defaults (majority patterns only)

- **Law of Common Region: Bounded card / panel containers group related content** (100% — 3/3 dashboards)
- **Mental Model: Confirmation dialog for destructive actions** (100% — 3/3 dashboards)
- **Parkinson's Law: Debounced inputs or autosave to absorb effort** (100% — 3/3 dashboards)
- **Aesthetic-Usability Effect: Design token / theme system** (100% — 3/3 dashboards)
- **Selective Attention: Explicit focus management and visible focus states** (100% — 3/3 dashboards)
- **Chunking: Forms chunked into fieldsets / labelled sections** (100% — 3/3 dashboards)
- **Peak-End Rule: Guided empty states with a next action** (100% — 3/3 dashboards)
- **Peak-End Rule: Inline field-level validation and error messages** (100% — 3/3 dashboards)
- **Jakob's Law: Keyboard shortcuts for core actions** (100% — 3/3 dashboards)
- **Hick's Law: Overflow menu for secondary actions** (100% — 3/3 dashboards)
- **Chunking: Pagination or virtualized lists for long data sets** (100% — 3/3 dashboards)
- **Fitts's Law: Pinned / footer action bar for primary actions** (100% — 3/3 dashboards)
- **Choice Overload: Progressive disclosure (accordion / collapsible / disclosure)** (100% — 3/3 dashboards)
- **Hick's Law: Searchable typeahead / combobox selects** (100% — 3/3 dashboards)
- **Von Restorff Effect: Semantic status badges / pills** (100% — 3/3 dashboards)
- **Doherty Threshold: Skeleton loading placeholders** (100% — 3/3 dashboards)
- **Tesler's Law: Smart input widgets (date pickers, sliders, switches, comboboxes)** (100% — 3/3 dashboards)
- **Doherty Threshold: Spinner / loading / busy indicators for async work** (100% — 3/3 dashboards)
- **Miller's Law: Tabs / segmented views to chunk related content** (100% — 3/3 dashboards)
- **Peak-End Rule: Toast / snackbar confirmation for action outcomes** (100% — 3/3 dashboards)
- **Working Memory: Tooltips / help text for unfamiliar controls** (100% — 3/3 dashboards)
- **Choice Overload: Visible filter / search controls to narrow options** (100% — 3/3 dashboards)
- **Hick's Law: Command palette / quick switcher** (67% — 2/3 dashboards)
- **Doherty Threshold: Motion / easing transitions with reduced-motion awareness** (67% — 2/3 dashboards)
- **Goal-Gradient Effect: Multi-step wizard with visible step progress** (67% — 2/3 dashboards)
- **Zeigarnik Effect: Onboarding checklist / product tour for unfinished setup** (67% — 2/3 dashboards)
- **Zeigarnik Effect: Progress bars / rings toward completion** (67% — 2/3 dashboards)
- **Peak-End Rule: Undo affordance for reversible actions** (67% — 2/3 dashboards)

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
