# 2026-12-16 — Intake, implementation, live reuse cycle

| Field | Value |
| --- | --- |
| Milestone | M1 + M2 done; M3 evidence gathered |
| Spec refs | §6 REQ-1…REQ-4 |
| Status after this entry | in-progress (close-out entry next) |
| Index | [`00-index.md`](00-index.md) |

## Done

- Removed the sweep-close-before-open block and the default
  close-after from one-shot commands in `bin/corbi-browser.mjs`;
  added opt-in `--close-after` (old disposable behaviour);
  `--keep-open` retained as accepted no-op (now the default).
  One-shots now print a stderr note: session stays open for reuse,
  idle timeout + `cleanup` govern staleness.
- Rewrote the tool README hygiene section as THE RULE (reuse
  canonical session/tab; navigate don't respawn; idle-timeout
  sweeper; `cleanup` sweeper; engine switch starts with cleanup).
  Updated root README/AGENTS tool rows to state the rule.
- Live reuse cycle: snapshot example.com (Obscura headless) →
  session list: exactly `corbi-browser` → tab list: `[t1]
  example.com` → snapshot example.org → session list still exactly
  one → tab list: `[t1] example.org` (same tab navigated, ref now
  e2) → `cleanup` → closed, 0 Chrome processes, no active sessions.

## Changed

| Path | Change |
| --- | --- |
| `tools/browser/bin/corbi-browser.mjs` | rule header/help; sweep+close churn removed; `--close-after` |
| `tools/browser/README.md` | hygiene section = THE RULE; usage notes updated |
| `README.md`, `AGENTS.md` | tool rows state reuse rule |
| `docs/2026-12-16-browser-tab-reuse-rule/*` | created (this initiative) |

## Verification

- NODE syntax check passed (`npm --prefix tools/browser run syntax`).
- Live cycle above (evidence restated in close-out entry).

## Decisions and blockers

- Decisions: see `spec.md` §15.
- Blockers: none.

## Next

- Append verification/close-out entry; flip board + spec.
