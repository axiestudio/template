# Agent memory — protocol

Persistent, human-readable memory for every agent session on this repo. Lives
under `.agents/memory/` so it is part of the template and follows
`tools/rename/` rebrands.

## Read (session start)

1. Read `AGENTS.md` (top of the cascading prompt).
2. Read `MEMORY.md` — the hot index (short, ≤ ~60 lines).
3. Open only the topic file(s) the task touches: `user.md`, `project.md`,
   `gold-data.md`, … .

## Write (session end, after substantive work)

1. Append one entry to `log.md` (`## YYYY-MM-DD — <topic>`), bullets: done,
   decisions, files, next. Never edit or delete past entries — corrections go
   into a new dated entry.
2. Update the matching topic file when a durable fact changes. Put the date on
   the line (`- 2026-12-16: ...`) so stale lines are visible.
3. Refresh `MEMORY.md` only when the hot facts or the file index change.

## Rules

- Markdown only. No scripts, no dependencies, no external memory service.
- **Never store secrets or credentials** (API keys, passwords, tokens). Name the
  variable and where it lives (e.g. `DATABENTO_API_KEY` in `.env`).
- Keep `MEMORY.md` short; details belong in topic files, evidence belongs in
  `docs/<YYYY-MM-DD>-<focus>/progress/`.
- Memory is a recall aid, not evidence: verification still goes into progress entries.
- One fact per line; prefer dated bullets over prose paragraphs.

## Files

| File | Contents |
| --- | --- |
| `MEMORY.md` | Hot index: top facts + file pointers (read every session) |
| `user.md` | User preferences, working style, stated constraints |
| `project.md` | Repo state: stack, layout, commands, gates, initiatives, open work |
| `gold-data.md` | Databento gold data platform: layout, tables, costs, CLI, caveats |
| `log.md` | Append-only dated session log (oldest → newest) |
