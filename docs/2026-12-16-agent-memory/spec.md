# Spec — Agent memory (markdown files under `.agents/memory/`)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-agent-memory/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

A persistent, human-readable agent memory in `.agents/memory/`: a short hot index
(`MEMORY.md`) read at the start of every session, topic files for durable facts
(`user.md`, `project.md`, `gold-data.md`), an append-only dated session log
(`log.md`), and a `README.md` describing the protocol. `AGENTS.md` routes every
session to read the memory first and update it at the end of substantive work.

## 2. Problem and evidence

- `.agents/` contains only skills; no memory files exist
  (`grep -ri memory .agents` matched only UX references inside skill docs).
- Session knowledge (Databento gold platform state, budget, API caveats, user
  preferences) lived only in chat and docs folders, not in a compact recall store.
- `.commandcode/taste/taste.md` exists (auto-extracted preferences) but no
  curated, updateable memory.

## 3. Goals and non-goals

**Goals**

- One canonical memory location: `.agents/memory/` (also follows the
  `tools/rename/` rebrand since it lives under `.agents/`).
- Clear read/write protocol, no secrets stored, append-only log, dated facts.
- Populate with everything learned today (gold platform, budget, repo rules, user style).

**Non-goals**

- No new dependencies, no scripts, no external memory service.
- No changes to skills or app code.

## 4. Scope

| In scope | Out of scope |
| --- | --- |
| `.agents/memory/{README,MEMORY,user,project,gold-data,log}.md` | App/UI changes |
| `AGENTS.md` cascading prompt step + standing rule | Replacing `docs/<date>-<focus>/` initiatives |
| Populate memory with current state | Secrets (never write API keys) |

## 5. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | `.agents/memory/` with index `MEMORY.md`, protocol `README.md`, topic files, append-only `log.md` | user-stated |
| REQ-2 | `AGENTS.md` reads memory at session start (cascading prompt step 2) and requires updating at session end (standing rule) | derived |
| REQ-3 | Memory contains no secrets (`.env` key only referenced by variable name) | repo rule |
| REQ-4 | Memory updated today: user preferences, repo state, gold platform facts, session log entries | user-stated |
| REQ-5 | `npm run check` still passes | repo rule |

## 6. Design

### 6.1 Files

| Path | Purpose |
| --- | --- |
| `.agents/memory/README.md` | Memory protocol: when to read, when to write, rules, file index |
| `.agents/memory/MEMORY.md` | Hot index (≤ ~60 lines): top facts + pointers, read first every session |
| `.agents/memory/user.md` | User preferences / working style / stated constraints |
| `.agents/memory/project.md` | Repo state: stack, layout, gates, active initiatives, open work |
| `.agents/memory/gold-data.md` | Gold data platform knowledge (layout, tables, costs, CLI, caveats) |
| `.agents/memory/log.md` | Append-only dated session log (newest last) |

### 6.2 Protocol

1. Session start: read `AGENTS.md` → read `.agents/memory/MEMORY.md`; open a topic
   file only when the task touches it.
2. During work: if a fact changes, update the topic file with a dated line; never
   store secrets.
3. Session end (substantive work): append one entry to `log.md`
   (`## YYYY-MM-DD — <topic>` + bullets: done, decisions, files, next), update
   topic files, refresh `MEMORY.md` hot facts/pointers if they changed.
4. `log.md` is append-only; corrections go in a new dated entry.

## 7. Milestones

- [x] M1 — Create `.agents/memory/` files + protocol
- [x] M2 — Wire into `AGENTS.md` (cascading prompt + standing rule)
- [x] M3 — Populate memory from today's work; verify `npm run check`

## 8. Verification

| ID | Criterion | How verified |
| --- | --- | --- |
| AC-1 | Memory files exist and are linked from `AGENTS.md` | `ls .agents/memory`, `grep memory AGENTS.md` |
| AC-2 | No secret values in memory | `grep -rn "DATABENTO_API_KEY=" .agents/memory` returns nothing |
| AC-3 | `npm run check` passes | command output |

## 9. Risks

| Risk | Mitigation |
| --- | --- |
| Memory grows stale | README protocol requires dated updates; `MEMORY.md` stays short and links out |
| Duplicates docs initiatives | Memory stores compact pointers to `docs/<date>-<focus>/`, not copies |

## 10. Decision log

| Date | Decision | Rationale |
| --- | --- | --- |
| 2026-12-16 | Plain md files under `.agents/memory/` (no new skill) | `AGENTS.md` is always read first; memory is data, not a task skill; keeps skills list focused |
