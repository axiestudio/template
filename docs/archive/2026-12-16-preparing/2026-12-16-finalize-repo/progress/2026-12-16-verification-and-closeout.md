# 2026-12-16 — Verification and close-out

| Field | Value |
| --- | --- |
| Milestone | M5 — verification (closes M1–M5) |
| Spec refs | §12 AC-1…AC-5, §16 definition of done |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- AC-1: AGENTS.md standing rules present (subagents first, git ban,
  ultra-organize, no fallbacks/backward-compat, centralized policy
  pointer, less-words/no-sandwich) plus ui-behavior/mermaid routing
  and both-pipelines evidence step. Duplicate ui-behavior routing
  row (parallel-session edit) deduped.
- AC-2: `docs/` top level is `archive/` + `lint-policy.md` (finalize
  folder itself archived at close-out, see below). Seven preparing
  initiative folders moved intact to `docs/archive/2026-12-16-preparing/`.
- AC-3: README.md and AGENTS.md each exactly one `^# ` line (grep);
  README has 2 ```mermaid fences (layer architecture, workflow).
- AC-4: `npm run check` exit 0 — structure OK, oxlint clean, 98 lint
  plugin tests pass. Tool suites green (tools, browser, rename).
  Note: reaching green required refactoring `tools/browser/` and
  `tools/rename/` to the centralized policy (comments stripped via
  lint:fix; defaults/??/||-fallbacks replaced with required inputs
  and loud failures; strict positional lib APIs + rewritten tests)
  instead of exempting them in ignorePatterns.
- AC-5: `mermaid` skill loads by ID with reference+template listed;
  `app/frontend|backend|domain` READMEs in place.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-finalize-repo/progress/2026-12-16-verification-and-closeout.md` | created (this entry) |
| `docs/2026-12-16-finalize-repo/progress/00-index.md` | board → all `done-verified` |
| `docs/2026-12-16-finalize-repo/spec.md` | status → `done-verified`; §11/§16 checked |
| `tools/browser/lib/modes.mjs`, `tests/modes.test.mjs` | rewritten strict (no defaults/fallbacks/comments) |
| `tools/browser/bin/corbi-browser.mjs`, `tools/rename/lib/rename.mjs`, `tools/rename/bin/rename.mjs` | fallback/default sites refactored; live re-verified |
| `docs/2026-12-16-finalize-repo/` → `docs/archive/2026-12-16-preparing/` | this folder archived intact at close-out |

## Verification

```text
npm run check -> exit 0 (Structure OK; lint clean; 98 lint tests pass)
tool suites: tools ✓ browser ✓ rename ✓ (fail 0)
browser doctor --strict: matrix 3 READY + 1 IMPOSSIBLE, chrome processes 0
live snapshot (obscura, post-refactor): Example Domain ✓, session reused ✓
cleanup: closed, 0 chrome processes ✓
rename dry-run post-refactor: plan sane ✓
grep ^# : README.md 1 | AGENTS.md 1 | mermaid fences in README: 2
skill load mermaid: ✓ (references/syntax-checklist.md, templates/diagram.md)
docs top level after archive: archive/ + lint-policy.md
```

## Decisions and blockers

- Decisions: see `spec.md` §15. Additional close-out note: browser/
  rename refactor-to-comply chosen over ignorePatterns exemption
  (user's no-fallbacks rule); behaviour preserved, verified live.
- Blockers: none. LICENSE choice + brand values remain owner inputs.

## Next

- Handoff to user. Repo is presentable as a template: next substantive
  request enters at AGENTS.md step 2 (fresh bootstrap → brand intake).
