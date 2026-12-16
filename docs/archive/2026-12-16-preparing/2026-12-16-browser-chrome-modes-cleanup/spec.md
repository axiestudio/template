# Spec — Browser tool: Chrome headless, session hygiene, permission-gated install

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-browser-chrome-modes-cleanup/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

Extend `tools/browser/` from "headless=Obscura, headed=Chrome" to a
full engine × mode matrix: Chrome gains proper headless support
(`--engine chrome --mode headless`), Obscura stays headless-only
(rejected clearly when combined with headed). Add session hygiene so
agent usage cannot accumulate a dozen browser instances: one canonical
session by default, stale-sweep before one-shot opens, always-close
after one-shots, short `--idle-timeout` on launches, a `cleanup`
command (`close --all`), and doctor reporting of Chrome process count.
Add permission-gated `install`: plan shown, TTY prompt or explicit
`--yes` required, nothing downloads silently; documented in the tool
README as the standing policy.

## 2. Problem and evidence

- Previous tool only exposed Chrome headed; Chrome headless (full
  fidelity, invisible) was unreachable despite agent-browser
  supporting it via `--engine chrome` without `--headed` (verified in
  upstream config/help docs, 2026-12-16).
- Agent sprawl observed by user: spawn instance → use → leave running
  → spawn another, until many Chrome instances exist. Upstream
  defaults worsen this: headless daemons idle-stop only after 1h, and
  every distinct `--session` name is a separate browser.
- Installs previously manual-only, with no permission policy written
  anywhere.

## 3. Goals and non-goals

**Goals**

- Matrix: chrome×headless, chrome×headed, obscura×headless work;
  obscura×headed errors before spawning. Legacy defaults preserved
  (headless→obscura, headed→chrome).
- Hygiene: canonical session reuse, pre-open sweep + post-close for
  one-shots, `--idle-timeout 3m` default, `cleanup` command, doctor
  Chrome-process count (info only — never kill the user's own Chrome).
- Permission-gated `install` (agent-browser npm, Obscura binary
  download, optional Chrome-for-Testing) + README policy section.

**Non-goals**

- Killing arbitrary `chrome.exe` processes (could be the user's own
  browser) — cleanup only closes agent-browser-owned sessions.
- Auto-installing system Chrome (admin installer) — doctor instructs.
- Changing the dashboard pipeline or skills (root doc table rows only).

## 4. Users and mental models

Agents driving the tool repeatedly, and the owner watching for stray
windows. Mental model: one shared browser slot with a broom —
open/use/close, idle self-close, `cleanup` sweeps everything.

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| `tools/browser/lib/modes.mjs` (engine resolution, matrix, install planner) | System Chrome installation |
| `tools/browser/bin/corbi-browser.mjs` (`--engine`, `--idle-timeout`, `install`, `cleanup`, sweep, doctor matrix/count) | Killing non-agent Chrome processes |
| Tests for matrix/hygiene/install-plan | Upstream agent-browser changes |
| `tools/browser/README.md` policy + hygiene sections; root README/AGENTS tool rows | New skills |

## 6. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Chrome proper in both modes: `--engine chrome` with headless and headed | user-stated |
| REQ-2 | Obscura+headed rejected with clear error, nothing spawned | derived (upstream constraint) |
| REQ-3 | No sprawl: canonical session default, sweep-before/close-after one-shots, idle timeout, `cleanup` (`close --all`), doctor process count | user-stated (observed dozen-Chrome problem) |
| REQ-4 | README (tool) states install-if-missing-but-ask-permission; CLI enforces it (plan → TTY prompt or `--yes`, else refuse exit 2) | user-stated |
| REQ-5 | Backwards compatible: existing `--mode headless/headed` invocations unchanged | derived |

## 7. Non-functional requirements

- No new dependencies. Pure logic stays in `lib/modes.mjs` (injected IO
  for tests); CLI stays thin.
- Cleanup safety: only agent-browser sessions are closed; user Chrome
  windows are never targeted.

## 8. Design

### 8.1 Architecture overview

`resolveEngine(mode, engine)`: explicit engine wins; defaults
headed→chrome, headless→obscura; obscura+headed throws.
`buildLaunchArgs` emits engine/executable/(--headed)/session/idle.
One-shots: captured `close` sweep → open(+viewport) → act → close.
`cleanup`: `close --all` + process count. `install`: pure
`buildInstallPlan` → confirm (TTY/`--yes`) → execute (npm / download+
tar-extract to `.bin` / `agent-browser install`) → re-run doctor.

### 8.2 File and folder plan

| Path | Purpose |
| --- | --- |
| `tools/browser/lib/modes.mjs` | `resolveEngine`, matrix `buildLaunchArgs`, `buildInstallPlan`, env rules |
| `tools/browser/bin/corbi-browser.mjs` | `--engine`/`--idle-timeout`/`install`/`cleanup`, sweep, doctor matrix + count |
| `tools/browser/tests/modes.test.mjs` | Matrix, rejection, install-plan, env tests |
| `tools/browser/README.md` | Matrix table, hygiene + ask-permission sections |
| `README.md`, `AGENTS.md` | Tool row updates (chrome headless, cleanup, one session) |

### 8.3 Key decisions

See §15.

## 9. Interface contracts

- **CLI additions:** `--engine chrome|obscura`, `--idle-timeout <time>`
  (default `3m`, `0` disables), `cleanup`, `install [--agent-browser|
  --obscura|--chrome-testing|--all] [--yes]` (exit 2 = refused, no
  permission).
- **Doctor output** gains the 4-combo matrix + Chrome process count.
- **Env unchanged:** `CHROME_PATH`, `OBSCURA_PATH`, `OBSCURA_CDP_URL`.

## 10. UI/UX conventions

N/A (CLI tool). Root docs rows updated to match.

## 11. Milestones

- [x] M1 — Engine×mode matrix in lib + CLI (chrome headless; obscura+headed rejected)
- [x] M2 — Hygiene: sweep, idle timeout, cleanup, doctor count
- [x] M3 — Permission-gated install + README policy
- [x] M4 — Verification: tests, doctor, live chrome-headless, rejection, sprawl cycle, install gate

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | Chrome headless + headed both work; obscura+headed exits 1 pre-spawn | live snapshot headless-chrome; error run | progress verification entry |
| AC-2 | No sprawl: keep-open → exactly one session listed; `cleanup` → no sessions, 0 chrome processes | session list before/after + doctor count | progress verification entry |
| AC-3 | Install gate: non-TTY without `--yes` prints plan, installs nothing, exits 2 | live gate run | progress verification entry |
| AC-4 | Unit tests pass (11) and doctor `--strict` green with matrix | test + doctor output | progress verification entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| Sweep-close could kill a user's interactive keep-open session if they then run a one-shot | Surprise close | Documented: canon­ical session is shared; one-shot semantics are disposable. Interactive users use `run --` on the same session |
| `--idle-timeout` exempt for headed browsers upstream | Headed daemon may linger | `close`/`cleanup` are the headed hygiene; timeout still helps headless |
| Killing orphan Chromes by force | Could kill user's own Chrome | Explicitly rejected: cleanup = agent-browser session close only |

## 14. Rollout and compatibility

Backwards compatible (REQ-5). New flags/commands additive. Doctor
output format extended, strict condition unchanged in spirit
(agent-browser + both engines available).

## 15. Open questions and decision log

**Open questions**

- None blocking.

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | `--engine` explicit + mode-derived defaults (headless→obscura, headed→chrome) | Adds chrome-headless without breaking existing invocations | user-stated + derived |
| 2026-12-16 | Hygiene = canonical session + sweep/close + 3m idle + `cleanup` (close --all); never kill foreign Chrome processes | Fixes sprawl at the tool layer without endangering the user's own browser | user-stated problem, derived design |
| 2026-12-16 | Install permission: TTY prompt, else `--yes` required (exit 2); policy written in tool README | "Install if missing but ask permission" — enforced by CLI, not just prose | user-stated |

## 16. Definition of done

- [x] Every AC verified with evidence recorded in `progress/`
- [x] All milestones `done-verified` (or `accepted-risk` with a log row)
- [x] Code, README, and this spec agree with each other
- [x] Closing progress entry written; handoff summary sent to the user
