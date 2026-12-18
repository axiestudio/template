# tools/toonz — OpenToonz bridge (2D animation)

Upstream: <https://github.com/opentoonz/opentoonz>

OpenToonz is the 2D animation studio in the motion tool tier. This tool wraps
its two binaries (`tcomposer` for rendering, `toonz` for the editor), inspects
text TNZ scene XML, and never installs without asking the human.

## Commands

```sh
node tools/toonz/bin/toonz-tool.mjs check [--strict]
node tools/toonz/bin/toonz-tool.mjs install [--yes]       # permission-gated
node tools/toonz/bin/toonz-tool.mjs inspect <file.tnz> [--json]
node tools/toonz/bin/toonz-tool.mjs render <file.tnz> --out <dir> [--from N --to N]
node tools/toonz/bin/toonz-tool.mjs run -- <tcomposer args...>
node tools/toonz/bin/toonz-tool.mjs gui -- <toonz args...>
```

## Install gate

`install` prints its plan and exits 2 without `--yes` (or a TTY confirm).
Binaries resolve from, in order: `OPENTOONZ_BIN_DIR`, `tools/toonz/.bin/`
(gitignored), `PATH`, standard install dirs.

## Status (2026-12-18)

- Verified: `check` (missing-binary path), `install` plan + refusal, `inspect`
  on `fixtures/corbi-demo.tnz` (columns, levels, range, missing drawings),
  `render` missing-`tcomposer` failure, `run` usage failure.
- Not run: a real `tcomposer` render (OpenToonz is install-gated; the user
  chose to keep installs closed on 2026-12-18).
