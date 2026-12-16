# 2026-12-16 — Intake and spec

| Field | Value |
| --- | --- |
| Milestone | M1 + M2 — corbi-ui skill authored; jakobs-law pointer |
| Spec refs | §6 REQ-1…REQ-8, §8.2 file plan |
| Status after this entry | in-progress (verification pending, M3) |
| Index | [`00-index.md`](00-index.md) |

## Done

- Intake: classified as `skill`; date `2026-12-16`, focus
  `corbi-ui-skill`. Created the initiative folder (`request.md`
  verbatim, `spec.md`, `progress/00-index.md`) per the staff-engineer
  skill — this is that process dogfooded a second time.
- Verified Fontshare live: `api.fontshare.com/v2/css?f[]=satoshi@400,500,700&…`
  returns real `@font-face` CSS. Skill therefore mandates
  verify-at-selection instead of hardcoding families/terms.
- Authored `.agents/skills/corbi-ui/SKILL.md` (Step 0 brand gate →
  Step 1 compare/contrast research → Step 2 tokens → Step 3 heading/
  anti-slop law → Step 4 audit), references (`brand-kit.md` with the
  ask-for-logo/color/fonts questionnaire + Fontshare workflow,
  `typography-hierarchy.md` with banned/good outlines,
  `research-compare.md`), and templates (`brand-kit.md`,
  `compare-contrast.md`).
- Edited `jakobs-law/SKILL.md`: UI/brand/typography delegated to
  `corbi-ui` (pointer only, no content removed).

## Changed

| Path | Change |
| --- | --- |
| `.agents/skills/corbi-ui/SKILL.md` | created |
| `.agents/skills/corbi-ui/references/brand-kit.md` | created |
| `.agents/skills/corbi-ui/references/typography-hierarchy.md` | created |
| `.agents/skills/corbi-ui/references/research-compare.md` | created |
| `.agents/skills/corbi-ui/templates/brand-kit.md` | created |
| `.agents/skills/corbi-ui/templates/compare-contrast.md` | created |
| `.agents/skills/jakobs-law/SKILL.md` | pointer paragraph added |
| `docs/2026-12-16-corbi-ui-skill/*` | created (this initiative) |

## Verification

- Fontshare API fetch succeeded (Satoshi 400/500/700 `@font-face`
  rules returned). Remaining checks are M3 — not claimed here.

## Decisions and blockers

- Decisions: see `spec.md` §15 (new skill vs rewrite; kit deferred to
  first UI task; live-verified Fontshare workflow).
- Blockers: none. Brand values themselves are an open question for the
  first UI task (Step 0), recorded in spec §15.

## Next

- M3: load `corbi-ui` by ID; grep gates (brand gate, Fontshare,
  H2→H1→H2 ban, research mandate) and the jakobs-law pointer; append
  verification entry; flip board to `done-verified`.
