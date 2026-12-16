# tools/browser — Corbi browser tool

Vercel's [`agent-browser`](https://github.com/vercel-labs/agent-browser)
CLI, wrapped with Corbi's engine × mode matrix:

| Engine | Mode | How it runs |
| --- | --- | --- |
| **Obscura** (default headless) | `--mode headless` | agent-browser spawns `obscura serve` (local binary) or attaches via CDP to a running/Docker Obscura. No window ever. |
| **Chrome** | `--mode headless --engine chrome` | Your installed Chrome, headless. Full Chrome fidelity, invisible. |
| **Chrome** (default headed) | `--mode headed` | Your installed Chrome with `--headed` — a visible window you can watch. |
| **Obscura** | `--mode headed` | **Impossible** — Obscura is headless-only; the tool errors clearly. |

Modes are strict: no silent engine substitution, ever. Missing pieces
fail loudly with install instructions from `check`, and are installed
only through `install` after asking permission (below).

This tool exists for the research steps of the `jakobs-law` /
`corbi-ui` skills: snapshot and screenshot top dashboards' live demos
(compare/contrast), and later, dogfooding Corbi's own UI. It uses the
agent-browser **CLI only** — deliberately no `skills add`; Corbi uses
custom skills only (`skill-creator`, `jakobs-law`, `staff-engineer`,
`corbi-ui`).

## Setup (one time)

```sh
# 1) agent-browser into tools/browser/node_modules (pinned 0.45.1)
npm --prefix tools/browser install

# 2) Obscura (headless) — pick one:
#    a) Local binary: download from
#       https://github.com/h4ckf0r0day/obscura/releases/latest
#       (Windows: obscura-x86_64-windows.zip) and put obscura(.exe)
#       in tools/browser/.bin/ or on PATH (or set OBSCURA_PATH).
#    b) Docker/remote: docker run -d --name obscura -p 127.0.0.1:9222:9222 \
#         h4ckf0r0day/obscura
#       then set OBSCURA_CDP_URL=http://127.0.0.1:9222

# 3) Chrome (headed): auto-detected at the standard install paths on
#    Windows/macOS, or google-chrome/chromium on PATH; override with
#    CHROME_PATH=/path/to/chrome.
```

Then verify everything:

```sh
node tools/browser/bin/corbi-browser.mjs check          # report
node tools/browser/bin/corbi-browser.mjs check --strict # exit 1 if a mode is unavailable
```

## Usage

```sh
# Headless (Obscura, default) — accessibility snapshot of a page, then close
node tools/browser/bin/corbi-browser.mjs snapshot https://example.com

# Headless Chrome — same fidelity as headed, no window
node tools/browser/bin/corbi-browser.mjs snapshot https://example.com --mode headless --engine chrome

# Headed (Chrome window) — watch it happen
node tools/browser/bin/corbi-browser.mjs snapshot https://app.example.com --mode headed

# Screenshot / PDF (saved under tools/browser/artifacts/ unless --out)
node tools/browser/bin/corbi-browser.mjs screenshot https://example.com --out shots/home.png --full
node tools/browser/bin/corbi-browser.mjs pdf https://example.com --out out/page.pdf

# Rendered text / heading outline (great for research notes)
node tools/browser/bin/corbi-browser.mjs text https://example.com
node tools/browser/bin/corbi-browser.mjs outline https://example.com

# Viewport + slow pages
node tools/browser/bin/corbi-browser.mjs screenshot https://example.com --width 1440 --height 1000

# Interactive session: the browser stays alive for reuse (THE RULE);
# drive it with follow-up commands, sweep with cleanup when done
node tools/browser/bin/corbi-browser.mjs snapshot https://example.com
node tools/browser/bin/corbi-browser.mjs run -- click @e1
node tools/browser/bin/corbi-browser.mjs run -- snapshot
node tools/browser/bin/corbi-browser.mjs close

# Anything else agent-browser can do (click, fill, eval, network, …)
node tools/browser/bin/corbi-browser.mjs run --mode headed run -- open https://example.com

# See the exact agent-browser commands without running them
node tools/browser/bin/corbi-browser.mjs screenshot https://example.com --dry-run

# Close ALL sessions (stale-browser sweep)
node tools/browser/bin/corbi-browser.mjs cleanup
```

Windows shortcut: `tools\browser\corbi-browser.cmd snapshot https://example.com`

Useful flags: `--mode`, `--session <name>` (default `corbi-browser`),
`--stealth` (Obscura fingerprint/tracker-blocking), `--chrome-path`,
`--obscura-path`, `--cdp-url`, `--close-after` (disposable session),
`--idle-timeout`, `--dry-run`.

Notes:

- In headless/Obscura mode, localhost URLs automatically get
  `OBSCURA_ALLOW_PRIVATE_NETWORK=1` (required by agent-browser's
  Obscura adapter for local dev pages).
- Screenshots/PDFs land in `tools/browser/artifacts/` (gitignored)
  unless `--out` is given.

## Session hygiene — THE RULE: reuse, don't respawn

Keep it simple. There is **one browser, one tab, reused**:

1. **Always reuse the canonical session** (`--session corbi-browser`,
   the default) and its active tab. Opening the next URL *navigates
   the same tab* — sequential work never spawns another instance.
   Inventing a new session name per task is exactly how a dozen
   Chromes pile up; don't.
2. **Don't close between commands.** One-shot commands
   (`snapshot`, `text`, `outline`, `screenshot`, `pdf`) leave the
   session open for the next call. Disposable behaviour is opt-in
   via `--close-after`.
3. **Stale sweeper #1 — idle timeout.** Launches carry
   `--idle-timeout 3m` by default, so a forgotten session
   self-closes instead of living for upstream's 1-hour default
   (headed Chrome is exempt upstream — rule 4 covers it; override
   with `--idle-timeout 0` to disable).
4. **Stale sweeper #2 — `cleanup`.** The manual broom:
   `agent-browser close --all` plus a remaining-Chrome-process
   report (informational — your own Chrome windows are never
   killed). Run it at the end of a task, or whenever `check`
   shows stray processes. Switching engine/mode on a live session
   also starts with `cleanup` (a daemon keeps its launch settings).
5. **Interactive flows** are just the same session continuing:
   `snapshot <url>` → `run -- click @e1` → `run -- snapshot` →
   eventually `cleanup` when truly done.

## If something is missing: install, but ask permission first

Nothing downloads silently. Policy for agents and humans alike:

1. Run `check` (or `--strict`) and read what is missing.
2. **Ask the user** before installing anything (which pieces, why).
3. Only then run `install` — interactively it prompts
   `Type y to continue`; non-interactively it refuses unless passed
   `--yes` (which asserts the user agreed):

```sh
node tools/browser/bin/corbi-browser.mjs install            # prompts (TTY)
node tools/browser/bin/corbi-browser.mjs install --yes      # user already agreed
node tools/browser/bin/corbi-browser.mjs install --obscura --yes          # just Obscura
node tools/browser/bin/corbi-browser.mjs install --all --yes              # + Chrome for Testing
```

`install` can fetch: agent-browser via npm into `tools/browser/`,
the Obscura binary for your platform into `tools/browser/.bin/`, and
(optionally, `--chrome-testing`) Chrome for Testing via
`agent-browser install`. It never installs system Chrome itself —
install Google Chrome manually or set `CHROME_PATH`.

## Limitations (from upstream docs, verified 2026-12-16)

- Obscura via agent-browser is **experimental**: known accessibility
  naming, hidden-element, iframe, and screenshot-fidelity gaps vs
  Chrome. A successful CDP connection is not Chrome parity — use
  headed Chrome when fidelity matters.
- Obscura: no extensions, persistent profiles, storage state, file
  access, headed mode, or proxy bypass; stealth needs a stealth build.
- Chrome (headless or headed) uses your real Chrome binary via
  `--executable-path` (no Chrome-for-Testing download needed). If
  system Chrome is missing, `install --chrome-testing` is the
  fallback path agent-browser itself provides.

## Layout

```text
tools/browser/
├── bin/corbi-browser.mjs   CLI: check / snapshot / text / outline / screenshot / pdf / close / run
├── lib/modes.mjs           Pure mode resolution (Chrome / Obscura / agent-browser) + launch args/env
├── tests/modes.test.mjs    Node --test unit tests (no browser launched)
├── package.json            Pins agent-browser 0.45.1 (the only dependency)
└── .bin/                   Optional local obscura binary (gitignored)
```

Tests: `npm --prefix tools/browser test`
