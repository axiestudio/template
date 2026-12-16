# 2026-12-16 — Verification and close-out

| Field | Value |
| --- | --- |
| Milestone | M3 — close-out (closes M1, M2, M3) |
| Spec refs | §12 AC-1…AC-3, §16 definition of done |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- AC-1: `npm --prefix tools/rename test` → 3/3 pass (variants/guards/
  byte-identical fs round-trip).
- AC-2 (forward): applied rename rewrote 9 files (35 replacements)
  and renamed `.agents/skills/corbi-ui` → `testapp-ui`; frontmatter
  read `name: Testapp UI`; harness registered `testapp-ui` and
  reported `corbi-ui` no longer available; grep `corbi`
  (case-insensitive) in `.agents/`: no matches.
- AC-3 (return): reverse rename restored 9 files / 35 replacements /
  1 directory; grep `testapp` in `.agents/`: no matches;
  `corbi-ui` directory + `name: Corbi UI` restored; `corbi-ui`
  skill loads by ID with all references/templates.

## Changed

| Path | Change |
| --- | --- |
| `docs/2026-12-16-rename-corbi-tool/progress/2026-12-16-verification-and-closeout.md` | created (this entry) |
| `docs/2026-12-16-rename-corbi-tool/progress/00-index.md` | board → all `done-verified` |
| `docs/2026-12-16-rename-corbi-tool/spec.md` | status → `done-verified`; §11/§16 checked |

## Verification

```text
tests: 3 pass, 0 fail
forward dry-run/apply: 9 files, 35 replacements, 1 dir
  .agents/skills/corbi-ui -> .agents/skills/testapp-ui (name: Testapp UI) ✓
grep corbi (case-insensitive) in .agents after forward: No matches ✓
reverse apply: 9 files, 35 replacements, 1 dir -> corbi-ui (name: Corbi UI) ✓
grep testapp in .agents after return: No matches ✓
skill load corbi-ui: full body + 3 references + 2 templates ✓
```

## Decisions and blockers

- Decisions: none new; spec §15 stands.
- Blockers: none.

## Next

- Handoff to user. Repo identity is Corbi again, exactly as found —
  now with a proven rebrand tool for template reuse.
