# Frontend — presentation only

Status: preparing (no product code yet; scaffolded at bootstrap).

Owns everything the user sees and touches: routes, pages, components
(shadcn/ui base + Stealth UI for complex pieces — see
`docs/lint-policy.md`), layout, styling tokens from the brand kit.

Rules:

- Presentation and interaction only. No business rules here — those
  live in `app/domain/` and are reached through the backend API.
- Talks to `app/backend/` over its API contracts; never imports
  backend or database code.
- UI work follows `@corbi-ui` (brand gate, heading law, less words)
  and `@ui-behavior` (interaction behavior evidence).
