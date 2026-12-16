# Dashboard conventions — what to copy, and why

The runnable source of truth is the pipeline report
(`tools/reports/*-dashboard-benchmark.md`, plus
`tools/reports/*-ui-behavior-benchmark.md` for Laws of UX behavior). This
file is the stable, human-readable shortlist it keeps validating. Re-run
the pipelines and prefer fresh frequencies over this page when they
disagree.

**Evidence gate:** every convention below is a hypothesis until the live
report confirms its adoption. Apply the shared classes: **≥50% adoption**
= measured Corbi default; **25–49%** = common, strongly prefer with a
stated trade-off; **<25% or unmeasured** = deviation needing a decision
record; **Corbi hard constraint** = follows policy, states its reason, and
is never presented as a majority finding. Cite the report row and its
file/dependency evidence with every rule. Offline synthetic samples
(`*-offline-sample.*`) are never evidence.

## UI conventions users already know

- **Persistent shell:** left sidebar navigation + top bar; main content
  scrolls. Users look for nav on the left and account/settings top-right,
  every time — Grafana, Metabase, Superset, Redash all teach this.
- **Top-right controls:** time-range/global filter and refresh sit where
  users expect them, not buried in panels.
- **Panel/card grid for metrics:** title, chart, and a per-panel menu
  (drill-down, export, remove). Users transfer this from Grafana-style
  dashboards without instruction.
- **Table defaults:** sticky header, sortable columns, search box above,
  pagination below (page numbers or “showing X–Y of Z”), row actions on
  hover/at row end.
- **Filter bars, not filter hunts:** primary filters visible above the
  data; advanced filters behind an obvious “Filter/Add filter” control.
- **Standard states:** skeleton/spinner for loading, illustrated empty
  state with one primary action, inline field errors, toast for save
  confirmation.
- **Standard components:** toggles, radios, checkboxes, selects, date
  pickers, and buttons that look/behave like their tactile/original
  counterparts (Jakob's Law form-control example).
- **Icons + tooltips over invented gestures:** settings gear, search
  magnifier, download for export, refresh arrows — labeled or tooltipped
  on first encounter.

## API conventions users (and integrators) already know

- **Conventional REST:** plural nouns for collections
  (`/api/dashboards`, `/api/users`), GET/POST/PUT/PATCH/DELETE verbs,
  predictable IDs in the path.
- **One error envelope:** `{ error: { code, message, details? } }` (or the
  dominant equivalent in the report), proper HTTP status codes, validation
  errors attached to fields.
- **Predictable pagination & filtering:** `?page=&per_page=` or cursor
  params, `total`/`next` in the envelope — matching what the report shows
  top projects doing.
- **Machine-readable contract:** OpenAPI/`openapi.yaml` published, types
  generated from it or from shared schemas.
- **Boring auth:** session cookie or bearer token, standard login/logout,
  password reset, and 401-vs-403 semantics users already understand.
- **Health/readiness endpoints** and versioned base paths (`/api/v1`)
  when breaking changes are possible.

## Organization conventions (ultra-organized repos)

- **Monorepo markers when scope grows:** `pnpm-workspace.yaml`,
  `turbo.json`, `nx.json`, or a clear `app/` + `packages/` split —
  announced in the README, not improvised. Corbi keeps the product under
  `app/frontend` + `app/backend`; a top-level `apps/` directory is banned
  (lint rule `corbi/no-apps-directory`, see `docs/lint-policy.md`).
- **Predictable source layout:** `src/` (or `app/`) with route/page
  folders, `components/`, `lib/`/`utils/`, and feature folders named for
  the domain, not the technology layer alone.
- **Tests next to claims:** `tests/` or colocated `*.test.*`, a test
  runner in the manifest, CI running them on every PR.
- **CI + hygiene files committed:** `.github/workflows/`, `.gitignore`,
  `.editorconfig`, formatter/linter config, `LICENSE`, `CONTRIBUTING`.
- **Docs where developers look first:** root `README.md` with install,
  run, and architecture sections; `docs/` for the long form.
- **Manifests at the root explain the stack:** one `package.json` (or
  workspace root) lists framework, UI library, charts, data fetching —
  exactly what the pipeline reads to benchmark a repo in minutes.

## How to use this with the pipeline

1. Run `node tools/bin/run-pipeline.mjs --limit 10` and
   `node tools/bin/run-ui-behavior-pipeline.mjs --limit 10`.
2. In each report's synthesis, take every pattern at **≥50% adoption** as
   a measured Corbi default; patterns at **25–49%** are common — strongly
   prefer with a stated trade-off; patterns **<25%** need a decision
   record (`../templates/decision-record.md`).
3. Label every convention you apply with its evidence class and cite the
   live report row (plus the law URL for a Laws of UX behavior). If a
   live report disagrees with a bullet above, the report wins.
4. Open the live demo/homepage of the top 2–3 similar dashboards before
   finalizing any layout — frequencies tell you *what* is common,
   demos show you *how it feels*. Record observations with product + date.
