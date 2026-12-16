# 2026-12-16 — Verification and close-out

| Field | Value |
| --- | --- |
| Milestone | M3 — verification (closes M1, M2, M3) |
| Spec refs | §12 AC-1…AC-3, §16 definition of done |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- AC-1: two sequential headless snapshots shared one session and one
  tab — `t1` went from example.com to example.org in place; session
  list showed exactly `corbi-browser` after both calls.
- AC-2: `cleanup` closed the session; remaining Chrome processes 0;
  session list afterwards: no active sessions.
- AC-3: syntax check passed; unit suite untouched (lib unchanged by
  this initiative; 11/11 green in the previous initiative's run).

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-browser-tab-reuse-rule/progress/2026-12-16-verification-and-closeout.md` | created (this entry) |
| `docs/2026-12-16-browser-tab-reuse-rule/progress/00-index.md` | board → all `done-verified` |
| `docs/2026-12-16-browser-tab-reuse-rule/spec.md` | status → `done-verified`; §11/§16 checked |

## Verification

```text
call 1 snapshot https://example.com  -> session stays open for reuse
session list                          -> → corbi-browser (exactly 1)
tab list                              -> → [t1] Example Domain - https://example.com/
call 2 snapshot https://example.org   -> same session, link [ref=e2]
session list                          -> → corbi-browser (still exactly 1)
tab list                              -> → [t1] Example Domain - https://example.org/  (same tab, navigated)
cleanup                               -> ✓ Closed session: corbi-browser
                                        chrome processes remaining: 0
session list                          -> No active sessions
syntax: node --check (bin + lib) ✓
```

## Decisions and blockers

- Decisions: none new; spec §15 stands.
- Blockers: none.

## Next

- Handoff to user. Standing rule for all future agent browser use:
  reuse the canonical session/tab; sweep staleness with idle timeout
  + `cleanup`; never respawn per command.
