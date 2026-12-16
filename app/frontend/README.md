# Frontend — presentation only

Status: scaffolded — React 19 + TanStack Router/Query + Vite 8 + Tailwind v4
frontend with shadcn/Stealth UI components, BetterAuth login, and the
TradingView/lightweight-charts dashboard.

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
