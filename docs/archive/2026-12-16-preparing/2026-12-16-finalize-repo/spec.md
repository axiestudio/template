# Spec — Finalize repo: rules, cleanup, professional structure, Mermaid skill

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-finalize-repo/` (archived with the other preparing folders at close-out) |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

Finalize the preparing repo into a presentable professional template:
AGENTS.md gains the standing rules (subagents-first, git prohibition,
ultra-organize, no fallbacks/backward-compat, less-words UI copy) and
points at the centralized policy layer found in-repo (lint policy +
oxlint gate + ui-behavior evidence). The staff-engineer test-run
folders under `docs/` are archived intact to
`docs/archive/2026-12-16-preparing/`. A proper anti-slop `mermaid`
skill is added and used in a rewritten root README. App layers are
separated as frontend (presentation) / backend (transport) / domain
(business logic, framework-free). Root governance + hygiene files
follow majority top-repo patterns, with one recorded deviation
(the `app/` layout itself).

## 2. Problem and evidence

- `docs/` top level holds 7 staff-engineer test-run folders — correct
  process, wrong final presentation for a template others will copy.
- No root governance/hygiene files (.github, CONTRIBUTING, etc.);
  README is functional but not professional-template grade.
- Standing rules (subagents, git ban, no fallbacks/compat) exist only
  in chat; the parallel session's centralized lint policy was not yet
  referenced from AGENTS.md/README routing.
- Compare/contrast (subagent research, 2026-12-16, fetched live):
  Grafana/Metabase/Superset/Redash — README order identity→features→
  get-started→docs→contributing→license-last; ≤3 badges beat badge
  walls; in-repo `docs/` present in all; `.github` minimum = workflows
  + issue/PR templates + CODEOWNERS; governance minimum = LICENSE +
  CONTRIBUTING + CODE_OF_CONDUCT + SECURITY; root hygiene baseline =
  `.editorconfig/.gitignore/.gitattributes/.dockerignore/.nvmrc/
  .env.example`; root `AGENTS.md` is now mainstream (all four ship it).

## 3. Goals and non-goals

**Goals**

- AGENTS.md standing rules + routing for ui-behavior/mermaid + tools
  rows for ui-behavior pipeline and lint gate; centralized policy named.
- `docs/` clean: initiative test runs archived intact; only
  `lint-policy.md` + `archive/` remain at top level.
- Professional README (majority order, ≤3 ideas per section, proper
  Mermaid: layer architecture + workflow cascade), governance files,
  `.github/` minimum set, root hygiene baseline.
- `mermaid` skill authored per skill-creator; diagrams follow it.
- `app/frontend|backend|domain` layers with README contracts.

**Non-goals**

- Choosing the project's LICENSE (owner decision — flagged, not fabricated).
- Deleting the parallel session's lint/ui-behavior layer (integrated, kept).
- Product code under `app/` (still preparing; placeholders only).
- Retroactively editing archived initiative folders.

## 4. Users and mental models

Template readers (owner + future contributors/agents). Mental model:
mature OSS root — README as funnel-map, governance files present,
`AGENTS.md` as the agent contract (now mainstream per research).

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| `AGENTS.md` standing rules + routing updates | License selection |
| Root `README.md` rewrite w/ proper Mermaid | App product code |
| `.agents/skills/mermaid/` new skill | Modifying oxlint rules/behavior pipeline logic |
| `app/{frontend,backend,domain}/README.md` | Deleting archived history |
| `.github/`, governance + hygiene baseline files | Dashboard pipeline internals |
| Archive `docs/2026-12-16-*` → `docs/archive/2026-12-16-preparing/`; drop offline-sample reports + browser artifacts | `install.cmd`, `.bin/`, `node_modules` (local/gitignored) |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | AGENTS.md: subagents-first (when harness allows), no git without explicit user allow+command, ultra-organize, no fallbacks/backward-compat, less-words/no-sandwich UI copy | user-stated |
| REQ-2 | Centralized policy found and referenced: `docs/lint-policy.md` + `tools/oxlint/` + `check-structure` + `npm run check` as THE gate | user-stated ("find it") |
| REQ-3 | `docs/` cleaned: test-run folders archived intact, top level presentable | user-stated |
| REQ-4 | Proper professional README + presentable root structure | user-stated |
| REQ-5 | Mermaid skill installed (authored in-repo); README diagrams proper, anti-slop | user-stated |
| REQ-6 | Compare/contrast vs top-starred repos applied to structure/README | user-stated |
| REQ-7 | Frontend / backend / business-logic separation under `app/` | user-stated |

## 7. Non-functional requirements

- No git commands run by agents (rule itself; this session complies).
- One-H1 heading discipline in all touched Markdown.
- Lint gate (`npm run check`) green at close-out; tool test suites green.

## 8. Design

### 8.1 Architecture overview

Three-layer app (deviation, see §15): frontend (presentation) →
backend (transport) → domain (business logic) → persistence ports.
Centralized policy (lint gate) wraps all code; evidence pipelines
(dashboard + ui-behavior) feed skills; browser tool feeds research.

### 8.2 Compare/contrast (top-starred research, 2026-12-16)

| Convention | Grafana | Superset | Metabase/Redash | Corbi |
| --- | --- | --- | --- | --- |
| README order | identity→features→start→docs→license | similar | similar | Adopted (adapted: architecture early, preparing status honest) |
| Badges | 1 | ~14 | ≤3 | None while preparing (no fake proof) |
| Code layout | `pkg/`+`public/`+`packages/` | product-prefixed pkgs | `frontend/`+`src/metabase/` / `client/`+`redash/` | **Deviation:** `app/{frontend,backend,domain}` (user hard constraint) |
| Governance | LICENSE+CONTRIBUTING+CoC+SECURITY… | same set | SECURITY yes; CoC/Contributing scattered | Adopted set minus LICENSE (owner decision pending) |
| `.github` | workflows/templates/CODEOWNERS | +dependabot | +templates | Adopted minimum set |
| Root hygiene | editorconfig/gitignore/… | same | same | Adopted baseline |

### 8.3 File plan

| Path | Purpose |
| --- | --- |
| `AGENTS.md` | standing rules + routing (updated) |
| `README.md` | professional template README w/ 2 Mermaid diagrams |
| `.agents/skills/mermaid/` | new skill (SKILL + syntax ref + template) |
| `app/{frontend,backend,domain}/README.md` | layer contracts |
| `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` | governance minimum |
| `.github/{workflows/ci.yml,ISSUE_TEMPLATE/*,PULL_REQUEST_TEMPLATE.md,CODEOWNERS,dependabot.yml}` | professional minimum set |
| `.editorconfig`, `.gitattributes`, `.dockerignore`, `.nvmrc`, `.env.example` | root hygiene baseline |
| `docs/archive/2026-12-16-preparing/<2026-12-16-*>` | archived test-run initiative folders |

## 9. Interface contracts

- Gate: `npm run check` (structure + lint + lint tests) must pass.
- Cleanup semantics: archive = move intact; regenerable outputs
  (offline samples, artifacts) deleted.

## 10. UI/UX conventions

Docs themselves obey corbi-ui: one H1, ordered H2s, less words,
tables over paragraphs, Mermaid per mermaid skill.

## 11. Milestones

- [x] M1 — AGENTS.md standing rules + centralized policy routing
- [x] M2 — mermaid skill + app layer READMEs
- [x] M3 — Professional README + governance/.github/hygiene baseline
- [x] M4 — Cleanup: archive docs test runs, drop regenerable outputs
- [x] M5 — Verification: npm run check, tool tests, heading/Mermaid counts, final tree

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | AGENTS.md contains all standing rules + centralized policy pointer | grep key phrases | progress verification entry |
| AC-2 | `docs/` top level = `archive/` + `lint-policy.md` only; archived folders intact inside | listing | progress verification entry |
| AC-3 | README has ≥2 proper Mermaid diagrams, exactly one H1; AGENTS.md exactly one H1 | grep counts | progress verification entry |
| AC-4 | `npm run check` + tools/browser/rename test suites pass | command output | progress verification entry |
| AC-5 | mermaid skill loads by ID; app layers exist with contracts | skill load + listing | progress verification entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| No LICENSE file looks unfinished | Template incompleteness | Owner decision flagged in README/spec; everything else shipped. Fabricating a license is worse |
| `app/` layout deviates from all 4 researched repos | "Wrong" by majority | Recorded hard-constraint deviation (user-directed 3-layer separation); simplicity for a fresh template wins |
| Archiving test folders hides staff history from top level | Traceability less visible | Archive preserves everything; README links archive; staff rule updated in practice (archive on finalize) |
| Parallel session still active may clash | Edit conflicts | Inventory-first; integrate, never overwrite their layer |

## 14. Rollout and compatibility

No backward compatibility (per new standing rule): docs restructured
in place; archived folders keep internal links (moved intact).

## 15. Open questions and decision log

**Open questions**

- LICENSE choice (owner; blocks publishing, not template use).
- Brand kit values (unchanged, first UI task).

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Centralized policy = lint-policy.md + oxlint + check-structure + `npm run check`; AGENTS/README point to it, don't restate | Found in-repo (parallel session); single gate beats prose copies | user-stated + evidence |
| 2026-12-16 | Keep `app/{frontend,backend,domain}` despite 0/4 majority for top-level dirs | User hard constraint: separate frontend/backend/business logic; deviation recorded, not disguised | user-stated vs research |
| 2026-12-16 | Test-run folders archived intact, not deleted | History preserved; presentation cleaned | derived |
| 2026-12-16 | Mermaid skill authored in-repo (custom), not downloaded | Custom-skills-only history + skill-creator workflow | derived |
| 2026-12-16 | No LICENSE file fabricated; README flags owner decision | Legal choice belongs to owner | derived |
| 2026-12-16 | No-fallbacks/compat rule applies forward via lint gate; existing tools' documented exception paths (lint ignorePatterns) untouched this pass | Rule + enforcement exist; ripping tool features unasked would exceed scope | derived |

## 16. Definition of done

- [x] Every AC verified with evidence recorded in `progress/`
- [x] All milestones `done-verified` (or `accepted-risk` with a log row)
- [x] Repo tree presentable; README/AGENTS/skills agree
- [x] Closing progress entry written; handoff summary sent to the user
