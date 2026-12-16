# Request — 2026-12-16 · ui-refinement-login-sql

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-ui-refinement-login-sql/` |
| Topic (one sentence) | Refine the Corbi UI against top-starred dashboards and TradingView (TradingView web components, 2:1 charts\|selector grid), fix login and browser-tool auto-login with the new `.env` admin, verify SQL/seed, and collaborate with the other agent + subagents. |
| Type | feature (UI refinement + auth/env fix + SQL verification) + docs |

## Verbatim request

> The admin password in message 1 is redacted as `[redacted]` here because
> credentials only live in the gitignored `.env`; every other character is
> verbatim.

### Message 1 — initial request

> work toegether with the other agents! improve the ui! we want "C:\Users\mist24lk\Downloads\corbi\docs\2026-12-16-trading-dashboard-foundation" <-- read this = fix the login = fix the ui! make sure to compare and contrast to top star opensource repo improve the ui! we want the traiding view web component! 2:1 grid design charts | selector! improve the ui design! i want the .env admin =stefanjohnmiranda3@gmail.com | PASSWORD=[redacted] <-- update the auto login! make sure that the sql is properly implemented! be smart wit hthis please! read the docs and read our .agents and make sure to be autonomous! USE SUB AGENTS! NOT ONLY FOR AUDITING AND RECON BUT MAKE THEM IMPLEMET ASWELL!

### Message 2 — continuation

> plesae continue!

## Context as stated by the user

- Read `docs/2026-12-16-trading-dashboard-foundation/` (foundation spec, compare/contrast, decisions, progress) and `.agents/` skills.
- Fix the login and update the `.env` admin to `stefanjohnmiranda3@gmail.com` with the password supplied in message 1.
- Update/implement the browser-tool auto-login (previously deferred in decision 04).
- Improve the UI with a compare-and-contrast pass against top-starred open-source repos.
- Use the TradingView Web Component format; dashboard grid is **2:1 charts | selector** (clarifies decision 05's open review trigger).
- Make sure SQL (SQLite schema/migrations/seed/PRAGMAs) is properly implemented.
- Work with the other agent session and use subagents for implementation, not only audit/recon.
- Be autonomous and smart with the work.

## Constraints and preferences stated

- Hard requirements from the user's words:
  - Read the foundation docs + `.agents` rules.
  - Fix the login with the new env admin.
  - Browser-tool auto-login updated/implemented with the new env admin.
  - UI improvement grounded in compare/contrast vs top-starred open-source repos.
  - TradingView web component + 2:1 charts | selector grid.
  - SQL properly implemented.
  - Subagents used for implementation; collaborate with the other agent.
- Standing repo constraints (AGENTS.md):
  - No comments, no fallbacks/defaults, no backward compatibility, no `apps/`.
  - shadcn + Stealth UI only through `@/components/ui/*`; `npm run check` is the gate.
  - One H1 per view, ordered outline, product UI not whiteboard; brand kit before pixels.
  - Staff-engineer folder + spec before code + append-only progress with evidence.
  - No git commands.
  - Secrets only in gitignored `.env`; never committed in docs.
