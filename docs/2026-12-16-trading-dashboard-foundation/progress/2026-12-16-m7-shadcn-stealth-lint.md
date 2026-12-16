# 2026-12-16 — M7 shadcn + Stealth UI integration and lint compliance

| Field | Value |
| --- | --- |
| Milestone | M7 — shadcn + Stealth UI integration and lint compliance cleanup |
| Spec refs | §6 REQ-9/12, §8.2; AC-9/10 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- Ran `shadcn init -t vite -b base -p nova` (shadcn 4.24.1, Base UI primitives,
  Tailwind v4 CSS variables) — aligned with Stealth UI's Base UI dependency.
- Added shadcn base components (button, input, label, card, badge, tabs, alert,
  table, dialog, alert-dialog, select, dropdown-menu, tooltip, sonner, separator).
- Added Stealth UI components `spinner`, `skeleton`, `empty-state` via
  `shadcn add @stealth/...`; Stealth registry delivered `src/styles/stealth.css`,
  `src/lib/cn.ts`, `src/lib/motion.ts`; trimmed unused Stealth skeleton presets
  to the pieces used and remapped all Stealth tokens to brand-kit values.
- Rewrote `src/styles.css` with brand tokens → Tailwind v4 `@theme` → shadcn CSS
  variables, Fontshare families, type scale, reduced-motion, and TradingView
  widget and chart palette values; removed Geist font/next-themes/cn dependencies.
- Cleaned 58 initial lint violations in generated UI source (comments autofixed;
  destructuring defaults, `??`, `||` value fallback removed; Base UI APIs passed
  required props explicitly). Added generated `routeTree.gen.ts` to oxlint
  `ignorePatterns` (never hand-edited).
- App code imports UI only through `@/components/ui/*`; `sonner` toast re-exported
  through `components/ui/sonner`.

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/components.json` | shadcn config (base-nova, Tailwind v4, aliases) |
| `app/frontend/src/components/ui/*.tsx` | 15 shadcn + 3 Stealth components cleaned for policy |
| `app/frontend/src/styles.css`, `src/styles/stealth.css` | brand token layer |
| `app/frontend/src/lib/{cn,motion,utils}.ts` | cleaned helpers |
| `.oxlintrc.json` | ignore generated `app/frontend/src/routeTree.gen.ts` |
| `app/frontend/package.json` | removed Geist/next-themes; shadcn moved to devDependencies |

## Verification

```text
npm run lint:fix && npm run lint (after cleanup):
  Found 0 warnings and 0 errors.
  Finished in 345ms on 78 files with 101 rules using 8 threads.

npm run check:
  Structure OK: no apps/ directory. Application code stays under app/.
  oxlint: 0 warnings, 0 errors (78 files, 101 rules)
  node --test tools/oxlint/tests/*.test.mjs: 98 pass, 0 fail

Dependency check: app code imports banned primitives none; UI imports use
  @/components/ui/* paths; shadcn/stealth registry aliases never imported.
```

## Decisions and blockers

- Decisions: chose the Base UI `base-nova` shadcn preset (same primitive family
  as Stealth); installed Stealth `spinner`, `skeleton`, `empty-state` because
  larger Stealth components (sidebar/user-menu/command-palette) carry hundreds of
  defaults/`??` that conflict with the centralized lint policy; the app shell is
  composed from shadcn primitives + brand tokens instead. Stealth tokens remapped
  to brand kit rather than shipping Stealth's default palette.
- Blockers: none. Trade-off recorded: remaining Stealth components can be added
  later with the same cleanup pattern.

## Next

- M8 — final verification + graduation.
