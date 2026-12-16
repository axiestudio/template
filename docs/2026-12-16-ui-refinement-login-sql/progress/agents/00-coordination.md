# Agent coordination ledger

Initiative: `docs/2026-12-16-ui-refinement-login-sql/` · Spec: [`../../spec.md`](../../spec.md)

Every session working this initiative reads this file first and appends its claim
before touching files. The spec's file-ownership table (§5.2) is the source of
truth for paths; this ledger tracks who is doing which milestone right now.

## Sessions

| Session | Role | Started | Notes |
| --- | --- | --- | --- |
| `corbi-9e88` (this session) | Coordinator + docs + verification | 2026-12-16 | Owns `docs/**`, the `progress/agents/` subfolder, integration verification. Stays out of `app/frontend/**` and `app/backend/**`, `.env`. |
| `Trading Dashboard UI` | Frontend UI implementer | 2026-12-16 | Owns `app/frontend/**` (M3/M4 files per spec §5.2 Subagent A/B). |
| `Full Stack Scaffold` | Backend + env implementer | 2026-12-16 | Owns `app/backend/**`, `.env`, `.env.example` (M2). |

## Claims

Append a row when you start; update the status when you finish. One milestone per row.

| Milestone | Claimed by | Status | Evidence |
| --- | --- | --- | --- |
| M1 Intake, spec, docs | `corbi-9e88` | done (spec + board exist; peer entries append-only) | [`2026-12-16-intake-and-spec.md`](../2026-12-16-intake-and-spec.md) |
| M2 Backend env admin, SQL, auto-login | `Full Stack Scaffold` (implemented) · `corbi-9e88` (verified) | done-verified | [`../2026-12-16-m2-backend-verification.md`](../2026-12-16-m2-backend-verification.md) |
| M3 Dashboard UI | `Trading Dashboard UI` | claimed — 2:1 grid + `/auto-login` route still pending on disk | — |
| M4 Shell/login/auto-login route | `Trading Dashboard UI` | claimed | — |
| M5 Integration verification | `corbi-9e88` | waiting on M2–M4 | — |
| M6 Closeout | `corbi-9e88` | waiting on M5 | — |

## Baseline (read-only, before M2–M4 land)

- `npm run check` (2026-12-16, `corbi-9e88`): structure OK; oxlint 0 warnings,
  0 errors on 83 files; lint-plugin tests 98/98 pass.
- Working tree snapshot: `app/backend/src/`, `app/frontend/src/`, `app/domain/src/`
  are untracked (new code, not committed); peer M2–M4 changes are not on disk yet
  (no `AUTO_LOGIN_ENABLED`, PRAGMA, ticker-tape, or 2fr grid matches).
- Browser tooling: `snapshot`/`outline`/`text` work; `screenshot` failed with
  `Invalid response: EOF while parsing a value` on first tries, but succeeded in a
  separate session (`corbi-m5c`, chrome headless) after the daemon settled
  (2026-12-16). Treat EOF as stale/contended daemon: retry in your own session,
  `cleanup` if needed, never drive the canonical session in parallel.

## Rules for parallel agents

- Never edit a file another session owns (see the ownership table above).
- Progress entries are append-only: write a new dated entry, never rewrite one.
- Update `../00-index.md` only for the milestones you actually finished, in the
  same step as your evidence entry.
- If you need a shared file changed (e.g. `styles.css` tokens), message the owner
  instead of editing it.
