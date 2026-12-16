# 2026-12-16 — Verification and close-out

| Field | Value |
| --- | --- |
| Milestone | M4 — verification (closes M1, M2, M3, M4) |
| Spec refs | §12 AC-1…AC-4, §16 definition of done |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- AC-1 (matrix): Chrome headless snapshot of example.com succeeded
  (full paragraph tree, auto-closed); Chrome headed previously
  verified; `snapshot --mode headed --engine obscura` printed
  "Obscura is headless-only…" and exited 1 — nothing spawned.
- AC-2 (no sprawl): `--keep-open` snapshot → `session list` showed
  exactly one session (`corbi-browser`); `cleanup` →
  "Closed session: corbi-browser", chrome processes remaining 0;
  `session list` after → "No active sessions". One-shots also
  sweep-close before opening, so repeated calls reuse one slot.
- AC-3 (permission gate): `install --obscura` in a non-TTY shell
  printed the plan, refused without `--yes`, installed nothing,
  exited 2 — exactly the README policy.
- AC-4: `npm --prefix tools/browser test` 11/11 pass;
  `check --strict` green with matrix (obscura+headless READY,
  chrome+headless READY, chrome+headed READY, obscura+headed
  IMPOSSIBLE) and chrome-process count line.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-browser-chrome-modes-cleanup/progress/2026-12-16-verification-and-closeout.md` | created (this entry) |
| `docs/2026-12-16-browser-chrome-modes-cleanup/progress/00-index.md` | board → all `done-verified` |
| `docs/2026-12-16-browser-chrome-modes-cleanup/spec.md` | status → `done-verified`; §11/§16 checked |

## Verification

```text
tests: 11 pass, 0 fail
doctor --strict: agent-browser 0.45.1 ✓ | Obscura 0.2.9 ✓ |
  Chrome 159 ✓ | matrix 3 READY + 1 IMPOSSIBLE | chrome processes: 0
live chrome-headless snapshot: Example Domain ✓ (Browser closed)
live obscura+headed: exit 1, "Obscura is headless-only…"
sprawl cycle: keep-open → session list [corbi-browser] → cleanup →
  Closed session ✓ → chrome processes remaining: 0 →
  session list → No active sessions
install gate: plan printed → refused (exit 2), nothing installed
```

## Decisions and blockers

- Decisions: none new; spec §15 stands.
- Blockers: none.

## Next

- Handoff to user. Repo remains fresh/preparing; next substantive
  request enters at AGENTS.md step 2 (bootstrap) → staff-engineer.
