# Request — 2026-12-16 · finalize-repo

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-finalize-repo/` |
| Topic (one sentence) | Update AGENTS.md with standing rules (subagents first, no git without user command, ultra-organized, no fallbacks/backward-compat, less-words/no-sandwich UI copy, centralized lint policy), then finalize the repo: clean the staff-engineer test-run folders, presentable structure + professional README, a proper Mermaid skill (no slop diagrams), top-repo compare/contrast, and separated frontend/backend/business-logic layers. |
| Type | docs + structure |

## Verbatim request

> now i want you to update the AGENTS md = always use sub agents if harness allows it! NO GIT COMMANDS ONLY IF USER ALLOWS AND COMMANDS IT, ALWAYS BE ULTRA ORGANIZE, NO FALLBACKS OR BACKWARD COMPABILITY. DO NOT TREAT THE UI AS A WHITEBOARD = LESS WORDS, NO h2 h1 h2 SANDWHICH IN COPYWRITE! I BELEIVE WE HAVE A CENTRALIZE ASWELL PLEASE FIND IT!             2. FINALIZE OUR crobi/ directory! clean up the docs/ the test run of the staff enginer skill! and all that! clean what needs to be clean and have a proper representable folder structure! and have a proper red me! install a mermaid skill = i dont want slop mermaid! proper mermaid inside the md! present a proper proffesional repo! compare and contrast to top star opensource repo! and one thing i forgot to mention! seperate frontend | backend logic + sperate business logic aswell! be ultra organize!

## Context as stated by the user

- AGENTS.md must gain standing rules: always use subagents if the
  harness allows; no git commands unless the user allows and commands
  it; always ultra-organized; no fallbacks or backward compatibility;
  never treat UI as a whiteboard — less words, no H2→H1→H2 sandwich
  in copy.
- "I believe we have a centralize as well, please find it" — the
  centralized policy layer (found: `docs/lint-policy.md` + `tools/oxlint/`
  + `tools/check-structure.mjs` + root `npm run check`, plus the
  `ui-behavior` skill/pipeline, all added by a parallel session).
- Finalize the corbi directory: clean `docs/` test runs of the
  staff-engineer skill and whatever else needs cleaning; proper
  representable folder structure; proper README; a Mermaid skill with
  proper (non-slop) Mermaid in Markdown; professional repo presentation.
- Compare/contrast against top-starred open-source repos.
- Separate frontend logic, backend logic, and business logic.

## Constraints and preferences stated

- No git commands without explicit user allow + command.
- No fallbacks / no backward compatibility (as standing rules).
- Less words in UI copy; no H2→H1→H2 sandwich anywhere.
- Mermaid must be proper/professional, never slop.

## Acceptance hints stated

- AGENTS.md updated with the standing rules and the centralized policy identified.
- Clean, presentable, professional repo structure + README.
- Mermaid skill exists; README diagrams are proper Mermaid.
- Frontend/backend/business-logic separation in place.
