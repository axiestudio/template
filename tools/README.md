# tools/ — dashboard benchmark pipelines (Jakob's Law + Laws of UX evidence)

Zero-dependency Node (≥20) pipelines that check the **top-starred
open-source dashboards** and report how they design and behave:

**Pipeline 1 — dashboard benchmark (Jakob's Law):** tree, manifests, and
README evidence for:

- **UI** — framework, UI library/design system, charts, styling, data
  fetching/state, forms, and layout patterns (sidebar, top bar, route
  groups, settings/auth placement)
- **API** — REST / GraphQL / tRPC / gRPC, auth approach, realtime,
  OpenAPI/contracts, validation
- **Ultra organization** — monorepo + package manager, folder layout,
  tests + runner, CI workflows, docs/README depth, repo hygiene
  (transparent 0–100 score with per-area breakdown)

**Pipeline 2 — UI behavior benchmark (Laws of UX):** scans bounded real
source files + dependency manifests for observable behaviors (command
palettes, skeletons, toasts, steppers, empty states, inline validation,
focus management, persisted preferences, design tokens, …) mapped to the
30 laws at <https://lawsofux.com/>.

Every finding cites evidence (a dependency name or file path), so a
human can verify it in the source repo in seconds.

## Original dashboard pipeline scope

## Tool map (everything under tools/)

| Area | Entry point | Job |
| --- | --- | --- |
| Dashboard pipeline | `bin/run-pipeline.mjs` | UI/API/org benchmark → `reports/*-dashboard-benchmark.*` |
| UI-behavior pipeline | `bin/run-ui-behavior-pipeline.mjs` | Laws of UX behavior frequencies → `reports/*-ui-behavior-benchmark.*` |
| Lint policy (centralized) | `../docs/lint-policy.md`, `oxlint/`, `check-structure.mjs` | `npm run check` gate: no comments/fallbacks/compat, shadcn+Stealth only, no `apps/` |
| Browser | `browser/bin/corbi-browser.mjs` | agent-browser: Obscura headless / Chrome headed+headless; reuse one session/tab |
| Font creator | `font/bin/font-tool.mjs` | [FontForge](https://github.com/fontforge/fontforge) wrapper: check/install (permission-gated) + Corbi Grotesk generator (`generate`) |
| SVG tool | `svg/bin/svg-tool.mjs` | [Inkscape](https://gitlab.com/inkscape/inkscape) wrapper (downloads: https://inkscape.org/): check/install (permission-gated), PNG export, plain-SVG optimize, CLI passthrough |
| Motion 3D | `motion/bin/mesh-tool.mjs` | 3D design: op-graph models → GLB/OBJ/STL/mesh JSON + software-rendered PNG (2x SSAA, shadow map) + turntable GIF (`docs/showcase/assets/models/`) |
| Motion anim | `motion/bin/anim-tool.mjs` | Animation: keyframe scenes (30 easings incl. spring) → animated SVG (SMIL), GIF, sprite sheet PNG + JSON (`docs/showcase/assets/anim/`) |
| Motion physics | `motion/bin/physics-tool.mjs` | Physics: deterministic 2D impulse solver + install-gated bridges (Rapier, Box2D/planck, MuJoCo) → trajectory JSON, replay SVG/GIF (`docs/showcase/assets/physics/`) |
| Motion viewer | `motion/bin/motion-viewer.mjs` | Self-contained showcase page (`docs/showcase/motion-toolkit.html`) with interactive 3D canvas |
| OpenToonz bridge | `toonz/bin/toonz-tool.mjs` | [OpenToonz](https://github.com/opentoonz/opentoonz) wrapper: check/install (permission-gated), `inspect` TNZ scene XML, `render` via tcomposer, `run`/`gui` passthrough |
| Rename | `rename/bin/rename.mjs` | Rebrand corbi → new name across `.agents/` |

### Binary tools — installs are permission-gated

`tools/browser`, `tools/font`, `tools/svg` and `tools/toonz` shell out to local
binaries (and `tools/motion/bin/physics-tool.mjs install` adds optional engine
bridges). Each has `check` (locate + version, `--strict` fails when unusable)
and `install`. **`install` asks the human first**: without `--yes` it prints
the plan and exits 2 (or prompts on a TTY). Never run `install --yes` without
explicit human approval. Binaries live in each tool's gitignored `.bin/`
(`tools/browser/.bin/`, `tools/font/.bin/`, `tools/svg/.bin/`,
`tools/toonz/.bin/`, `tools/motion/.bin/`) and never need admin rights on
Windows (portable archives).

- `tools/font/bin/font-tool.mjs` — FontForge (https://github.com/fontforge/fontforge)
- `tools/svg/bin/svg-tool.mjs` — Inkscape (https://gitlab.com/inkscape/inkscape, https://inkscape.org/)

## Why (Jakob's Law)

> Users spend most of their time on other sites. This means that users
> prefer your site to work the same way as all the other sites they
> already know. — Jakob Nielsen, via <https://lawsofux.com/jakobs-law/>

The most-starred dashboards are exactly the ones that taught users their
mental models. So the pipeline's synthesis is deliberately simple:

- **Pattern in ≥50% of sampled dashboards → Corbi default** (“adopt”).
- **25–49% → common, strongly prefer.**
- **<25% → deviation; needs a decision record** in
  `.agents/skills/jakobs-law/templates/decision-record.md`.

That turns “well, Grafana does it this way” into a measured frequency
with example repos — the evidence step of the `jakobs-law` skill. The UI
behavior pipeline reuses the same thresholds and adds law URLs from
<https://lawsofux.com/>; offline synthetic samples (`*-offline-sample.*`)
never emit defaults and are never evidence.

## Run — dashboard pipeline (Jakob's Law)

From the repo root:

```sh
node tools/bin/run-pipeline.mjs --limit 10
# Windows shortcut:
tools\run-pipeline.cmd --limit 10
```

Outputs (dated):

```text
tools/reports/YYYY-MM-DD-dashboard-benchmark.md    human report + synthesis
tools/reports/YYYY-MM-DD-dashboard-benchmark.json  machine-readable twin
```

### Options

| Flag | Meaning |
| --- | --- |
| `--limit N` | Repos to analyze (default 10) |
| `--source both\|curated\|discover` | Seed with `config/curated.json`, GitHub search (`config/queries.json`), or both (default). Search failures fall back to curated automatically. |
| `--out DIR` | Report directory (default `tools/reports`) |
| `--offline` | No network: analyze only the synthetic fixture (`fixtures/sample-repo.json`), clearly labeled. For demos/tests, never as evidence. |
| `--no-cache` | Ignore `tools/.cache/github/` and refetch |

### GitHub quota

Unauthenticated limits are ~60 core + 10 search requests/hour per IP.
The pipeline caches repo/tree/manifest responses under
`tools/.cache/github/` (gitignored), so repeat runs are free. For
larger limits, set a token in the environment only:

```sh
# PowerShell (session only, never commit it)
$env:GITHUB_TOKEN = "<your-token>"
```

If search quota is exhausted, discovery errors are recorded in the
report and the curated list still runs.

## Pipeline stages

```text
config/queries.json + config/curated.json
        │
        ▼
lib/discover.mjs ──► lib/github.mjs (search / repo / tree / raw files)
        │
        ▼
lib/analyze-repo.mjs ──► lib/detect-ui.mjs    (stack, charts, layout)
        │                ├─► lib/detect-api.mjs   (REST/GraphQL/…, auth)
        │                └─► lib/detect-org.mjs   (score /100 + breakdown)
        ▼
lib/report.mjs ──► tools/reports/*.md + *.json  (Jakob's Law synthesis)
```

Entry point: `bin/run-pipeline.mjs`.

## Run — UI behavior pipeline (Laws of UX)

From the repo root:

```sh
node tools/bin/run-ui-behavior-pipeline.mjs --limit 10
# Windows shortcut:
tools\run-ui-behavior-pipeline.cmd --limit 10
```

Outputs (dated):

```text
tools/reports/YYYY-MM-DD-ui-behavior-benchmark.md    law-by-law behavior synthesis
tools/reports/YYYY-MM-DD-ui-behavior-benchmark.json  machine-readable twin
tools/reports/YYYY-MM-DD-ui-behavior-offline-sample.*  synthetic mechanics only
```

### Options

| Flag | Meaning |
| --- | --- |
| `--limit N` | Repos to analyze (default 10) |
| `--source both\|curated\|discover` | Same discovery seeds as the dashboard pipeline (default `both`) |
| `--files N` | Max prioritized behavior-relevant source files fetched per repo (default 28) |
| `--out DIR` | Report directory (default `tools/reports`) |
| `--offline` | No network: synthetic fixture (`fixtures/sample-behavior-repo.json`), labeled, zero defaults emitted |
| `--no-cache` | Ignore `tools/.cache/github/` and refetch |

### UI behavior stages

```text
lib/discover.mjs ──► lib/github.mjs (repo / tree / raw source cache)
        │
        ▼
manifest fetch (root + frontend/UI nested package.json) + README
        │
        ▼
lib/detect-behavior.mjs (select prioritized UI source files, noise filter)
        │
        ▼
lib/analyze-behavior.mjs ──► lib/analyze-repo.mjs (base UI/API/org)
        │                    └─► detectBehavior (lib/laws-of-ux.mjs detectors)
        ▼
lib/behavior-report.mjs ──► tools/reports/*-ui-behavior-*.md + *.json
```

- `lib/laws-of-ux.mjs` catalogues all 30 laws with source URLs and audit
  prompts; 42 data-driven detectors cover 24 laws via dependency, path,
  or source-content evidence. Six laws with no honest static-code proxy
  (e.g. Flow, Cognitive Bias, Occam's Razor) are listed in the report as
  **manual-audit gaps** — never given fabricated counts.
- Raw source reads use `raw.githubusercontent.com` and are cached under
  `tools/.cache/github/` (gitignored); they do not use GitHub API core
  quota. Live runs still need quota for repo/tree metadata beyond the
  cache.

## Config

- `config/queries.json` — GitHub search queries (topic/name + star
  floors), merged and de-duplicated, sorted by live stars.
- `config/curated.json` — verified seed repos (Grafana, Metabase,
  Superset, Redash, Kibana, react-admin, Refine, Appsmith, Budibase,
  ToolJet, vue-element-admin, AdminLTE). Stars are fetched live; edit
  this file to add/remove seeds — no code change needed.

## Extending detectors

Each detector is a table plus evidence helpers. To recognize a new
library, add one row:

- UI lib / chart lib: `lib/detect-ui.mjs` (`UI_LIBS`, `CHART_LIBS`)
- API style / auth / realtime: `lib/detect-api.mjs`
- Organization signal: `lib/detect-org.mjs` (award points in the
  relevant area, push a human-readable signal)
- Behavior / Laws of UX: `lib/laws-of-ux.mjs` (`BEHAVIORS` — deps, path
  patterns, content patterns with path scope; every detector must map to
  a valid law slug in `LAWS`)

Then add a case to `tests/analyze.test.mjs` (base) or
`tests/behavior.test.mjs` (behavior) using a synthetic fixture entry —
never a live-network assertion.

## Tests & check

```sh
npm --prefix tools test
npm --prefix tools run check
node tools/bin/run-pipeline.mjs --offline            # labeled dashboard sample
node tools/bin/run-ui-behavior-pipeline.mjs --offline  # labeled behavior sample
```

Requires Node ≥20. No `npm install` needed — there are no dependencies.

## Limitations

- Base pipeline heuristics read tree + manifests + README only. The UI
  behavior pipeline also reads real source files, but only a bounded
  prioritized set (`--files`, default 28) — patterns can exist in files
  not selected, and regex probes can match or miss framework-specific
  idioms. Neither pipeline takes screenshots or tests runtime timing
  (Doherty <400 ms is a runtime property); open the top 2–3 similar live
  demos before finalizing layouts/behavior (the reports say this too).
- Very large monorepos can have truncated GitHub trees (noted per
  repo); detection then leans on root manifests.
- Stars measure exposure as well as quality — which is precisely what
  Jakob's Law cares about (what users have seen most).
