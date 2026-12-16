# 2026-12-16 — intake and spec

| Field | Value |
| --- | --- |
| Milestone | M1 — staff-engineer folder, spec, progress board |
| Spec refs | §1–§16, REQ-1…9 |
| Status after this entry | in-progress |
| Index | [`00-index.md`](00-index.md) |

## Done

- Captured the user's verbatim request in `../request.md`.
- Verified the Laws of UX catalog from https://lawsofux.com/llms.txt and per-page Markdown (`Accept: text/markdown`): 30 laws, titles, definitions, sources. Confirmed Prägnanz lives at `https://lawsofux.com/law-of-pr%C3%A4gnanz/`.
- Inspected existing pipeline architecture (`discover` → `github` → `analyze-repo` → `report`), config, fixture, tests, and the existing `jakobs-law` / `corbi-ui` skills.
- Wrote `../spec.md` with requirements, architecture, milestones, acceptance criteria, risks, and decision log.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-ui-behavior-pipeline/request.md` | created — verbatim request + stated constraints |
| `docs/2026-12-16-ui-behavior-pipeline/spec.md` | created — implementation-ready spec |
| `docs/2026-12-16-ui-behavior-pipeline/progress/00-index.md` | created — milestone board |
| `docs/2026-12-16-ui-behavior-pipeline/progress/2026-12-16-intake-and-spec.md` | created — this entry |

## Verification

```text
node tools/... laws-of-ux fetch -> 30 entries (29 via /<slug>/, Prägnanz via /law-of-pr%C3%A4gnanz/)
Existing cache: repo/tree/manifests for grafana/grafana, metabase/metabase, apache/superset
Existing tests baseline: 4 test files / analyze.test.mjs green (previous session)
```

## Decisions and blockers

- Decisions: pipeline/skill named `ui-behavior`; static code-proxy detection over real source files + deps/paths; synthetic-only runs emit no defaults (spec §15).
- Blockers: none. Note: live run beyond the 3 cached repos needs API quota or `GITHUB_TOKEN`.

## Next

- M2 — implement `tools/lib/laws-of-ux.mjs`, `detect-behavior.mjs`, `analyze-behavior.mjs`, `behavior-report.mjs`, runner, fixture, tests.
