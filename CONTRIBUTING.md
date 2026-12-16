# Contributing

Thanks for helping build Corbi. This repo is a template as much as a
product — changes should leave it cleaner than they found it.

## Before you start

1. Read `AGENTS.md` — it is the cascading prompt (staff-engineer
   spec flow, skill routing, standing rules).
2. Substantive work gets a staff-engineer folder:
   `docs/<YYYY-MM-DD>-<focus>/` with verbatim `request.md`, detailed
   `spec.md`, and `progress/` evidence entries.

## Development

```sh
npm run check   # structure check + lint + lint tests — must be green
```

- Engineering rules live in one place: `docs/lint-policy.md`
  (enforced by the oxlint plugin in `tools/oxlint/`).
- No comments in code, no fallbacks or silent defaults, no
  backward-compatibility shims — the lint gate enforces this.
- UI copy is terse: labels, values, states, actions. One H1 per
  view; never an H2→H1→H2 sandwich (see `corbi-ui` skill).
- Code layers stay separate: `app/frontend` (presentation),
  `app/backend` (transport), `app/domain` (business logic).

## Pull requests

- `npm run check` green; relevant tool suites green
  (`npm --prefix tools test`, `tools/browser`, `tools/rename`).
- Describe what changed and paste verification output — evidence,
  not assertions.
- One concern per PR.

## Questions

Open an issue with the templates in `.github/ISSUE_TEMPLATE/`.
