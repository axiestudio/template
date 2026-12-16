# Decision record — TanStack Query + TanStack Router instead of Redux Toolkit

## The convention and its evidence class

- **Convention:** Redux Toolkit is used by 5/10 (50%) of the sampled
  dashboards — a measured default. TanStack Query was detected in 1/10 (10%).
- **Class:** `deviation` (<25% adoption of TanStack Query; Redux Toolkit at
  50% is the default).
- **Evidence:** `tools/reports/2026-12-16-dashboard-benchmark.md`, Data
  fetching / state section (N=10: Redux Toolkit 5/10, Axios 3/10, TanStack
  Query 1/10). Chunking/pagination evidence cites `@tanstack/react-table`
  in Metabase and `@tanstack/react-virtual` in Grafana (behavior report N=10,
  Chunking row).
- **User direction:** "WE WILL BE IMPLEMENTING A REACT + TANSTACK VITE APP".

## Corbi's deviation

Frontend state uses TanStack Router (file-based routes + typed guards) and
TanStack Query (server state: session, instruments, users, role mutation);
no Redux store is added.

## Why

Explicit user decision, and the app's state is overwhelmingly server state
(session, instruments, users) backed by a small REST API — TanStack Query
fits that shape without a global store. Jakob's Law is preserved at the
behavior layer: the shell, routes, and interaction patterns match the sampled
dashboards even though the state library differs.

## Cost to users

None directly; users see the same navigation/session behavior. Engineering
cost: contributors unfamiliar with TanStack Router/Query must learn
`beforeLoad` guards and query options.

## Softening the change

Keep route and component structure conventional (sidebar + topbar + route
files under `src/routes/`); ship the shared query options in one module
(`src/lib/queries.ts`) and document commands in README.

## Review trigger

Re-check if a new feature needs cross-page derived client state that TanStack
Query cannot express cleanly; revisit the data-fetching decision at that time.
