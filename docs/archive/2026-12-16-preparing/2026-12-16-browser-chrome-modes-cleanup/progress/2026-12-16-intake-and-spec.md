# 2026-12-16 — Intake, research, implementation

| Field | Value |
| --- | --- |
| Milestone | M1 + M2 + M3 implemented; M4 evidence gathered, entry pending |
| Spec refs | §6 REQ-1…REQ-5, §8.2 file plan |
| Status after this entry | in-progress (close-out entry next) |
| Index | [`00-index.md`](00-index.md) |

## Done

- Verified upstream flags on the installed agent-browser 0.45.1
  (`--help`): `--engine`, `--headed`, `--executable-path`,
  `--idle-timeout`, `--session`, `session list`, `close [--all]`.
- Matrix in `lib/modes.mjs`: `resolveEngine(mode, engine)` with
  legacy defaults (headless→obscura, headed→chrome); chrome works
  headless (no `--headed`) and headed; obscura+headed throws a clear
  error before anything spawns. Default `--idle-timeout 3m` added to
  launch args.
- Hygiene in the CLI: one-shots sweep-close the canonical session
  before opening and always close after; new `cleanup` command
  (`close --all` + Chrome process count report); doctor prints the
  4-combo matrix and process count (info only).
- Permission-gated `install`: pure `buildInstallPlan` (agent-browser
  npm / Obscura download-extract to `.bin` / Chrome-for-Testing);
  TTY prompt or `--yes` required, non-TTY refusal exits 2 with the
  plan printed. README gained the matrix table, "Session hygiene"
  and "install, but ask permission first" sections; root
  README/AGENTS tool rows updated.
- Live results during the build (formalized in the next entry):
  11/11 unit tests pass; doctor `--strict` green with all three
  viable combos READY and 0 Chrome processes; Chrome-headless
  snapshot ✓; obscura+headed rejected exit 1; keep-open → exactly
  one session → `cleanup` → no sessions / 0 processes; install gate
  refused without permission (exit 2, nothing installed).

## Changed

| Path | Change |
| --- | --- |
| `tools/browser/lib/modes.mjs` | engine matrix, idle timeout, install planner, env engine param |
| `tools/browser/bin/corbi-browser.mjs` | `--engine`/`--idle-timeout`, `install`, `cleanup`, sweep, doctor matrix/count |
| `tools/browser/tests/modes.test.mjs` | +matrix/install/idle tests (11 total) |
| `tools/browser/README.md` | matrix, hygiene, ask-permission policy |
| `README.md`, `AGENTS.md` | tool rows updated |
| `docs/2026-12-16-browser-chrome-modes-cleanup/*` | created (this initiative) |

## Verification

- Gathered live during build (see Done); the verification/close-out
  entry restates them as AC evidence. Two initial test-expectation
  failures (idle arg in CDP deep-equal, reworded Chrome error) were
  test updates, not code bugs — fixed and re-run green.

## Decisions and blockers

- Decisions: see `spec.md` §15.
- Blockers: none.

## Next

- Append verification/close-out entry (AC-1…AC-4), flip board and
  spec to `done-verified`, hand off.
