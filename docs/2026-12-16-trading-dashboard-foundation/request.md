# Request — 2026-12-16 · trading-dashboard-foundation

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-trading-dashboard-foundation/` |
| Topic (one sentence) | Found the Corbi trading dashboard on Bun with three isolated layers (`app/frontend` React + TanStack + Vite, `app/backend` Hono, `app/domain` business logic), TradingView lightweight-charts + web-component widgets in a 90/10 chart|selector grid, shadcn + Stealth UI, an SVG skill and Corbi SVG logo, TradingView-inspired design, and BetterAuth RBAC login-only auth with an env-seeded admin. |
| Type | feature (founding scaffold + plan) |

## Verbatim request

### Message 1 — initial request

> i would like you to be a proper staff enginer = @.agents\skills\staff-engineer  = create the folder under docs/ and plane this for me! we will be using  https://github.com/tradingview/lightweight-charts install this library = get context on our .agents the rules and all that the skills and the tools/                                                                                      WE WILL BE IMPLEMENTING A REACT + TANSTACK VITE APP = PLEASE INSTALL THE LATEST! NOTICE THAT THE apps/ is organize and isolated = frontend | backend | our business logic! is properly isolated!!!                                                                                     Please install the lightweight charts! and install shadcn + stealth ui! and build me a ABAC BASE =BETTERAUTH (latest). AUTH + DASHBOARD! BUT PLEASE COMPARE AND CONTRAST WITH TOP STAR OPENSOURCE! COMPLETE ISOLATION AND ORGANIZATION! SCAFFOLD =WE WILL BE USING BUN! THE BACKEND WILL BE HONO!

### Message 2 — continuation

> pleas continue! use sub agents or /goal

### Message 3 — brand/intake answers and scope refinement (recorded from questionnaire)

> What should the app be named, and do you have a logo (primary, reversed, monochrome, icon-only)? → install a skill svg skill and create a svg logo and name this app Corbi
>
> What brand colors should the UI use? → lets go and follow trading view design!
>
> Heading and body fonts — any preference? → Pick from Fontshare (Recommended)
>
> What one-line feel should the product have? → focus on the dashboard first = proper auth and use skill jacobs law = making sure our auth have proper RBAC= LETS USE RBAC INSTEAD OF ABAC! PROPER LOGIN = FOR NOW HAVE A .env centric. no sign up! create a auto login later for our browser tool! focus on the looks first! stop worrying to much on the tehnicals i will explain in details what i want! web component https://www.tradingview.com/widget-docs/widget-formats/#how-to-identify-the-widget-type <-- grid 2:1 = 90 | 10 = charts | selector! https://www.tradingview.com/chart/
>
> Continue with the user's answers in mind.

## Context as stated by the user

- Use the `staff-engineer` skill: create the `docs/` initiative folder and plan first.
- Use the `jakobs-law` skill and compare/contrast with top open-source dashboards.
- Use the TradingView lightweight-charts library (`https://github.com/tradingview/lightweight-charts`).
- Use TradingView widgets in the **Web Component** format (per the linked widget-formats docs); follow TradingView's design (`https://www.tradingview.com/chart/`).
- App name: **Corbi**; create an `svg` skill and an SVG logo.
- Stack: latest React + TanStack + Vite frontend; Hono backend; Bun runtime/package manager.
- Layers: `app/` is isolated into frontend | backend | business logic (`app/domain`); never `apps/`.
- UI library policy: shadcn/ui base + Stealth UI for complex components.
- Auth: BetterAuth (latest) with **RBAC** (replaces the earlier ABAC request), proper login, env-centric credentials for now, **no sign-up**; auto-login for the browser tool comes later.
- Dashboard layout: charts 90% | selector 10% grid; focus on looks first.

## Constraints and preferences stated

- Hard requirements from the user's words:
  - Staff-engineer folder + plan in `docs/`.
  - Latest versions of the chosen stack; Bun for install/runtime.
  - Hono backend; React + TanStack + Vite frontend.
  - Complete layer isolation and organization under `app/` (no `apps/`).
  - Install `lightweight-charts`, shadcn, Stealth UI, BetterAuth.
  - RBAC with BetterAuth; login only; no sign-up; `.env`-centric credentials.
  - Compare and contrast against top open-source dashboards.
  - Corbi name, SVG logo via an SVG skill, TradingView design language, Fontshare fonts.
  - TradingView web-component widgets; 90% charts / 10% selector grid.
- Explicit deferral: auto-login for the browser tool is "later" — not part of this build.

## Acceptance hints stated

- "proper auth" with RBAC.
- "PROPER LOGIN = FOR NOW HAVE A .env centric. no sign up!"
- "focus on the looks first!"
- "grid 2:1 = 90 | 10 = charts | selector!"
- "COMPLETE ISOLATION AND ORGANIZATION!"
