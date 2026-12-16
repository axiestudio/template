# Spec — Corbi UI skill (Jakob's Law, UI refinement)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-corbi-ui-skill/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

Create `.agents/skills/corbi-ui/` — the UI refinement of Jakob's Law.
It gates all Corbi UI work on a proper brand kit (logo, color roles,
fonts via Fontshare; ask the user when missing), bans the
H2→H1→H2 "whiteboard/report" heading slop with a strict one-H1
outline discipline, and mandates compare/contrast research against
top-starred open-source dashboards (UI + API) via the `tools/`
pipeline before any surface is designed. `jakobs-law` gains a pointer
delegating visual work to this skill instead of duplicating rules.

## 2. Problem and evidence

Observed by the user: agents produce pages with stacked H2 banners,
a mid-page H1, H2 again at the bottom, and report/whiteboard prose —
AI slop that breaks scanning and screen-reader navigation. Colors and
fonts are currently invented per-component because no brand kit
exists. Evidence: user statement in `request.md`; no `docs/brand/`
kit and no frontend scaffold exist yet in the repo (verified by
listing), so the gate must be procedural (ask/record), not just
"read the kit".

## 3. Goals and non-goals

**Goals**

- Brand-kit gate: logo/color/fonts asked for or explicitly authorized,
  recorded in `docs/brand/brand-kit.md` (template provided).
- Heading law: one H1 per view, ordered H1→H2→H3 outline, no skips,
  no sandwich, element-by-outline (size via type tokens).
- Anti-slop layout law: app shell + tasks/data/controls; no hero
  prose, banner stacks, or report voice in product UI.
- Research law: pipeline run + top demos + compare/contrast table
  (UI and API) before designing; ≥50% patterns are defaults.

**Non-goals**

- Creating the actual Corbi brand kit values now (that requires the
  user's logo/colors/fonts — Step 0 asks; template + intake script
  are the deliverable).
- Building any UI screens or frontend scaffold.
- Rewriting `jakobs-law` content beyond the delegation pointer.

## 4. Users and mental models

Product users (Jakob: dashboard conventions from Grafana/Metabase/
Superset…) and future agents (one unambiguous hierarchy + brand
discipline instead of per-generation taste). Fontshare specifics were
verified live: `api.fontshare.com/v2/css?f[]=satoshi@400,500,700`
resolves — skill requires verifying slug/weights/terms at selection
time rather than hardcoding families.

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| `corbi-ui` skill: SKILL.md + 3 references + 2 templates | Filling brand-kit values (needs user input) |
| Pointer edit in `jakobs-law/SKILL.md` | New screens/components |
| This staff-engineer folder (request/spec/progress) | Changes to `tools/` pipeline code |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Skill ID `corbi-ui` at `.agents/skills/corbi-ui/SKILL.md`, discoverable description | user-stated ("create this skill as corbi ui skill md") |
| REQ-2 | Brand-kit gate: check `docs/brand/brand-kit.md`; if logo/color/fonts missing, ask user (questionnaire); agent-chosen values only with authorization, recorded as provisional | user-stated |
| REQ-3 | Fonts via Fontshare workflow (verify slug/weights/terms, record CSS2 URL + delivery) | user-stated (fontshare.com) |
| REQ-4 | Color-by-role rules + AA contrast + chart palette discipline | user-stated ("color pattern = proper brand kit"), derived detail |
| REQ-5 | Heading law: one H1/view, no H2→H1→H2, no skips, TOC test, element-by-outline | user-stated (most important) |
| REQ-6 | Anti-whiteboard/report layout rules (app shell, terse UI copy) | user-stated ("write like its a whiteboard making our ui ai slop") |
| REQ-7 | Mandatory compare/contrast research: pipeline + demos, UI and API tables, ≥50% default rule | user-stated |
| REQ-8 | `jakobs-law` delegates visual/brand/typography work to `corbi-ui` | derived (refinement linkage, no duplication) |

## 7. Non-functional requirements

- Markdown only, zero dependencies; follows `skill-creator` layout
  (ID = directory, relative template/reference paths).
- No unverified factual claims: Fontshare API example verified live
  2026-12-16; license terms explicitly "verify at selection time".

## 8. Design

### 8.1 Architecture overview

`corbi-ui` layers on `jakobs-law`: jakobs-law = which mental model;
corbi-ui = brand tokens + type/heading discipline + research tables.
Four steps: 0 brand gate → 1 compare/contrast research → 2 tokens →
3 heading/layout law → 4 audit checklist.

### 8.2 File and folder plan

| Path | Purpose |
| --- | --- |
| `.agents/skills/corbi-ui/SKILL.md` | Non-negotiables + Steps 0–4 + audit checklist |
| `.agents/skills/corbi-ui/references/brand-kit.md` | Intake questionnaire, kit contents, color/font/token rules, Fontshare workflow |
| `.agents/skills/corbi-ui/references/typography-hierarchy.md` | Heading rules, TOC test, banned vs good outlines |
| `.agents/skills/corbi-ui/references/research-compare.md` | Pipeline→demos→UI/API compare tables, worked example |
| `.agents/skills/corbi-ui/templates/brand-kit.md` | Brand-kit skeleton with TBD slots → `docs/brand/brand-kit.md` |
| `.agents/skills/corbi-ui/templates/compare-contrast.md` | Per-surface UI+API comparison table + heading outline |
| `.agents/skills/jakobs-law/SKILL.md` | Pointer edit only (delegation to corbi-ui) |
| `docs/2026-12-16-corbi-ui-skill/…` | This initiative's request/spec/progress |

### 8.3 Key decisions

See §15.

## 9. Interface contracts

- Load: `skill` tool ID `corbi-ui` / `@corbi-ui`.
- Brand kit: `docs/brand/brand-kit.md` (created from template when the
  first UI task runs Step 0 — deliberately not created empty now).
- Research output: `tools/reports/*-dashboard-benchmark.md` +
  per-surface compare table.

## 10. UI/UX conventions

This spec *is* the convention source: one-H1 outline, color-by-role,
Fontshare type pairing, shell-first layout. Details in references.

## 11. Milestones

- [x] M1 — corbi-ui skill + references + templates written (REQ-1…7)
- [x] M2 — jakobs-law delegation pointer (REQ-8)
- [x] M3 — Verification: corbi-ui loads by ID; pointer present; tree exact

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | `corbi-ui` loads by ID with all references/templates listed | `skill` tool load | progress verification entry |
| AC-2 | SKILL.md contains brand gate, ask-for-logo/color/fonts, Fontshare, heading law (no H2-H1-H2), research mandate | grep for key phrases | progress verification entry |
| AC-3 | `jakobs-law/SKILL.md` points UI/brand work to `corbi-ui` | grep for `corbi-ui` | progress verification entry |
| AC-4 | No screens/brand values invented; no `docs/brand/` fabricated | file listing | progress verification entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| Brand gate blocks first screen until user answers | Frontend work waits on logo/colors/fonts | Provisional-kit path recorded in skill; questionnaire is 4 questions, cheap |
| Heading rules feel strict for marketing pages | Auth/landing pages need display type | `display` style token covers hero titles; still one H1 — strictness is the point |
| Fontshare slug/weight guesses break CSS | Broken font load | Live-verified API pattern + "verify at selection" rule; Satoshi example proven |

## 14. Rollout and compatibility

Additive. `jakobs-law` pointer is backward-compatible (no behavior
removed). No existing UI exists to migrate.

## 15. Open questions and decision log

**Open questions**

- Brand values themselves (logo files, hexes, font picks) — asked at
  first UI task via Step 0; not blocking this skill.

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | New skill `corbi-ui` rather than rewriting `jakobs-law` | User: "create this skill as corbi ui skill md"; jakobs-law stays the mental-model law, corbi-ui owns visuals | user-stated |
| 2026-12-16 | Brand kit template ships in skill; actual kit deferred to first UI task | Creating an empty/TBD `docs/brand/` now would fabricate authority; gate + questionnaire is the deliverable | derived |
| 2026-12-16 | Fontshare workflow uses live API verification, one proven example (Satoshi) | Avoids hardcoding unverified families/terms | evidence (2026-12-16 API fetch) |

## 16. Definition of done

- [x] Every AC verified with evidence recorded in `progress/`
- [x] All milestones `done-verified` (or `accepted-risk` with a log row)
- [x] Skill, references, templates, and this spec agree with each other
- [x] Closing progress entry written; handoff summary sent to the user
