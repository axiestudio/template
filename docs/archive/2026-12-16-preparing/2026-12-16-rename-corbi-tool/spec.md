# Spec — Rename tool (rebrand Corbi across .agents/)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-rename-corbi-tool/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

New `tools/rename/` tool that rebrands `corbi` to a new project name
across `.agents/`: all case variants (corbi/Corbi/CORBI) as whole
words, hyphenated slug segments (corbi-ui → <new>-ui), file names, and
directory names. Dry-run by default (`--yes` applies), reversible by
swapping `--from`/`--to`. Proven by a live round-trip on this repo:
corbi → testapp (harness registered `testapp-ui`, `corbi-ui` gone,
zero `corbi` hits in `.agents/`) → corbi (restored, zero `testapp`
hits, `corbi-ui` loads again).

## 2. Problem and evidence

Template reuse needs the identity surface rebranded: skill IDs are
directory names, frontmatter `name:` values, and cross-references
between skills (`jakobs-law` → `corbi-ui`, session name
`corbi-browser`). Hand-renaming is error-prone and easy to miss spots.
Current state measured by the tool's own dry-run: 9 files, 35
replacements, 1 directory (`corbi-ui`).

## 3. Goals and non-goals

**Goals**

- `tools/rename/` CLI: `--to` required, `--from`/`--root` defaults
  (corbi / repo `.agents/`), dry-run default, `--yes` applies.
- Content + path renames (files and directories, deepest first,
  refuse overwrite), text-file allowlist, word-boundary safety.
- Live round-trip proof in both directions with zero leftovers.

**Non-goals**

- Renaming outside `.agents/` by default (wider `--root` is opt-in;
  docs/tools prose needs human review).
- Semantic rewriting (sentences around the name are mechanically
  renamed; dry-run plan is the review surface).
- Renaming the tool's own pending skill mid-flight beyond `.agents/`
  scope rules.

## 4. Users and mental models

Template reuser copying this repo for a new project: one command
renames the identity surface, dry-run shows the blast radius first.

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| `tools/rename/` (lib, bin, tests, README, package.json) | Default rename of docs/tools/root prose |
| Live corbi→testapp→corbi round-trip on `.agents/` | Committing the renamed (testapp) state |
| Root README/AGENTS tool rows | Binary/non-text files |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Tool under root `tools/` renames corbi across `.agents/` wherever possible (content, slugs, filenames, directories) | user-stated |
| REQ-2 | Dry-run by default; `--yes` applies; reverse by swapping `--from`/`--to` | derived (safety) |
| REQ-3 | Live proof: rename to a test name, verify, return to corbi, verify restoration | user-stated ("try to run it and rename and put it back") |

## 7. Non-functional requirements

- Node ≥20, zero dependencies.
- Refuse overwrite of existing rename targets; refuse empty/same name.
- Word-boundary matching (no substring damage).

## 8. Design

### 8.1 Architecture overview

Pure `replaceName` (upper/title/lower whole-word passes — hyphenated
slug segments fall out of word boundaries), `planRename` (collect
text files, count + compute new text, compute dir/file renames),
`applyRename` (rewrite files, rename files, rename dirs deepest
first). Thin CLI prints the plan; `--yes` applies.

### 8.2 File plan

| Path | Purpose |
| --- | --- |
| `tools/rename/lib/rename.mjs` | slugify/variants, replaceName, collect/plan/apply |
| `tools/rename/bin/rename.mjs` | CLI (--to/--from/--root/--yes, dry-run default) |
| `tools/rename/tests/rename.test.mjs` | variants, guards, on-disk round-trip to byte-identical |
| `tools/rename/README.md`, `package.json` | docs + wiring |

## 9. Interface contracts

- `node tools/rename/bin/rename.mjs --to <name> [--from corbi] [--root .agents] [--yes]`
- Exit/output: plan lines per file/dir; applied summary on `--yes`.

## 10. UI/UX conventions

N/A (CLI). Dry-run plan is the review interface.

## 11. Milestones

- [x] M1 — Tool built (lib + CLI + tests + README)
- [x] M2 — Live round-trip: corbi → testapp → corbi with zero leftovers + skill reload proof
- [x] M3 — Root docs rows updated

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | Unit tests pass incl. byte-identical fs round-trip | `npm --prefix tools/rename test` | progress verification entry |
| AC-2 | Forward rename: 0 case-insensitive `corbi` hits in `.agents/`, dir `testapp-ui`, frontmatter `Testapp UI` | grep + listing + harness skill notice | progress verification entry |
| AC-3 | Return rename: 0 `testapp` hits, `corbi-ui` dir + `name: Corbi UI` restored, skill loads by ID | grep + listing + skill load | progress verification entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| Mechanical rename breaks prose semantics outside .agents | Awkward text if scope widened blindly | Default scope .agents only; wider scope opt-in + dry-run review (README) |
| Title-case insertion into slugs with multiword names (`Nova Dash-ui`) | Broken slug if misused | Documented limitation; dry-run plan review catches it |
| Renaming a loaded skill dir mid-session | Harness confusion | Verified live: harness re-registers (testapp-ui appeared, corbi-ui returned); round-trip restored |

## 14. Rollout and compatibility

Additive tool; no existing files changed except root doc rows. Live
round-trip ends in the original state (verified).

## 15. Open questions and decision log

**Open questions**

- None blocking.

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Default scope `.agents/`; `--root` widens deliberately | User scope; identity surface lives in skills | user-stated |
| 2026-12-16 | Dry-run default, `--yes` applies, reverse = swap from/to | Safety + proven reversibility | derived |
| 2026-12-16 | Round-trip proof name: `testapp` (single word) | Clean variant mapping both directions | derived |

## 16. Definition of done

- [x] Every AC verified with evidence recorded in `progress/`
- [x] All milestones `done-verified` (or `accepted-risk` with a log row)
- [x] Tool, README, and this spec agree with each other
- [x] Closing progress entry written; handoff summary sent to the user
