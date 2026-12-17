# tools/font — Corbi Grotesk typeface

Original, self-hosted typeface for Corbi, generated from scratch with
[FontForge](https://github.com/fontforge/fontforge). No third-party font
files or Fontshare links are used by the app.

## Family

| File | Weight | Stroke (per 1000 em) |
| --- | --- | --- |
| `CorbiGrotesk-Regular.{ttf,woff2}` | 400 | 82 |
| `CorbiGrotesk-Medium.{ttf,woff2}` | 500 | 100 |
| `CorbiGrotesk-SemiBold.{ttf,woff2}` | 600 | 118 |
| `CorbiGrotesk-Bold.{ttf,woff2}` | 700 | 146 |

Output lives in `app/frontend/public/fonts/` and is served at `/fonts/…`.
The frontend loads the family through `@font-face` in
`app/frontend/src/styles.css`; `--font-sans` and `--font-heading` both map to
`"Corbi Grotesk"`.

## Design

- Geometric grotesk with high x-height (520), cap height 700, ascender 730,
  descender −190, 1000 upm.
- Monoline circular stroke (butt caps, miter joins) expanded with FontForge's
  `glyph.stroke("circular", width, "butt", "miter")`; solid geometric
  diagonals and dots are unioned with `removeOverlap()` and `correctDirection()`.
- Rounded-square bowls for B/D/P/R, double-storey `a`, single-storey `g`,
  tabular digits (fixed 600-unit advance), original `@ # $ % &` and symbols.
- Coverage: ASCII 0x20–0x7E plus U+00A0 (NBSP), U+00B7 (·), U+00D7 (×),
  U+2013 (–), U+2014 (—), U+2018/2019/201C/201D (quotes), U+2026 (…),
  U+2022 (•).

## URLs

- FontForge upstream (source, issues): **https://github.com/fontforge/fontforge**
- Release used for the portable Windows build: **https://github.com/fontforge/fontforge/releases/tag/20230101**
- innoextract (portable extractor): **https://github.com/dscharrer/innoextract/releases/tag/1.9**

## Tool CLI — `bin/font-tool.mjs`

```sh
node tools/font/bin/font-tool.mjs check          # locate ffpython + fontforge, report fonts
node tools/font/bin/font-tool.mjs check --strict # exit 1 unless the full toolchain is usable
node tools/font/bin/font-tool.mjs install        # portable FontForge into tools/font/.bin (ASKS first)
node tools/font/bin/font-tool.mjs generate       # regenerate all four weights into the app
node tools/font/bin/font-tool.mjs generate --out <dir>
node tools/font/bin/font-tool.mjs run -- <args...>     # FontForge CLI passthrough
node tools/font/bin/font-tool.mjs python -- <args...>  # ffpython passthrough
```

Binary resolution order: `FONTFORGE_PYTHON` / `FONTFORGE_PATH` env override →
repo-local `tools/font/.bin` → `PATH` → standard install dir
(`C:\Program Files\FontForgeBuilds\bin`, `/Applications/FontForge.app`).
Missing binaries fail loudly with the exact install command; there is no
silent default.

### Installing — ask the human first

`install` is permission-gated by design: without `--yes` it prints the plan
and stops (or prompts on a TTY). No agent may run `install --yes` without the
human's explicit approval. On Windows it performs the no-admin portable
install below into `tools/font/.bin/app/bin/` (`tools/font/.bin` is
gitignored). On macOS/Linux it prints the package-manager instruction instead
(`brew install fontforge`, `sudo apt install fontforge`).

Portable FontForge without admin (Windows, what `install` automates):

The FontForge 2025 Inno Setup installer requires admin and its Inno revision is
not readable by innoextract 1.9. The 2023-01-01 Windows installer extracts
cleanly with [innoextract](https://github.com/dscharrer/innoextract):

1. Download `FontForge-2023-01-01-Windows.exe` from
   `https://github.com/fontforge/fontforge/releases/tag/20230101` and
   `innoextract-1.9-windows.zip` from
   `https://github.com/dscharrer/innoextract/releases/tag/1.9`.
2. `innoextract.exe -e -d tools/font/.bin FontForge-2023-01-01-Windows.exe`
3. Run `tools/font/.bin/app/bin/fontforge.exe -version` or
   `tools/font/.bin/app/bin/ffpython.exe tools/font/generate_corbi_grotesk.py`.
   The bundled DLLs in `app\bin` cover GTK/Cairo/Pango/WOFF2 — no system
   install or admin rights needed.

## Generation

The generator is `tools/font/generate_corbi_grotesk.py` and requires FontForge's
Python (`ffpython`):

```sh
node tools/font/bin/font-tool.mjs generate
# or directly with a custom output folder:
ffpython tools/font/generate_corbi_grotesk.py path/to/out
```

It writes TTF then re-opens each TTF to emit WOFF2 (FontForge bundles
libwoff2). All weights are regenerated in one run.

## License

Corbi Grotesk is an original work created for this repository; the generated
TTF/WOFF2 files are free to use within the Corbi project.
