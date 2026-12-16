# Request — 2026-12-16 · browser-tab-reuse-rule

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-browser-tab-reuse-rule/` |
| Topic (one sentence) | Simplify browser session handling to a rule — reuse the canonical session/tab instead of respawning, with idle timeout + cleanup as the stale sweepers. |
| Type | tool |

## Verbatim request

> one thing! maybe it is better to have a logic in which =re use tabs instead of spawning another intstant so that we dont need to complicate! HAVE A RULE INSTEAD!!! stalesweeper, short idle timeout and all that!

## Context as stated by the user

- Prefer reuse-tabs logic over spawning another instance per call;
  avoid complicating the tool.
- Codify a RULE instead: stale sweeper, short idle timeout, etc.

## Constraints and preferences stated

- Simplicity over machinery: rule-based reuse, sweepers for staleness.

## Acceptance hints stated

- Sequential calls reuse one session/tab (proven, not just claimed).
- Sweepers (idle timeout + cleanup) replace close/reopen churn.
