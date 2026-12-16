# tools/rename — rebrand Corbi to your project name

Template tool: when you copy this repo for a new project, this renames
`Corbi` to your new name **everywhere it matters in `.agents/`** —
skill contents, file names, and skill directory names (`corbi-ui/` →
`<new>-ui/`), including references between skills.

## Usage

```sh
# Dry-run plan (default — nothing changes)
node tools/rename/bin/rename.mjs --to testapp

# Apply
node tools/rename/bin/rename.mjs --to testapp --yes

# Return it to Corbi (swap --from/--to; round-trip tested)
node tools/rename/bin/rename.mjs --from testapp --to corbi --yes
```

Options: `--to <name>` (required; any case/spacing, slugified for
paths), `--from <name>` (default `corbi`), `--root <dir>` (default:
repo `.agents/`), `--yes` (apply; without it, plan only).

## What it renames

- All case variants as whole words: `corbi` → `testapp`,
  `Corbi` → `Testapp` (multiword: `Nova Dash`), `CORBI` → `TESTAPP`
- Hyphenated slug segments: `corbi-ui` → `testapp-ui`,
  `corbi-browser` → `testapp-browser`
- File names and **directory names** containing the old slug
  (deepest first; refuses to overwrite an existing target)
- Text files only (`.md .txt .json .yml .yaml .toml`); binaries,
  `.git`, and `node_modules` are skipped

Unrelated words containing the substring (`corbillon`) are untouched
(word boundaries), and a dry-run plan lists every file + replacement
count before anything is written — review it, then `--yes`.

## Scope notes

- Default scope is `.agents/` — skills are the identity surface of the
  template: skill IDs, frontmatter names, cross-references.
- To rebrand wider (root README, docs, tools), pass `--root` with a
  larger directory deliberately, and expect to hand-review prose:
  mechanical replacement renames the word, not the sentences around it.
- Renaming is reversible by swapping `--from`/`--to` (verified by the
  unit-test round-trip and by live forward/back runs on this repo).

## Tests

```sh
npm --prefix tools/rename test
```
