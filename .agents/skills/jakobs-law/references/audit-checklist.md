# Jakob's Law audit checklist

Run this before shipping a screen, API, or folder layout. Mark each item
**Pass**, **Fixed**, or **Accepted risk** (with a decision record). Next
to every item, write its **evidence class and citation**:

- `default` — ≥50% adoption in the live `*-dashboard-benchmark.md` (or
  `*-ui-behavior-benchmark.md` for behavior), cite the report row
- `common` — 25–49% adoption; trade-off stated
- `deviation` — <25% / unmeasured; decision record linked
- `hard` — Corbi hard constraint with reason (e.g. one H1 per view, brand
  kit, shadcn + Stealth UI only, no `apps/` directory)
- `manual` — dated live-demo observation (never a fabricated frequency)

Offline synthetic samples (`*-offline-sample.*`) are never evidence.

## Navigation & layout

- [ ] Primary navigation is where users expect it (left sidebar or top
      bar), and current location is visibly highlighted
- [ ] Logo/home, search, notifications, and account/settings are in their
      conventional corners
- [ ] Breadcrumbs or tabs make “where am I / how did I get here” obvious
- [ ] No invented icons without a label or tooltip on first use

## Search, filters, tables

- [ ] Search box sits above the data it searches; filters are visible or
      behind one obvious control
- [ ] Tables have sticky/sortable headers, aligned numbers, and row
      actions in the conventional spot
- [ ] Pagination shows position (“1–20 of 200”) in the usual place
- [ ] Filter/sort/page state survives back-button and refresh where users
      expect it (URL params)

## Charts & dashboards

- [ ] Time-range picker and refresh are top-right/global, not per-panel
      inventions
- [ ] Panels have titles, units, legends, and a standard per-panel menu
- [ ] Colors encode meaning consistently (not decoration per chart)
- [ ] Empty, loading, and error states for data follow the shared patterns

## Forms & settings

- [ ] Controls match their tactile/original metaphors (toggle = on/off,
      radio = one of many, checkbox = many of many)
- [ ] Labels use the vocabulary of the reference products (e.g. “Save”,
      “Cancel”, “Export”, “Settings”)
- [ ] Validation is inline next to the field; destructive actions ask for
      confirmation with the conventional wording
- [ ] Settings are grouped and findable the way users already expect

## UI behavior (Laws of UX)

Run the full audit in `ui-behavior/references/behavior-audit-checklist.md`
and cite the live `*-ui-behavior-benchmark.md` row + law URL
(<https://lawsofux.com/>) or a dated demo observation for each item:

- [ ] Loading/async actions show immediate skeletons, spinners, or optimistic feedback (Doherty Threshold)
- [ ] Large option sets are searchable/narrowed; secondary actions sit in overflow menus; optional choices are behind progressive disclosure (Hick's Law, Choice Overload)
- [ ] Navigation, tabs, forms, and long data sets are chunked; most-used actions are surfaced (Miller's Law, Chunking, Pareto Principle)
- [ ] Success toasts, guided empty states, inline validation, and undo for reversible actions exist (Peak-End Rule)
- [ ] Wizards show step progress; onboarding checklists surface unfinished setup and can be skipped (Goal-Gradient Effect, Zeigarnik Effect, Paradox of the Active User)
- [ ] Input is normalized leniently and validated with smart widgets; errors say how to fix (Postel's Law, Tesler's Law)
- [ ] Focus states/management, tooltips for unfamiliar controls, and persisted preferences exist (Selective Attention, Working Memory)
- [ ] Laws with no code-observable match in the report are audited against live demos or listed as gaps — never assigned an invented frequency

## API

- [ ] Plural, predictable resource URLs; standard HTTP verbs and statuses
- [ ] Single error envelope; field-level validation errors
- [ ] Pagination/filtering params match the dominant convention
- [ ] Auth behaves conventionally (login, logout, reset, 401 vs 403)
- [ ] OpenAPI/schema published; breaking changes versioned or bridged

## Organization

- [ ] Folders/files named as in the pipeline's top repos (`src/`,
      feature/page names, `components/`, `docs/`, tests, CI)
- [ ] Root manifest/README explains stack and how to run in one pass
- [ ] No one-off layout a new contributor must learn from scratch

## Change safety

- [ ] Any changed familiar pattern has preview/opt-in or a revert path
      for a transition period
- [ ] Old labels/routes/params redirect during migration
- [ ] Deviation decision records written for every accepted risk
- [ ] Every cited rule names its evidence class + live report path/law URL/demo observation (no offline synthetic sample)
