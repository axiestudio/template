# Spec — Browser tool: reuse-the-tab rule (stale sweepers, no respawn churn)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-browser-tab-reuse-rule/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

Replace the previous sweep-close-before-open / always-close-after
machinery in `tools/browser/` with one simple rule: **reuse the
canonical session and its active tab; navigate it, never respawn per
command.** Staleness is handled by two sweepers only — the short
launch idle timeout (daemon self-close, default 3m) and the manual
`cleanup` command. Disposable one-shot behaviour remains available
opt-in via `--close-after`.

## 2. Problem and evidence

The prior iteration's hygiene (close-before-open sweep + close-after
every one-shot) worked but was over-complicated relative to the
actual need: one browser, reused. It also fought the natural
agent-browser model (a named session daemon persisting across
commands). Evidence for the simpler model, gathered live 2026-12-16
after this change: two sequential snapshots — example.com, then
example.org — shared session `corbi-browser` with a single tab `t1`
navigating in place; `cleanup` then left 0 sessions / 0 Chrome
processes.

## 3. Goals and non-goals

**Goals**

- RULE codified in CLI header/help, tool README, root README/AGENTS:
  reuse canonical session+tab; navigate, don't respawn; no invented
  per-task session names or extra tabs for sequential work.
- Remove sweep-before-open and default close-after from the CLI.
- Keep the two sweepers: `--idle-timeout 3m` default (daemon
  self-close) and `cleanup` (`close --all` + process report).
- `--close-after` opt-in preserves disposable one-shots;
  `--keep-open` accepted for compatibility (now the default).

**Non-goals**

- Changing engine×mode matrix, install gating, or doctor (previous
  initiative, verified).
- Tab-pool management (multiple named tabs) — reuse means one active
  tab for sequential work; explicit `tab new` remains an agent choice
  via `run --` passthrough.

## 4. Users and mental models

Agents making sequential browser calls: mental model = one open
browser window they keep navigating, like a human keeping a tab open.

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| `tools/browser/bin/corbi-browser.mjs` behaviour + help | Engine/mode matrix changes |
| `tools/browser/README.md` hygiene section (rule rewrite) | New dependencies |
| Root `README.md`/`AGENTS.md` tool rows | Killing foreign Chrome processes |
| Live reuse verification cycle | Dashboard pipeline/skills |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Sequential commands reuse canonical session + active tab (navigate in place) | user-stated |
| REQ-2 | No sweep-close-before-open and no default close-after churn; `--close-after` opt-in | user-stated ("don't need to complicate") |
| REQ-3 | Stale sweepers remain: short idle timeout (default 3m) + manual `cleanup` | user-stated |
| REQ-4 | THE RULE written in tool README + CLI help + root docs | user-stated ("HAVE A RULE INSTEAD") |

## 7. Non-functional requirements

- Simpler code path than before (two behaviours removed).
- Engine/mode switching on a live session requires `cleanup` first —
  documented in README/CLI (daemon keeps launch settings).

## 8. Design

One-shot = `open (reuse or launch) → act → leave open` (+ stderr note:
session stays for reuse). `open` on the live canonical session
navigates its active tab (verified live). `--close-after` appends the
old close step. `cleanup`/`close --all` unchanged.

### 8.1 File plan

| Path | Change |
| --- | --- |
| `tools/browser/bin/corbi-browser.mjs` | remove sweep/close-after defaults; add `--close-after`; rule in header/help |
| `tools/browser/README.md` | hygiene section rewritten as THE RULE |
| `README.md`, `AGENTS.md` | tool rows state the reuse rule |

## 9. Interface contracts

- CLI: `--close-after` new; `--keep-open` retained (no-op default).
- Default one-shot lifecycle changes: session persists after return
  (idle-timeout/cleanup governed). Documented breaking-ish change of
  wrapper ergonomics, intentional per user direction.

## 10. UI/UX conventions

N/A (CLI). Stderr note after one-shots states reuse + sweeper options.

## 11. Milestones

- [x] M1 — Rule implemented in CLI (no sweep/close churn; `--close-after` opt-in)
- [x] M2 — Docs rewritten as THE RULE (tool README + root rows)
- [x] M3 — Live reuse cycle verified (2 URLs, 1 session, 1 tab; cleanup → 0/0)

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | Two sequential snapshots share one session and one tab (`t1` navigates) | live cycle + `session list`/`tab list` | progress verification entry |
| AC-2 | `cleanup` after reuse leaves no sessions / 0 Chrome processes | live cycle output | progress verification entry |
| AC-3 | Syntax + unit suite still green; matrix/doctor unchanged | syntax check + test run | progress verification entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| Session persists between unrelated tasks (state bleed: page, cookies) | Surprise context carried over | Documented rule: `cleanup` between unrelated tasks or on engine switch; `--close-after` for disposable work |
| Headed Chrome exempt from idle timeout upstream | Headed session lingers until cleanup | Rule 4 (`cleanup`) + doctor process count canary |
| Engine switch attempt on live session | agent-browser error/confusion | README/CLI rule: cleanup first |

Alternatives considered: keeping sweep/close churn (rejected by user:
over-complicated); tab-pool manager (rejected: complexity, against the ask).

## 14. Rollout and compatibility

Additive flag, changed default lifecycle (documented). `--keep-open`
callers unaffected. Engine/matrix/install surfaces unchanged.

## 15. Open questions and decision log

**Open questions**

- None blocking.

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Reuse canonical session+tab as THE RULE; delete sweep-before-open and default close-after | User: reuse tabs instead of spawning, rule instead of complication | user-stated |
| 2026-12-16 | Staleness = idle timeout (3m default) + manual `cleanup` only | Two sweepers, no churn machinery | user-stated |
| 2026-12-16 | `--close-after` opt-in keeps disposable one-shots available | Escape hatch without making it the default | derived |

## 16. Definition of done

- [x] Every AC verified with evidence recorded in `progress/`
- [x] All milestones `done-verified` (or `accepted-risk` with a log row)
- [x] Code, README, and this spec agree with each other
- [x] Closing progress entry written; handoff summary sent to the user
