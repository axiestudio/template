# 2026-12-16 — Intake, inventory, research

| Field | Value |
| --- | --- |
| Milestone | M2 started (mermaid skill, layer READMEs); research integrated |
| Spec refs | §6 REQ-1…REQ-7, §8.2 compare/contrast |
| Status after this entry | in-progress |
| Index | [`00-index.md`](00-index.md) |

## Done

- Inventoried the full repo. Found the parallel session's centralized
  layer (kept, integrated, never overwritten): `docs/lint-policy.md`,
  `tools/oxlint/` (5 rules), `.oxlintrc.json`, root `package.json`
  (`npm run check` gate), `tools/check-structure.mjs`, and the
  `ui-behavior` skill + pipeline (`tools/bin/run-ui-behavior-pipeline.mjs`)
  with matching edits in `corbi-ui`/`jakobs-law`.
- Subagent compare/contrast received (Grafana/Superset/Metabase/Redash,
  fetched live): README order, governance minimum, `.github` minimum,
  hygiene baseline adopted; `app/` layout recorded as user-directed
  deviation (0/4 majority) in spec §8.2/§15.
- Created `mermaid` skill (SKILL + syntax checklist + diagram template)
  in-repo per skill-creator: one takeaway, ≤12 nodes, short labels,
  no decoration, captions required.
- Created layer contracts: `app/frontend/README.md`,
  `app/backend/README.md`, `app/domain/README.md`.

## Changed

| Path | Change |
| --- | --- |
| `.agents/skills/mermaid/*` | created |
| `app/frontend/README.md`, `app/backend/README.md`, `app/domain/README.md` | created |
| `docs/2026-12-16-finalize-repo/*` | created (this initiative) |

## Verification

- Inventory listings + subagent report read; mermaid skill load check
  deferred to M5 formal pass.

## Decisions and blockers

- Decisions: see `spec.md` §15.
- Blockers: none. LICENSE choice remains an owner open question.

## Next

- AGENTS.md standing rules; README rewrite; governance/.github/
  hygiene baseline; archive cleanup; full verification gate.
