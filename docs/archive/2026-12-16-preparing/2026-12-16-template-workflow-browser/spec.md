# Spec — Template workflow docs + browser tool

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-template-workflow-browser/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

Two deliverables while the repo is still preparing: (1) root
`README.md` + `AGENTS.md` documenting the proper workflow as a
cascading prompt — AGENTS.md routes agents to the staff-engineer
skill, whose intake asks the founding (brand) questions only while
the repo is fresh, with that block explicitly removable at
graduation; (2) a new `tools/browser/` tool wrapping Vercel
agent-browser 0.45.1 with strict modes: headless = Obscura, headed =
Chrome.

## 2. Problem and evidence

No root README/AGENTS.md existed, so the workflow (skills cascade,
fresh-template intent, tool usage) lived only in chat. No browser
tooling existed for the `corbi-ui`/`jakobs-law` research steps
(opening live demos). Upstream facts verified live 2026-12-16:
agent-browser 0.45.1 on npm; `--engine obscura` spawns `obscura serve`
over CDP; `--headed` + `--executable-path` drives system Chrome;
Obscura v0.2.9 ships `obscura-x86_64-windows.zip`; Obscura adapter
rejects proxy-bypass env (found live — see progress).

## 3. Goals and non-goals

**Goals**

- README: status (preparing/template), workflow/cascade, repo map,
  skills/tools tables, commands, fresh→graduation rules, reuse steps.
- AGENTS.md: cascading prompt (AGENTS → staff-engineer → corbi-ui
  brand gate / jakobs-law / tools), skill routing, removable
  FRESH-REPO BOOTSTRAP block with concrete fresh criteria + graduation
  checklist.
- tools/browser: doctor (`check [--strict]`), one-shot snapshot/text/
  outline/screenshot/pdf, interactive `run --` passthrough, `close`;
  strict mode mapping (no silent fallback); unit tests; live-verified
  in both modes on this machine.

**Non-goals**

- Building the app or brand-kit values (still preparing).
- Installing agent-browser's own skills (`skills add`) — CLI only,
  per owner's custom-skills-only rule.
- Modifying the dashboard pipeline or existing skills.

## 4. Users and mental models

The owner (template author) and future agents/humans reusing the
template. Mental models: README as map, AGENTS.md as the agent's
first-read contract (the now-standard agent-browser AGENTS.md pattern
re-layered with Corbi's cascade).

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| Root `README.md`, root `AGENTS.md` | Product code under `app/` |
| `tools/browser/` (bin, lib, tests, README, shim, pinned dep) | Obscura source build; Docker image publishing |
| Local binaries: agent-browser via npm install; obscura.exe in gitignored `.bin/` | Committing binaries/node_modules |
| Staff-engineer folder for this initiative | Filling brand-kit values |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Root README documents status (preparing/template), workflow cascade, repo/skills/tools maps, commands, fresh graduation + template reuse | user-stated |
| REQ-2 | Root AGENTS.md states the cascading prompt: staff-engineer skill first for substantive work | user-stated |
| REQ-3 | Fresh-only bootstrap in AGENTS.md: while fresh, staff-engineer intake asks the brand question (corbi-ui Step 0); block removable at graduation with explicit criteria/checklist | user-stated |
| REQ-4 | New tool at root `tools/browser/` using Vercel agent-browser | user-stated |
| REQ-5 | `--mode headless` uses Obscura; `--mode headed` uses Chrome; strict, no silent fallback | user-stated |
| REQ-6 | Setup discoverable: doctor reports/fixes guidance for agent-browser, Obscura (binary/CDP/Docker), Chrome | derived |

## 7. Non-functional requirements

- Node ≥20; only dependency is pinned `agent-browser@0.45.1` inside
  `tools/browser/` (node_modules gitignored). Dashboard pipeline
  remains dependency-free and untouched.
- Windows-first (owner machine), cross-platform paths/lookup in lib.
- Root docs themselves follow corbi-ui heading law (one H1 each).

## 8. Design

### 8.1 Architecture overview

Cascade: AGENTS.md (routing + fresh block) → staff-engineer folder →
research (pipeline numbers, browser-tool page evidence) → spec →
milestones. Browser tool: pure `lib/modes.mjs` resolution
(agent-browser node-script entry preferred over .cmd shims; Chrome by
well-known paths/PATH; Obscura by CDP-env > env path > `.bin/` > PATH)
+ thin CLI spawning agent-browser sequences with auto-close.

### 8.2 File and folder plan

| Path | Purpose |
| --- | --- |
| `README.md` | Human workflow/template map |
| `AGENTS.md` | Agent cascade + removable fresh bootstrap |
| `tools/browser/bin/corbi-browser.mjs` | CLI (check/snapshot/text/outline/screenshot/pdf/close/run) |
| `tools/browser/lib/modes.mjs` | Pure resolution + launch args/env (incl. Obscura NO_PROXY strip) |
| `tools/browser/tests/modes.test.mjs` | Unit tests (injected IO) |
| `tools/browser/package.json` | Pins agent-browser 0.45.1 |
| `tools/browser/README.md` | Setup (npm, Obscura binary/Docker, Chrome), usage, limits |
| `tools/browser/corbi-browser.cmd`, `.gitignore` | Windows shim; ignores node_modules/.bin/artifacts |

### 8.3 Key decisions

See §15.

## 9. Interface contracts

- CLI: `node tools/browser/bin/corbi-browser.mjs <command>` (see HELP);
  exit codes propagate agent-browser failures; `--dry-run` prints plans.
- Env: `OBSCURA_CDP_URL`, `OBSCURA_PATH`/`OBSCURA_BIN`, `CHROME_PATH`.
- Fresh block delimiters in AGENTS.md: `## FRESH-REPO BOOTSTRAP …`
  through `<!-- END FRESH-REPO BOOTSTRAP -->` = the removable unit.

## 10. UI/UX conventions

Root docs obey corbi-ui: single H1, H2 sections, no report-sandwich.
Browser screenshots of demos feed corbi-ui compare/contrast tables.

## 11. Milestones

- [x] M1 — Root README + AGENTS.md (cascade + fresh block)
- [x] M2 — tools/browser tool (modes, CLI, tests, README) + local setup
- [x] M3 — Verification: unit tests both tools, doctor strict, live headless+headed runs, heading check

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | `check --strict` passes: agent-browser + Obscura + Chrome READY | doctor run output | progress verification entry |
| AC-2 | Headless Obscura snapshot + screenshot of example.com succeed | live runs; PNG exists with size | progress verification entry |
| AC-3 | Headed Chrome snapshot succeeds | live run output | progress verification entry |
| AC-4 | Unit tests pass (browser modes; dashboard pipeline unregressed) | `npm --prefix tools/browser test`, `npm --prefix tools test` | progress verification entry |
| AC-5 | README/AGENTS.md each have exactly one H1; fresh block present + removable-unit marked | heading grep | progress verification entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| Obscura adapter rejects `NO_PROXY` env (found live) | Every headless launch fails on dev machines | Wrapper strips bypass vars for Obscura launches (+ test); documented |
| Screenshot to non-existent dir fails (found live) | First-run UX failure | Wrapper mkdirs output dir; documented |
| Fresh block overstays its welcome | Agents keep asking founding questions post-bootstrap | Concrete fresh criteria + graduation checklist in AGENTS.md/README |
| agent-browser/Obscura still evolving (Obscura experimental) | Fidelity gaps vs Chrome | Pinned agent-browser version; headed Chrome path for fidelity; README limitations |

## 14. Rollout and compatibility

Additive only. No existing files changed except this folder; pipeline
and skills untouched. Binaries (node_modules, `.bin/obscura.exe`) are
gitignored locals.

## 15. Open questions and decision log

**Open questions**

- None blocking. (Brand values still pending first UI task.)

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Cascade lives in AGENTS.md; `staff-engineer` is step 3, fresh block precedes it conditionally | User's "starting prompt / cascading prompt" intent | user-stated |
| 2026-12-16 | Fresh criteria = empty app dirs + no brand kit + README "preparing"; graduation deletes the delimited section | Objective, checkable trigger for removal | derived |
| 2026-12-16 | Strict modes, no fallback; pin agent-browser 0.45.1; CLI only (no upstream skills) | User's explicit mode mapping + custom-skills-only rule | user-stated + evidence |
| 2026-12-16 | Obscura installed locally into gitignored `tools/browser/.bin/` from official v0.2.9 Windows zip | Reproducible setup on this machine; doctor-verified | evidence |

## 16. Definition of done

- [x] Every AC verified with evidence recorded in `progress/`
- [x] All milestones `done-verified` (or `accepted-risk` with a log row)
- [x] Docs, tool, and this spec agree with each other
- [x] Closing progress entry written; handoff summary sent to the user
