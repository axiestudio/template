# Decision record — shadcn/ui + Stealth UI instead of measured libraries

## The convention and its evidence class

- **Convention:** the sampled dashboards use Ant Design 2/10 (20%), Material
  UI 2/10 (20%), shadcn/ui 2/10 (20%), Mantine 1/10 (10%), Radix UI 1/10
  (10%), Bootstrap 1/10 (10%) — no single UI library reaches 50%; shadcn/ui
  sits at 20% (<25%, deviation range).
- **Class:** `hard` Corbi constraint overriding the frequency signal (also a
  deviation from the measured library mix).
- **Evidence:** `tools/reports/2026-12-16-dashboard-benchmark.md`, UI
  libraries section (N=10); `docs/lint-policy.md` `corbi/ui-library-policy`.
- **User direction:** "install shadcn + stealth ui!".

## Corbi's deviation

UI components are shadcn/ui base primitives plus Stealth UI components for
complex pieces, copied as source into `app/frontend/src/components/ui/` and
imported only through `@/components/ui/<name>`. MUI, Chakra, Mantine, Ant
Design, Bootstrap, React Aria, etc. are lint-banned.

## Why

Repo hard constraint (`docs/lint-policy.md`) and explicit user instruction.
Source-copied components let Corbi apply the brand kit tokens (TradingView
palette + Fontshare fonts) and the no-comments/no-fallbacks lint rules
directly, instead of fighting a prebuilt theme.

## Cost to users

Visual convention still follows the majority patterns (sidebar, topbar, tabs,
confirmation dialogs, semantic badges, toasts, skeletons, focus rings), so
users' mental models carry over. Engineering cost: copied component code must
be maintained and cleaned for the lint policy.

## Softening the change

Map shadcn/Stealth CSS variables to the brand-kit roles once in
`src/styles.css`; keep component variants aligned with the evidence-backed
patterns (primary CTA, semantic badges, overflow menus). Use Stealth UI for
complex pieces (app shell/sidebar, command palette, stat tiles) and shadcn for
base controls.

## Review trigger

If a Stealth/shadcn component cannot satisfy a documented interaction without
violating lint rules, record a replacement decision (still within the
shadcn + Stealth policy) rather than introducing a banned library.
