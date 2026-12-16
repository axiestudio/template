# Domain — business logic core

Status: scaffolded — framework-free RBAC matrix (admin/analyst/viewer), shared
API/session contracts, TradingView instrument catalog, and Bun tests.

Owns the business logic: entities, rules, invariants, and
use-cases/services, plus the ports (interfaces) the backend adapters
implement. Pure and framework-free — no HTTP, no UI, no database
imports; testable in isolation.

Rules:

- Imports nothing from `app/frontend/` or `app/backend/`.
- Shared contracts (types/schemas both sides consume) are exported
  from here, so frontend and backend agree by construction.
- Every non-trivial rule lands with tests next to it.
