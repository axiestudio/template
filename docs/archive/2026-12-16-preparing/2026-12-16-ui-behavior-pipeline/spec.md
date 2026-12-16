# Spec — UI behavior pipeline (Laws of UX) and evidence-based UI/UX rules

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-ui-behavior-pipeline/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | in-progress |

## 1. Summary

Add a second zero-dependency pipeline under `tools/` that benchmarks the
**observable UI behavior** of the same top-starred open-source dashboard
repos, grounded in [Laws of UX](https://lawsofux.com/) beyond Jakob's Law
(Doherty Threshold, Hick's Law, Miller's Law, Peak-End Rule, Zeigarnik
Effect, and the rest of the catalog). It reads real source files — not
only manifests — and maps concrete code patterns (command palettes,
skeletons, toasts, steppers, empty states, focus management, …) to a
Laws-of-UX behavior with file/dependency evidence. The synthesis uses
the same thresholds as the Jakob's Law pipeline: ≥50% = Corbi default,
25–49% = common / strongly prefer, <25% = deviation needing a decision
record.

Then align the existing UI/UX skills (`ui-behavior` new, `jakobs-law`,
`corbi-ui`, `AGENTS.md`) so every UI/UX rule states its evidence class
(measured majority, measured common, or Corbi hard constraint with a
documented reason), cites the pipeline report it came from, and uses
the compare/contrast workflow against real top OSS implementations.

## 2. Problem and evidence

- Today `tools/lib/detect-ui.mjs` only reads tree paths, manifests, and
  README. It can say a repo uses MUI or Recharts; it cannot say whether
  the product shows skeletons while loading, confirms destructive
  actions, offers keyboard shortcuts, chunks forms, or gives empty
  states with a next action.
- Existing skills assert many UX conventions from memory
  (`jakobs-law/references/dashboard-conventions.md`,
  `jakobs-law/references/audit-checklist.md`,
  `corbi-ui/references/research-compare.md`) without tying each rule
  to measured evidence or marking non-evidence hard constraints. That
  is the assertion style the user asked to replace.
- `lawsofux.com` publishes 30 laws and per-page Markdown
  (`Accept: text/markdown`); all 30 titles/sources were verified during
  intake (including the Prägnanz page at
  `https://lawsofux.com/law-of-pr%C3%A4gnanz/`).
- Live cache covers three top-starred dashboards: `grafana/grafana`,
  `metabase/metabase`, `apache/superset` (repo, tree, manifests,
  README). Raw source files are fetched from `raw.githubusercontent.com`
  and cached; no GitHub API quota is used for raw reads.

## 3. Goals and non-goals

**Goals**

- New pipeline runner: `tools/bin/run-ui-behavior-pipeline.mjs`
  (`--offline`, `--limit`, `--source`, `--out`, `--no-cache`,
  `--files`, `--help`), reusing discovery, GitHub client, and manifest
  fetching.
- Laws-of-UX catalog covering all 30 laws with source URLs and
  behavior audit prompts; data-driven behavior detectors (~40) across
  the code-observable laws.
- Real source scanning: select behavior-relevant UI source files from
  the repo tree (prioritized, noise-filtered, bounded per repo), fetch
  and cache them, then detect patterns in content plus deps/paths.
- Reports: `tools/reports/YYYY-MM-DD-ui-behavior-benchmark.md/.json`
  (offline: `*-ui-behavior-offline-sample.md/.json`) with per-law
  synthesis, adoption frequencies, verdicts, example repos, and
  per-repo evidence.
- Offline synthetic fixture (`fixtures/sample-behavior-repo.json`) and
  unit tests (`tests/behavior.test.mjs`) with no network.
- New skill `.agents/skills/ui-behavior/` (SKILL.md + references +
  template) for behavior design/audit using the pipeline.
- Update `jakobs-law` and `corbi-ui` skills and `AGENTS.md` / READMEs so
  every UI/UX rule has the same evidence gate and compare/contrast
  logic.
- Keep existing pipeline, oxlint plugin, structure guard, and tests
  green.

**Non-goals**

- Scaffolding `app/frontend/`, `app/backend/`, or `apps/` (still
  preparing; `corbi/no-apps-directory` guard stays).
- Brand-kit intake (Step 0 of `corbi-ui`) — still pending user input.
- Screenshot/vision-based visual measurement or runtime interaction
  testing; the pipeline is static code evidence.
- Replacing the existing dashboard pipeline; both are complementary.

## 4. Users and mental models

Future Corbi agents and maintainers. They already know the existing
pipeline workflow (report file → frequencies → verdict → skill). The
new pipeline mirrors that mental model exactly: same CLI flags, same
thresholds, same report naming, same decision-record escape hatch, so
there is nothing new to learn beyond the law mapping.

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| `tools/lib/laws-of-ux.mjs`, `detect-behavior.mjs`, `analyze-behavior.mjs`, `behavior-report.mjs` | Live GitHub search quota changes |
| `tools/bin/run-ui-behavior-pipeline.mjs`, fixture, tests, README, package scripts | App scaffold or product UI |
| `.agents/skills/ui-behavior/` + updates to `jakobs-law`, `corbi-ui`, `AGENTS.md`, root README | Lint plugin rule changes |
| Staff-engineer folder + progress evidence + live/offline reports | |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Second pipeline dedicated to UI behavior grounded in laws-of-ux.com | user-stated |
| REQ-2 | Compare/contrast actual top-starred OSS repo implementations by seasoned maintainers; evidence cites real files/deps | user-stated |
| REQ-3 | Same frequency/threshold synthesis as existing pipeline (≥50 / 25–49 / <25) | derived from existing pipeline + user "with this logic" |
| REQ-4 | All 30 Laws of UX catalogued with sources; detectors map law → observable behavior; uncovered laws are listed as manual-audit gaps, never fabricated counts | derived |
| REQ-5 | Works offline (`--offline` synthetic fixture) and live (curated/discover), caches raw source reads, records errors | derived from existing pipeline |
| REQ-6 | New `ui-behavior` skill documents run → evidence → audit → deviation flow | derived |
| REQ-7 | Existing UI/UX rules (`jakobs-law`, `corbi-ui`, `AGENTS.md`) adopt the same evidence gate: every rule cites measured evidence or is labeled a Corbi hard constraint; compare/contrast template records evidence | user-stated ("make sure that the rest of the ui ux rules have similar logic") |
| REQ-8 | No `apps/`, no comments in new code, no fallbacks/back-compat shims in new modules | repo policy |
| REQ-9 | Existing tests/checks remain green; new pipeline has tests and an offline run + live run report | repo policy |

## 7. Non-functional requirements

- Zero dependencies, Node ≥20, ESM (`.mjs`).
- Deterministic offline tests; synthetic sample never presented as
  evidence (no defaults attributed to a synthetic-only run).
- Bounded live fetches (`--files N`, default 28) and concurrency limit;
  raw files cached under `tools/.cache/github/` (gitignored).
- New JS contains zero comments; new files live in lint-ignored tooling
  dirs but obey project code policy.

## 8. Design

### 8.1 Architecture overview

```text
config/queries.json + config/curated.json
        │
lib/discover.mjs  ──  lib/github.mjs (repo/tree/raw cache)
        │
manifest fetch (root + frontend/UI nested package.json)
        │
selectBehaviorFiles(paths, --files)      lib/detect-behavior.mjs
        │
fetch raw sources (bounded, cached) ──► lib/analyze-behavior.mjs
        │                                   ├─ analyzeRepo(...) base UI/API/org
        │                                   └─ detectBehavior({paths,deps,sources})
        │                                          uses lib/laws-of-ux.mjs
        ▼
lib/behavior-report.mjs ──► tools/reports/YYYY-MM-DD-ui-behavior-*.md/.json
```

### 8.2 File and folder plan

| Path | Purpose |
| --- | --- |
| `tools/lib/laws-of-ux.mjs` | 30-law catalog + behavior detector definitions (deps/paths/content rules) |
| `tools/lib/detect-behavior.mjs` | source-file selection, noise filtering, evidence-citing detector engine |
| `tools/lib/analyze-behavior.mjs` | per-repo behavior analysis wrapping base `analyzeRepo` |
| `tools/lib/behavior-report.mjs` | aggregation, thresholds, Markdown + JSON |
| `tools/bin/run-ui-behavior-pipeline.mjs` | CLI entrypoint |
| `tools/fixtures/sample-behavior-repo.json` | synthetic offline/test fixture with source snippets |
| `tools/tests/behavior.test.mjs` | unit tests for detectors, fixture, report, thresholds |
| `.agents/skills/ui-behavior/` | new skill + laws reference + audit checklist + compare/contrast template |
| `.agents/skills/jakobs-law/`, `.agents/skills/corbi-ui/` | evidence-gate updates |
| `AGENTS.md`, `README.md`, `tools/README.md` | routing/docs updates |

### 8.3 Key decisions

- **Static code proxies, not screenshots:** detectors look for source
  evidence in selected UI files plus dependency names; limitations are
  stated in the report. Live demos remain the second step.
- **Content scan is bounded:** at most `--files` (default 28) prioritized
  UI source files per repo; deps/path detectors still run without source.
- **Synthetic-only runs yield zero defaults:** offline fixture verifies
  mechanics and reports, never acts as evidence.
- **Skills split by job:** `jakobs-law` = which familiar conventions;
  `ui-behavior` = how interaction behaves over time (Laws of UX);
  `corbi-ui` = visual brand + typography/layout gates. All three share
  the evidence gate.
- **No backward compatibility/fallbacks:** new runner/modules have no
  legacy mode aliases; errors are surfaced.

## 9. Interface contracts

CLI:

```text
node tools/bin/run-ui-behavior-pipeline.mjs [--limit 10]
  [--source both|curated|discover] [--out tools/reports]
  [--files 28] [--offline] [--no-cache]
```

Outputs:

- `YYYY-MM-DD-ui-behavior-benchmark.md` / `.json` (live)
- `YYYY-MM-DD-ui-behavior-offline-sample.md` / `.json` (offline)

JSON top-level: `generatedAt`, `law`, `source`, `method`, `errors`,
`sampleSize`, `defaults`, `aggregate` (`byLaw`, `uncoveredLaws`),
`catalog` (`laws`, `behaviors`), `repos`.

## 10. UI/UX conventions

This task adds research tooling and agent skills, not product screens.
Skill prose follows the repo's heading law (single H1 per doc, ordered
H2/H3 outline, no whiteboard prose).

## 11. Milestones

- [ ] M1 — Staff-engineer folder, spec, progress board (docs)
- [ ] M2 — Behavior pipeline modules + runner + fixture + tests
- [ ] M3 — Offline + live pipeline runs, verification evidence
- [ ] M4 — `ui-behavior` skill + evidence-gate updates to `jakobs-law`, `corbi-ui`, `AGENTS.md`, READMEs
- [ ] M5 — Full checks (`npm --prefix tools test`, `npm --prefix tools run check`, `npm run check`, structure guard) + closeout entry

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | `npm --prefix tools test` passes old + new tests | test run output | progress entry |
| AC-2 | Offline pipeline writes labeled sample report with per-law tables and zero defaults | `node tools/bin/run-ui-behavior-pipeline.mjs --offline` | progress entry + report files |
| AC-3 | Live run on curated cached repos cites real source files per behavior | `node tools/bin/run-ui-behavior-pipeline.mjs --source curated --limit 3` | progress entry + report files |
| AC-4 | Every catalog law has a source URL; detectors map to valid law slugs | unit test | progress entry |
| AC-5 | Root `npm run check` passes (structure, oxlint, lint tests) and no `apps/` exists | command output | progress entry |
| AC-6 | New/updated skills load and state the evidence gate + pipeline commands | file inspection + grep output | progress entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation |
| --- | --- | --- |
| Static regex detection can miss behavior or over-match generic tokens | Frequency skewed/optimistic | Prefer multi-token/specific patterns, restrict noisy detectors by path scope, cite exact file, state limitations, keep demo pass mandatory |
| Raw source fetching too many files | Slow / raw rate limits | Bounded `--files` (28), concurrency 6, cache, per-file error capture |
| 3-repo sample size | Frequencies directional only | Report prints N; thresholds unchanged; discovery mode can expand with token |
| Updating skills weakens hard rules | Agents may treat H1/brand kit as optional | Explicit rule classes: measured default vs Corbi hard constraint; hard constraints labeled non-negotiable with reason |

## 14. Rollout and compatibility

Additive only: new files plus pointer/doc updates in skills and READMEs.
Existing `run-pipeline.mjs`, oxlint plugin, and lint config untouched.
No `apps/` directory created. No legacy flags aliases.

## 15. Open questions and decision log

**Open questions**

- Live multi-repo run beyond 3 cached repos — needs GitHub token or
  more API quota (owner: user/next session).

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Name the pipeline/skill `ui-behavior` (runner `run-ui-behavior-pipeline.mjs`) | Matches user's words "ui behavior"; distinct from `jakobs-law` pipeline | user request |
| 2026-12-16 | Detect behavior from selected real source files + deps/paths, not manifests alone | User asked for actual top OSS maintainer implementations, not stack guesses | user request |
| 2026-12-16 | Synthetic-only offline runs never emit Corbi defaults | Avoid mistaking fixture mechanics for evidence | pipeline rigor |

## 16. Definition of done

- [ ] Every AC verified with evidence in `progress/`
- [ ] All milestones done-verified (or accepted-risk)
- [ ] Code, docs, and spec agree
- [ ] Closing progress entry + handoff summary written
