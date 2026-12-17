# tools/svg — Corbi SVG tool (Inkscape)

Inkscape CLI wrapper for SVG work in this repository: rasterize SVGs to PNG
for visual checks, export plain SVG, or pass any Inkscape argument straight
through.

## URLs

- Inkscape upstream (source, issues, merge requests) — **GitLab**:
  **https://gitlab.com/inkscape/inkscape**
- Official downloads / release notes / site: **https://inkscape.org/**
- Windows portable x64 archive (version pinned by the tool):
  https://inkscape.org/release/inkscape-1.4.4/windows/64-bit/compressed-7z/dl/

## Tool CLI — `bin/svg-tool.mjs`

```sh
node tools/svg/bin/svg-tool.mjs check          # locate the Inkscape CLI + version
node tools/svg/bin/svg-tool.mjs check --strict # exit 1 when Inkscape is unavailable
node tools/svg/bin/svg-tool.mjs install        # portable Inkscape into tools/svg/.bin (ASKS first)
node tools/svg/bin/svg-tool.mjs export in.svg out.png --width 1600
node tools/svg/bin/svg-tool.mjs optimize in.svg out.svg
node tools/svg/bin/svg-tool.mjs run -- --query-all in.svg
```

Binary resolution order: `INKSCAPE_PATH` env override → repo-local
`tools/svg/.bin` (`inkscape/bin/inkscape.com` on Windows, `bin/inkscape`
elsewhere) → `PATH` → standard install dir (`C:\Program Files\Inkscape\bin`,
`/Applications/Inkscape.app/Contents/MacOS/inkscape`). Missing binaries fail
loudly with the exact install command; there is no silent default.

On Windows the tool prefers the console launcher `inkscape.com` so command
output is captured; `inkscape.exe` (GUI launcher) is the second choice.

## Installing — ask the human first

`install` is permission-gated by design: without `--yes` it prints the plan and
stops (or prompts on a TTY). **An agent must ask the human before running
`install --yes`.** It never installs system-wide and never touches admin-only
paths.

Options for the human to choose from:

1. **Portable archive (what `install --yes` does on Windows)** — downloads the
   pinned Inkscape 1.4.4 x64 `.7z` from inkscape.org into a temp folder and
   extracts it to `tools/svg/.bin/inkscape/` (gitignored). No admin rights.
   `7z` from PATH or `C:\Program Files\7-Zip` is used; if neither exists the
   tool downloads the standalone `7zr.exe` from https://www.7-zip.org/a/7zr.exe.
2. **Official installer** — MSI/EXE from https://inkscape.org/release/ (may
   need admin; puts `inkscape` on `PATH`).
3. **winget** — `winget install Inkscape.Inkscape` (may need admin).
4. **Package manager on macOS/Linux** — `brew install --cask inkscape`,
   `sudo apt install inkscape`; the tool prints this instead of downloading.

Bumping the Inkscape release is one constant (`INKSCAPE_RELEASE`) in
`bin/svg-tool.mjs`; the download link is read live from the inkscape.org
release page, never hardcoded per build.

## Outputs

`export` and `optimize` write to the path you pass (`--out` or second
positional argument); without one they write a timestamped file under
`tools/svg/artifacts/` (gitignored).
