# Request — 2026-12-16 · template-workflow-browser

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-template-workflow-browser/` |
| Topic (one sentence) | While preparing, document the proper workflow in root README + AGENTS.md as a cascading prompt (fresh-repo staff-engineer bootstrap, removable after graduation), and add a tools/browser tool using Vercel agent-browser with Obscura headless and Chrome headed modes. |
| Type | docs + tool |

## Verbatim request

> we are still preparing! please update read me! to make sure that we have a proper workflow!                         the intention is that i will create a app for this but on the process i want to have a template = i will be using this as the template for antoher project that i willl create. so the AGENTS MD will state  to use staff enginer skill md --> in which will ask that question =only if the repo is fresh and if its not then that should be remove in the AGENTS md! so somewhat of a starting PROMPT! A CASCADING PRMPT!             2. create a new tool = under our root tools/ =have a new tool =browser! i want to use agent-browser by vercel + with a support for browser :headless, or headed = for headless =we will use obscura browser while for headed = where the a browser is initialize then use chrome as i beleive all pc have chrome!

## Context as stated by the user

- Still in the preparing phase; the app will be created later, and this
  repo will then serve as the template for another project.
- `AGENTS.md` should state: use the staff-engineer skill, which asks
  the (brand intake) question — only while the repo is fresh; once
  not fresh, that block is removed from `AGENTS.md`. This is a
  starting/cascading prompt.
- New tool under root `tools/`: `browser`, using Vercel agent-browser,
  with headless mode on Obscura and headed mode on Chrome (every PC
  has Chrome).

## Constraints and preferences stated

- Tool location: root `tools/browser/`.
- Headless => Obscura. Headed => Chrome. No silent substitution.
- Fresh-only bootstrap must be removable from `AGENTS.md` after
  graduation.

## Acceptance hints stated

- README updated with a proper workflow.
- AGENTS.md carries the cascading starting prompt with the removable
  fresh block.
- Browser tool works in both modes.
