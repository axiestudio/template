# Corbi lint policy

Corbi's engineering rules are enforced by a custom oxlint JS plugin in
`tools/oxlint/`. Every rule is an error in `.oxlintrc.json`, and the plugin's
own source and tests are linted by the same policy.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Lint the repository with oxlint and the `corbi/*` rules |
| `npm run lint:fix` | Apply autofixes (currently removes comments) |
| `npm run test:lint` | Run the RuleTester suite for the plugin |
| `npm run check:structure` | Fail if any `apps/` directory exists |
| `npm run check` | Full gate: structure check, lint, plugin tests |

## Rules

### `corbi/no-comments`

Comments are banned. The rule reports every line, block, JSX, and JSDoc comment
via `sourceCode.getAllComments()`.

- Explain intent through code, names, and types instead of comments.
- `npm run lint:fix` removes comments. When removing a comment would join two
  tokens, the fixer inserts a single space.

### `corbi/no-backward-compat`

Backward-compatibility code is banned. Old APIs are deleted, not kept alive.

Flagged:

- Identifiers, declarations, parameters, destructuring keys, properties,
  methods, class/interface/type/enum names, enum members, import/export names
  and aliases, and member accesses whose camelCase, snake_case, kebab-case, or
  path words match: `legacy`, `legacies`, `deprecated`, `deprecation`,
  `deprecations`, `backcompat`, `backwardcompat`, `backwardscompat`, `compat`,
  `compats`, `compatibilities`, `compatibility`, `compatible`, `shim`, `shims`,
  `shimmed`, `shimming`, `polyfill`, `polyfills`, `polyfilled`, `polyfilling`.
- Module sources in `import`/`export ... from`, dynamic `import()`, and
  `require()` whose path segments contain one of those words.
- Any comment containing `@deprecated`.

### `corbi/no-fallbacks`

Fallback values and silent defaults are banned. Required input must be present
or the code must fail loudly.

Flagged:

- `??` anywhere.
- `||` used to produce a value, such as `const port = env.PORT || 3000`,
  `return a || b`, or `value || "default"`. `||` is allowed only when the whole
  expression is a boolean test (`if`, `while`, `do ... while`, `for`, ternary
  condition, or operand of `!`).
- `||=` and `??=`.
- Default values in function parameters and destructuring.
- Ternaries whose condition is an absence check: `x == null`, `x === undefined`,
  `x !== null`, `typeof x === "undefined"`, or `!x`.
- `catch` blocks that are empty, or that return a default literal, empty
  array/object, `undefined`, or `void` without a `throw` in the same block.
- Identifiers and property names whose words include `fallback` or `fallbacks`.

### `corbi/ui-library-policy`

shadcn/ui is the base UI library. Complex components come from Stealth UI.
Both are copied as source into `components/ui/` and imported through
`@/components/ui/<name>`.

- Add a Stealth UI component with
  `npx shadcn@latest add @stealth/<name>` or
  `npx shadcn@latest add https://stealth.pm/r/<name>.json`, then import it from
  the local `components/ui` directory.
- `shadcn` is a CLI, not a runtime import. `stealth-ui` and `@stealth/*` are
  registry aliases, not runtime imports.
- Banned everywhere, including inside `components/ui/`: MUI (`@mui/*`), Chakra
  UI (`@chakra-ui/*`), Mantine (`@mantine/*`), HeroUI (`@heroui/*`), NextUI
  (`@nextui-org/*`), Ant Design (`@ant-design/*`, `antd`), Fluent UI
  (`@fluentui/*`), Blueprint (`@blueprintjs/*`), Carbon (`@carbon/*`,
  `carbon-components-react`), Tremor (`@tremor/*`, `tremor`), Geist
  (`@geist-ui/*`), Amplify UI (`@aws-amplify/*`), Polaris
  (`@shopify/polaris`), PatternFly (`@patternfly/*`), Vaadin (`@vaadin/*`),
  Ariakit (`@ariakit/*`), Ark UI (`@ark-ui/*`), Zag (`@zag-js/*`), Bootstrap /
  reactstrap (`bootstrap`, `react-bootstrap`, `reactstrap`), PrimeReact,
  Semantic UI React, Grommet, Rebass, Theme UI (`theme-ui`, `@theme-ui/*`),
  DaisyUI, RSuite, and React Aria / Stately / Spectrum packages via `react-aria`,
  `react-aria-components`, `react-stately`, `@react-aria/*`, `@react-stately/*`,
  `@react-spectrum/*`, `@react-types/*`.
- Allowed only inside `components/ui/` (component source): `@radix-ui/*`,
  `radix-ui`, `@base-ui/*`, `@base-ui-components/*`, `@headlessui/*`,
  `@floating-ui/*`, `cmdk`, `vaul`, `sonner`, `react-day-picker`,
  `embla-carousel-react`, `react-resizable-panels`, `input-otp`, `recharts`.
  App code importing these directly is reported.
- Rule options: `allow` (extra package patterns) and `uiDirectory` (default
  `components/ui`).

Example override in `.oxlintrc.json`:

```json
"corbi/ui-library-policy": [
  "error",
  { "allow": ["recharts"], "uiDirectory": "src/components/ui" }
]
```

### `corbi/no-apps-directory`

`apps/` does not exist in Corbi; application code belongs under `app/`, and the
repository is still in preparation. The rule reports any linted file whose path
relative to the working directory contains an `apps` segment.

Two guards enforce this:

- The lint rule catches files inside `apps/` when oxlint runs.
- `tools/check-structure.mjs` walks the repository and fails if any `apps`
  directory exists at any depth. It skips `node_modules`, `.git`, `dist`,
  `build`, `.next`, `coverage`, and `.cache`. It runs in `npm run check` before
  lint.

## Configuration

`.oxlintrc.json` registers `./tools/oxlint/plugin.mjs` as plugin `corbi`,
enables the `correctness` category, and turns on all five rules as errors.

`ignorePatterns` excludes dependencies, build output, and the existing dashboard
pipeline under `tools/` (`tools/bin`, `tools/lib`, `tools/tests`,
`tools/config`, `tools/fixtures`, `tools/reports`, `tools/.cache`) so that work
is not modified by lint. `tools/oxlint/` and `tools/check-structure.mjs` are
linted.

Because the plugin is linted by its own rules, some names are deliberately
neutral and rule keys in `tools/oxlint/plugin.mjs` are computed properties.
Keep it that way when adding rules.

## Adding or changing a rule

1. Add the rule module in `tools/oxlint/rules/` with no comments and neutral
   exported identifiers.
2. Register it in `tools/oxlint/plugin.mjs` using a computed key.
3. Enable it in `.oxlintrc.json`.
4. Add valid/invalid cases in `tools/oxlint/tests/*.test.mjs` using
   `RuleTester` from `oxlint/plugins-dev` and `node:test`.
5. Run `npm run check`.
