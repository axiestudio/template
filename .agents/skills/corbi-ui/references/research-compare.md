# Compare/contrast research — top open-source UI, behavior & API patterns

Jakob's Law says users bring mental models from the products they use
most; Laws of UX explain how those interfaces behave over time. This
file makes both operational for Corbi UI: before designing, measure what
top-starred open-source dashboards actually do — visually, at the API
layer, and in interaction behavior — then copy the majority, state the
trade-off for common patterns, and record the exceptions.

## Evidence gate (shared with `jakobs-law` and `ui-behavior`)

Every rule you state or apply must name its class and source:

| Class | Trigger | Corbi response |
| --- | --- | --- |
| **Measured default** (`default`) | ≥50% adoption in a **live** pipeline report | Adopt as Corbi default; cite report path + row/evidence |
| **Common — strongly prefer** (`common`) | 25–49% adoption in a live report | Prefer it; state the local trade-off |
| **Deviation** (`deviation`) | <25% adoption, or unmeasured | Decision record (`jakobs-law/templates/decision-record.md`) |
| **Corbi hard constraint** (`hard`) | Repo/user policy: brand kit, one H1/outline, anti-slop, shadcn + Stealth UI only, no comments/fallbacks/`apps/` | Follow it; state the reason; never present it as a measured majority |
| **Manual observation** (`manual`) | Dated live-demo audit for behavior not visible in static code | Record product + date; never invent a percentage |

- Offline synthetic samples (`*-offline-sample.*`) prove pipeline
  mechanics only — **never** cite them as evidence.
- Missing data is **unmeasured**: audit it on live demos or list it as a
  gap. Do not fill the gap with "best practice says".
- For a Laws of UX behavior, cite the law URL (e.g.
  <https://lawsofux.com/doherty-threshold/>) plus the report row.

## Step 1: Run both pipelines

```sh
node tools/bin/run-pipeline.mjs --limit 10
node tools/bin/run-ui-behavior-pipeline.mjs --limit 10
```

Read the newest live reports (use `--source curated` when GitHub search
quota is tight; set `GITHUB_TOKEN` in the environment only, never commit
it):

- `tools/reports/*-dashboard-benchmark.md` — per repo (Grafana, Metabase,
  Superset, Redash, Kibana, react-admin, Refine, low-code builders, admin
  templates, …): framework, UI library, chart library, styling, layout
  hints, API style/auth/contracts, organization score — each with
  file-level evidence. Frequencies across the shortlist are the "what
  users have seen most" signal.
- `tools/reports/*-ui-behavior-benchmark.md` — Laws of UX behavior
  frequencies (loading, feedback, empty states, command palettes,
  validation, wizards, onboarding, focus, tokens, …) from scanned real
  source files + dependencies, with per-repo evidence paths and the laws
  that had no code-observable match (manual-audit gaps).

## Step 2: Look at the actual products

Frequencies say *what* exists in code; demos show *how it lands*. Open
the homepage/demo of the top 2–3 most similar repos from the report and
record observations with product + date:

- **Shell:** sidebar vs topbar, where search/account/time-range live
- **Color use:** what the primary color actually touches (actions?
  everything?), neutral surfaces, chart palette behavior
- **Type:** heading sizes/weights in practice, density, tabular nums
- **Components:** tables (sort/paginate/sticky), filter bars, menus,
  toasts, empty/loading/error states — the exact patterns
- **Behavior:** exercise loading, empty/error, success, destructive,
  search/filter, keyboard/focus, multi-step/onboarding flows; note what
  happens and roughly how long it takes (Doherty <400ms is a runtime
  observation, not a code claim)
- **Feel:** spacing rhythm, corner radius, elevation — the brand-kit
  attributes Corbi should echo or consciously differ from

## Step 3: Compare & contrast (per surface)

Fill `../templates/compare-contrast.md`. Three tables, each with an
evidence class and citation column:

- **UI table** — Reference product · Pattern observed · Report adoption /
  demo observation · Class · Corbi adopts · Corbi differs (+ why). Cover
  layout, color roles, typography, key components, and states.
- **Behavior table** — Law (URL) · Behavior observed · Reference products
  · Report adoption · Class · Corbi adopts / differs. Pull detail from
  `ui-behavior/templates/compare-contrast.md` when the flow is behavior-heavy.
- **API table** — Reference product · Convention observed (URL shape,
  verbs, error envelope, pagination, auth) · Report adoption / evidence ·
  Class · Corbi adopts · Corbi differs (+ why).

Decision rule: **≥50%** across the live shortlist is a measured Corbi
default; **25–49%** is common — strongly prefer with a one-line trade-off;
**<25% or unmeasured** needs a reason in the table and a decision record
(`jakobs-law/templates/decision-record.md`) for anything load-bearing.
Label heading/anti-slop/brand-kit rules as `hard` constraints with their
reason (accessibility, screen-reader outline, anti-slop discipline), not
as majorities.

## Step 4: Feed the brand kit

Research informs — never silently replaces — the brand kit. Kit values
(logo, colors, fonts) are user-owned brand inputs and therefore `hard`
constraints. If the comparison suggests Corbi's provisional colors/fonts/
density are off (e.g. every reference uses tabular numerals and 15px body
text at this density), propose the kit change explicitly, with the table
row, adoption, and evidence as justification. Brand kit first, components
second, always.

## Worked micro-example

Surface: dashboard page header.

| Reference | Observed (dated demo) | Class | Corbi |
| --- | --- | --- | --- |
| Grafana | H1-equivalent page title top-left; time-range + refresh top-right; panels below | `manual` (current report row for layout) | Adopt: title left, global controls right |
| Metabase | Collection sidebar left; filter bar above questions | `manual` | Adopt: filters above data, left nav |
| Superset | Topbar + dashboard title; filter bar card above charts | `manual` | Adopt: filter bar above charts |

Result for Corbi: one H1 (page title) top-left (`hard`), global filter/
time controls top-right, filter bar above panels — no heading inside
panels above H3 (`hard`). Deviations: none; manual-audit gaps listed if a
law could not be verified.
