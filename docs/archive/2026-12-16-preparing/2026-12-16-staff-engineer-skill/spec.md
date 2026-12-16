# Spec — Senior Staff Engineer skill

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-staff-engineer-skill/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

Create a project skill (`.agents/skills/staff-engineer/`, ID
`staff-engineer`) that makes any future agent act as the accountable
senior staff engineer for a user request: it opens a dated initiative
folder under root `docs/`, records the user's prompt verbatim in
`request.md`, writes a detailed implementation-ready `spec.md` before
any implementation, and tracks delivery in a `progress/` subfolder
(index + dated, evidence-backed entries). This folder is the first live
instance, created by following the skill itself.

## 2. Problem and evidence

Requests currently live only in chat. Once a session ends there is no
durable record of what was asked, what was decided, or what was
verified — the next engineer (human or agent) must reconstruct intent.
Prior evidence in this repo: `skill-creator` and `jakobs-law` were
created ad hoc with no per-request spec/progress folder, so their
rationale exists only in chat and in the skill text itself.

## 3. Goals and non-goals

**Goals**

- One reusable behavior: request → dated `docs/` folder → spec →
  milestone-tracked, verified delivery.
- Verbatim preservation of the user's prompt (`request.md`).
- Implementation-ready specs (REQ/AC IDs, file plan, decision log).
- Append-only progress history with evidence links.

**Non-goals**

- Replacing `skill-creator` (how to author skills) or `jakobs-law`
  (familiar-pattern evidence) — the staff skill references both.
- Automating folder creation with a script/tool in this first version;
  the skill is prose + templates, executed by the agent.
- Applying the full folder ceremony to trivial chat (questions, status
  checks) that carry no deliverable — proportionality rule in the skill.

## 4. Users and mental models

The user (project owner) and future agents. Mental model: a staff
engineer's initiative folder in a design-doc culture — one folder per
initiative, one spec, a request of record, and a progress trail. Naming
(`request.md`, `spec.md`, `progress/00-index.md`) deliberately uses the
words engineers already reach for.

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| `staff-engineer` skill with workflow + hard rules | Code changes to `app/` or `tools/` |
| Four templates: request, spec, progress index, progress entry | A CLI/generator script for initiative folders |
| This dogfood folder: request + spec + progress | Migrating past work (`jakobs-law`, pipeline) into folders retroactively |
| Verification: skill loads by ID; folder tree matches contract | Renaming/modifying the user's earlier skills |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Skill ID `staff-engineer` in `.agents/skills/staff-engineer/SKILL.md` with frontmatter `name` + discoverable `description` | user-stated (new skill, staff engineer persona) |
| REQ-2 | Skill mandates folder `docs/<YYYY-MM-DD>-<focus>/` at repo root | user-stated |
| REQ-3 | `request.md` in that folder holds the user prompt verbatim | user-stated ("one dedicated md file for the user request or prompt") |
| REQ-4 | `spec.md` in that folder is detailed and implementation-ready | user-stated ("spec md = detail") |
| REQ-5 | `progress/` sub-subfolder in that folder is dedicated to progress tracking | user-stated ("dedicated sub sub folder for progress") |
| REQ-6 | Templates for request/spec/progress-index/progress-entry ship inside the skill | derived (assumption: repeatability needs fill-in skeletons) |
| REQ-7 | Collision/reuse and append-only history rules defined | derived (assumption: prevents silent overwrite of records) |

## 7. Non-functional requirements

- Zero new dependencies; Markdown only.
- Discovery-compliant skill layout per `skill-creator` (directory form,
  kebab-case ID matching the folder, relative template paths).
- Proportional rigor: same skeleton for small requests, less depth —
  stated explicitly so the skill is usable, not ceremonial.

## 8. Design

### 8.1 Architecture overview

The skill is a behavior contract, not code: Persona (accountable staff
engineer) → Folder contract → Templates → 8-step workflow
(intake → request.md → spec.md → milestone board → first entry →
milestone execution with evidence → append-only updates → close-out).

### 8.2 File and folder plan

| Path | Purpose |
| --- | --- |
| `.agents/skills/staff-engineer/SKILL.md` | Persona, folder contract, workflow, hard rules, checklist |
| `.agents/skills/staff-engineer/templates/request.md` | Verbatim-request file skeleton |
| `.agents/skills/staff-engineer/templates/spec.md` | Detailed spec skeleton (16 sections) |
| `.agents/skills/staff-engineer/templates/progress-index.md` | Milestone board skeleton → `progress/00-index.md` |
| `.agents/skills/staff-engineer/templates/progress-entry.md` | Dated entry skeleton |
| `docs/2026-12-16-staff-engineer-skill/request.md` | This request, verbatim (dogfood instance) |
| `docs/2026-12-16-staff-engineer-skill/spec.md` | This spec |
| `docs/2026-12-16-staff-engineer-skill/progress/00-index.md` | Milestone board for this work |
| `docs/2026-12-16-staff-engineer-skill/progress/<date>-<slug>.md` | Dated entries (intake, then verification/close-out) |

### 8.3 Key decisions

See decision log (§15). Load-bearing: ID `staff-engineer` (not
`senior-staff-engineer`) for brevity while `name` carries the senior
title; progress = index + dated entries (board + history); templates
live inside the skill so any repo agent can copy them.

## 9. Interface contracts

- **Skill load:** `skill` tool with ID `staff-engineer`; `@staff-engineer`
  in a prompt.
- **Folder interface (consumed by humans/agents):**
  `docs/<YYYY-MM-DD>-<focus>/{request.md, spec.md, progress/00-index.md}`.
- **Status vocabulary:** `not-started`, `in-progress`, `blocked`,
  `done-verified`, `accepted-risk` — used identically in skill,
  templates, and this spec.

## 10. UI/UX conventions

N/A — no user-facing UI. Folder/file naming itself follows familiar
conventions (`request.md`, `spec.md`, `progress/`).

## 11. Milestones

- [x] M1 — Skill authored (`SKILL.md` + 4 templates) per REQ-1…REQ-7
- [x] M2 — Dogfood folder created (`request.md` verbatim, this `spec.md`)
- [x] M3 — Verification: skill loads by ID; tree matches folder contract

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | Skill exists at `.agents/skills/staff-engineer/SKILL.md`, valid frontmatter, ID matches directory | `skill` tool load of `staff-engineer` succeeds | progress verification entry |
| AC-2 | Initiative folder matches contract exactly (request.md, spec.md, progress/00-index.md + entries) | Recursive file listing of `docs/2026-12-16-staff-engineer-skill/` | progress verification entry |
| AC-3 | `request.md` contains the user's prompt verbatim | Visual/diff check of the blockquote against the prompt; listing printed in entry | progress verification entry |
| AC-4 | No other skills created/modified; no app/tools code touched | File listing scoped to `.agents/` + `docs/` | progress verification entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| Ceremony heavier than small requests warrant | Skill ignored in practice | Proportionality rule: same skeleton, depth scales; trivial chats exempt (non-goal) |
| Verbatim block accidentally paraphrased | Record of truth corrupted | Hard rule in skill + template warning; dogfood instance checked in M3 |
| Progress folder becomes stale after creation | Board lies | `done-verified` requires evidence link; index updated in same step as milestone completion |

## 14. Rollout and compatibility

None required. Additive files only; existing skills untouched.

## 15. Open questions and decision log

**Open questions**

- None blocking. (Future: a `tools/` generator script for initiative
  folders — deliberately out of scope for v1.)

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Skill ID `staff-engineer`, display name "Senior Staff Engineer" | Short, conventional ID; title carries seniority | derived |
| 2026-12-16 | `progress/` = `00-index.md` board + dated entry files | Board answers "where are we", entries answer "how did we get here"; append-only preserves history | derived |
| 2026-12-16 | Templates ship inside the skill (`templates/`) | Skill-creator's private-base-directory pattern; reusable in any repo | derived |
| 2026-12-16 | Dogfood: this request gets its own folder | Proves the contract end-to-end (REQ-2…REQ-5) | derived |

## 16. Definition of done

- [x] Every AC verified with evidence recorded in `progress/`
- [x] All milestones `done-verified` (or `accepted-risk` with a log row)
- [x] Skill, templates, and this spec agree with each other
- [x] Closing progress entry written; handoff summary sent to the user
