# 2026-12-16 — Intake and spec

| Field | Value |
| --- | --- |
| Milestone | M1 + M2 — skill authored; dogfood folder created |
| Spec refs | §6 REQ-1…REQ-7, §8.2 file plan |
| Status after this entry | in-progress (verification pending, M3) |
| Index | [`00-index.md`](00-index.md) |

## Done

- Intake: classified the prompt as `skill`; derived date `2026-12-16`
  and focus slug `staff-engineer-skill` from the request topic.
- Created initiative folder `docs/2026-12-16-staff-engineer-skill/`
  with `request.md` (prompt verbatim), `spec.md` (filled from the
  skill's own template), and `progress/00-index.md`.
- Authored `.agents/skills/staff-engineer/SKILL.md` (folder contract,
  8-step workflow, hard rules, checklist) plus four templates:
  `templates/request.md`, `templates/spec.md`,
  `templates/progress-index.md`, `templates/progress-entry.md`.

## Changed

| Path | Change |
| --- | --- |
| `.agents/skills/staff-engineer/SKILL.md` | created |
| `.agents/skills/staff-engineer/templates/*.md` (4 files) | created |
| `docs/2026-12-16-staff-engineer-skill/request.md` | created, prompt verbatim |
| `docs/2026-12-16-staff-engineer-skill/spec.md` | created (this initiative's spec) |
| `docs/2026-12-16-staff-engineer-skill/progress/00-index.md` | created |
| `docs/2026-12-16-staff-engineer-skill/progress/2026-12-16-intake-and-spec.md` | created (this entry) |

## Verification

- Date confirmed via `Get-Date -Format "yyyy-MM-dd"` → `2026-12-16`.
- Skill-load check and folder-tree listing are M3 — deliberately not
  claimed here; they are recorded in the verification entry.

## Decisions and blockers

- Decisions: see `spec.md` §15 (skill ID, progress = index + dated
  entries, templates inside the skill, dogfooding this folder).
- Blockers: none.

## Next

- M3: load skill `staff-engineer` by ID; list the initiative tree;
  append verification/close-out entry; flip board to `done-verified`.
