# Request — 2026-12-16 · dashboard-ui-improvement

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-dashboard-ui-improvement/` |
| Topic (one sentence) | Improve the Corbi dashboard UI against the live top-starred open-source dashboard evidence and Laws of UX (Jakob's Law), verified in the running browser at `http://localhost:5173/dashboard`. |
| Type | feature (UI improvement + verification) + docs |

## Verbatim request

> I want you to improve the ui! read .agetns and our read me and our agents! improve more please! http://localhost:5173/dashboard use browser, improve the ui! use @.agents/skills/jakobs-law/SKILL.md  compare and contrast to other top star opensource! improve and improve!

## Context as stated by the user

- Read `.agents` (skills + standing rules) and `README.md`.
- Work on the live dashboard at `http://localhost:5173/dashboard` and verify in a real browser.
- Use `.agents/skills/jakobs-law/SKILL.md` (compare and contrast against top-starred open-source dashboards) before changing UI.
- Keep improving the UI.

## Constraints and preferences stated

- Hard requirements from the user's words:
  - Read `AGENTS.md`, `README.md`, `.agents/skills/*` first.
  - Verify on the running app (`http://localhost:5173/dashboard`) with the browser tool.
  - Compare and contrast with the top-starred open-source dashboards (live pipeline reports + demos).
  - Improve the UI (more than one pass).
- Standing repo constraints (AGENTS.md):
  - No comments, no fallbacks/default values, no backward compatibility, no `apps/`.
  - shadcn + Stealth UI only through `@/components/ui/*`; `npm run check` is the gate.
  - One H1 per view, ordered H1 -> H2 -> H3 outline, product UI not whiteboard.
  - Brand kit before pixels (`docs/brand/brand-kit.md`).
  - Staff-engineer folder + spec before code + append-only progress with evidence.
  - No git commands.
  - Secrets only in gitignored `.env`; never typed into pages or printed.

## Verbatim follow-up (message 2)

> please continue and improve the ui! improve it more

## Continuation context

- The peer `Trading Dashboard UI` session landed its own M3/M4 pass on
  top of the first improvement pass (dashboard uses `<TickerTape>` with
  `<tv-ticker-tape>`, chart tabs back to `Advanced` (TradingView default)
  and `Lightweight`, sidebar `w-56`, routes own page padding, Settings
  Profile/Session cards, Users directory polish).
- Re-verified in real Chrome headless 2026-12-16 (via `CHROME_PATH`):
  `<tv-advanced-chart>` renders candles + volume and `<tv-ticker-tape>`
  renders live cards — the Obscura-only failure recorded in decision 01
  and 03 does not apply in Chrome, so those decisions are superseded by
  decisions 04 and 05.
- This follow-up continues from the current on-disk state and adds the
  M6–M9 improvements in `spec.md` §9.

## Verbatim follow-up (message 3)

> kill local dev! I have a important process running = i want you to kill it =only local dev! and then focus on mobile! make sure that the charts container is full view port in mobile while the selector container should be a buutton drop down or something so that its not intrusive for mobile! fix mobile! code only = compare and contrast with top star opensource!

## Mobile continuation context

- Local dev: ports 5173/4000 were already down when checked; no dev
  processes were running. Only the user's gold backfill `bun.exe`
  (`tools/gold/bin/gold.mjs backfill --max-cost 90`) was left untouched.
  Dev servers were started briefly only for Chrome verification and
  stopped again afterwards (verified `5173:000 4000:000`).

## Verbatim follow-up (message 4)

> please make sure that the mobile is fully improve! focus on the small stuff!
