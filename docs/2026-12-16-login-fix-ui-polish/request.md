# Request — 2026-12-16 · login-fix-ui-polish

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-login-fix-ui-polish/` |
| Topic (one sentence) | Fix the login flow where submitting credentials appears to do nothing, and improve the trading dashboard UI while following the repo's skills/rules and the foundation initiative evidence. |
| Type | bug fix + feature (UI polish) |

## Verbatim request

> tried to login but nothing happen! IMPROVE THE UI! FOLLOW THE .agents and AGENTS MD! use all that you have "C:\Users\mist24lk\Downloads\corbi\docs\2026-12-16-trading-dashboard-foundation"

## Context as stated by the user

- The user attempted to log in and observed no visible result ("nothing happen").
- The user wants the UI improved, following `.agents` / `AGENTS.md`.
- The user wants the existing foundation initiative under
  `docs/2026-12-16-trading-dashboard-foundation/` used as the basis.

## Constraints and preferences stated

- Follow `AGENTS.md`, `.agents/skills/` (staff-engineer, corbi-ui, jakobs-law,
  ui-behavior, mermaid, svg), and the repo lint gate (`npm run check`).
- Use the foundation initiative docs (`request.md`, `spec.md`,
  `compare-contrast.md`, decisions, progress) as the source of truth.
- Keep the brand kit (`docs/brand/brand-kit.md`), heading law, evidence classes,
  shadcn + Stealth UI policy, and no-comments/no-fallbacks/no-backward-compat
  lint rules.

## Acceptance hints stated

- Login must produce a clear, visible outcome (success navigates; failure shows
  an actionable error).
- UI must be visibly improved over the current scaffold.
