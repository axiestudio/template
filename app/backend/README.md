# Backend — transport only

Status: scaffolded — Hono 5 on Bun with BetterAuth 1.7 RBAC (env-seeded admin,
login-only, no sign-up), SQLite persistence, and guarded REST endpoints.

Owns the API boundary: routes/controllers, request validation at the
edge, authentication/authorization checks, and calling into the
domain. It translates between the frontend's HTTP world and the
domain's language — nothing more.

Rules:

- No business rules here. If a decision needs domain knowledge, it
  belongs in `app/domain/` behind a service/use-case call.
- Persistence adapters (database clients, external services) sit
  behind domain ports; the domain never imports framework code.
- API shapes follow `@jakobs-law` conventions (conventional REST,
  one error envelope, evidence from `tools/` pipeline reports).
