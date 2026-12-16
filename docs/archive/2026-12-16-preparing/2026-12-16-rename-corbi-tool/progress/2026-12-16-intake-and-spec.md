# 2026-12-16 — Intake, build, live round-trip

| Field | Value |
| --- | --- |
| Milestone | M1 + M2 done; M3 rows done; close-out next |
| Spec refs | §6 REQ-1…REQ-3 |
| Status after this entry | in-progress (close-out entry next) |
| Index | [`00-index.md`](00-index.md) |

## Done

- Built `tools/rename/`: pure lib (slugify/variants, whole-word
  replaceName, collect/plan/apply with deepest-first dir renames and
  overwrite refusal), CLI (dry-run default, `--yes` applies), unit
  tests, README.
- Unit tests 3/3 pass, including an on-disk round-trip restoring
  byte-identical content.
- Dry-run on the real repo: 9 files, 35 replacements, 1 directory
  (`.agents/skills/corbi-ui`).
- Applied forward rename `corbi → testapp`: directory became
  `testapp-ui`, frontmatter `name: Testapp UI`; harness registered
  skill `testapp-ui` and reported `corbi-ui` unavailable; grep for
  `corbi` (case-insensitive) in `.agents/`: no matches.
- Returned it: `--from testapp --to corbi --yes` — same 9 files / 35
  replacements / 1 directory in reverse; grep for `testapp`: no
  matches; `corbi-ui` directory and `name: Corbi UI` restored;
  `corbi-ui` skill loads by ID again.

## Changed

| Path | Change |
| --- | --- |
| `tools/rename/*` (lib/bin/tests/README/package.json) | created |
| `.agents/skills/**` | renamed to testapp, then returned to corbi (net: unchanged, proven) |
| `README.md`, `AGENTS.md` | rename tool rows added |
| `docs/2026-12-16-rename-corbi-tool/*` | created (this initiative) |

## Verification

- Evidence gathered live (above); restated as ACs in close-out entry.

## Decisions and blockers

- Decisions: see `spec.md` §15.
- Blockers: none.

## Next

- Append verification/close-out entry; flip board + spec; hand off.
