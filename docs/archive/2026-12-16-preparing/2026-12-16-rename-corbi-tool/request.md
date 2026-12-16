# Request — 2026-12-16 · rename-corbi-tool

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-rename-corbi-tool/` |
| Topic (one sentence) | Add a tools/rename tool that renames "corbi" to a new project name across .agents/ skills wherever possible, then prove it by renaming to a test name and returning everything to Corbi. |
| Type | tool |

## Verbatim request

> have a new tools under root /tools! we will have a tool in which will change the name of corbi =in our .agents/ the corbi skill, where ever posible! try to run it and rename and put it back / return it to corbi!

## Context as stated by the user

- New tool under root `tools/` that changes the name "corbi" in
  `.agents/` (the corbi skill), wherever possible.
- Try running it: rename, then put it back / return it to corbi
  (a live round-trip proof).

## Constraints and preferences stated

- Scope: `.agents/` skills.
- Must demonstrate rename + return to Corbi.

## Acceptance hints stated

- Tool exists under root `tools/`.
- Live rename to a test name and back to `corbi` succeeds cleanly.
