# Corbi

A dashboard application in preparation — workflow, skills, and tooling are ready; the product is scaffolded next. This repository also serves as the reusable template for future projects.

**Status:** preparing. Fresh-template bootstrap and graduation rules live in `AGENTS.md`.

## Architecture

Three layers, strictly separated: presentation owns the screen, transport owns the API boundary, domain owns the business logic.

```mermaid
flowchart LR
  subgraph FE["Frontend - presentation"]
    UI["Pages and components"]
  end
  subgraph BE["Backend - transport"]
    API["HTTP API"]
  end
  subgraph DOM["Domain - business logic"]
    SVC["Services and rules"]
  end
  UI --> API --> SVC
```

The `app/` three-layer split is a deliberate Corbi deviation from the top-repo norm (top-level frontend + named backend package) — chosen so business logic stays framework-free and testable.

## Repository layout

| Path | Contents |
| --- | --- |
| `app/frontend/` | Presentation only (layer contract in its README) |
| `app/backend/` | API transport only |
| `app/domain/` | Business logic core, framework-free |
| `.agents/skills/` | Custom skills (see Skills) |
| `tools/` | Research pipelines, browser / font / SVG tools, rename tool, lint plugin |
| `docs/` | Lint policy, brand kit (pending), archived initiatives |
| `.github/` | CI workflow, templates, ownership |

## Workflow

Every request cascades the same way — spec before code, evidence before "done".

```mermaid
flowchart TD
  REQ["User request"] --> SPEC["Staff-engineer spec"]
  SPEC --> RES["Research: pipelines, browser, brand gate"]
  RES --> BUILD["Build by milestone"]
  BUILD --> VER["Verify: npm run check"]
  VER --> DONE["Progress: done-verified"]
```

Standing rules (subagents first, no git without an explicit user command, no fallbacks or backward compatibility, ultra-organized) are in `AGENTS.md`.

UI/UX rules share one evidence gate: ≥50% live adoption = measured default, 25–49% = common with a stated trade-off, <25% or unmeasured = deviation with a decision record, Corbi hard constraints = stated reason. Every rule cites a live report row (and law URL for Laws of UX) or a dated demo; offline synthetic samples are never evidence.

## Skills

Custom skills only — nothing installed.

| Skill | Job |
| --- | --- |
| `staff-engineer` | Request → `docs/<date>-<focus>/` (verbatim request, spec, progress) |
| `skill-creator` | Authoring new skills |
| `jakobs-law` | Copy mental models users already know |
| `ui-behavior` | Laws of UX behavior, evidence-classed |
| `corbi-ui` | Brand kit, heading law, anti-slop layout |
| `mermaid` | Proper, low-slop diagrams in Markdown |

## Tools

| Tool | Job |
| --- | --- |
| Dashboard pipeline | Top-starred UI/API/org patterns → `tools/reports/` |
| UI-behavior pipeline | Laws of UX behavior frequencies → `tools/reports/` |
| Lint gate | `docs/lint-policy.md` enforced by oxlint; `npm run check` |
| `tools/browser/` | agent-browser: Obscura headless, Chrome headed/headless |
| `tools/font/` | Font creator — [FontForge](https://github.com/fontforge/fontforge) wrapper + typeface generator |
| `tools/svg/` | SVG tool — [Inkscape](https://gitlab.com/inkscape/inkscape) wrapper (downloads: https://inkscape.org/) |
| `tools/rename/` | Rebrand `corbi` → new name across `.agents/` |

`tools/browser`, `tools/font` and `tools/svg` install their binaries with
`install`, which **asks the human first** (`--yes` only after the human
agrees); binaries land in each tool's gitignored `.bin/`, never system-wide.

## Get started

```sh
npm run check                                   # structure + lint + lint tests
node tools/bin/run-pipeline.mjs --limit 10      # dashboard evidence
node tools/bin/run-ui-behavior-pipeline.mjs --limit 10
npm --prefix tools/browser install              # browser tool (one-time)
node tools/browser/bin/corbi-browser.mjs check --strict
node tools/browser/bin/corbi-browser.mjs snapshot https://example.com
node tools/font/bin/font-tool.mjs check --strict   # FontForge + typeface generator
node tools/svg/bin/svg-tool.mjs check --strict     # Inkscape SVG tool
```

## Documentation

- Engineering policy (lint rules, UI library): `docs/lint-policy.md`
- Agent instructions and cascading prompt: `AGENTS.md`
- Brand kit: created at first UI task (`docs/brand/brand-kit.md`, intake in `corbi-ui` skill)
- Past initiatives: `docs/archive/2026-12-16-preparing/`

## Contributing

See `CONTRIBUTING.md`. Short version: spec first, `npm run check` green, evidence in progress entries.

## Security

See `SECURITY.md` for reporting.

## License

Not yet chosen — the owner selects a license before publishing. No license file is shipped until then.
