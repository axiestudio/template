# AGENTS.md — Corbi (template repo, preparing)

Read this first, every session. It is the top of the cascading prompt:
it routes you to the right skill/tool before you touch anything.

## Cascading prompt (follow in order)

1. **This file** — rules, routing, and the fresh-repo bootstrap below.
2. **Decide fresh or not.** If the FRESH-REPO BOOTSTRAP section exists
   *and* the repo is still fresh (criteria in that section), run the
   bootstrap first. Otherwise go straight to step 3.
3. **Staff-engineer skill** (`@staff-engineer`) for every substantive
   request: create/reuse `docs/<YYYY-MM-DD>-<focus>/` with `request.md`
   (verbatim prompt), `spec.md` (filled before implementation), and
   `progress/` (board + dated evidence entries).
4. **Research as the spec requires**, before designing:
   - UI/visual work → `@corbi-ui` (brand kit, heading law, compare/contrast)
   - Behavior over time (loading, feedback, forms, errors) → `@ui-behavior`
   - Mental-model/pattern choices → `@jakobs-law`
   - Evidence → `node tools/bin/run-pipeline.mjs --limit 10` and
     `node tools/bin/run-ui-behavior-pipeline.mjs --limit 10` (read the
     newest `tools/reports/*-dashboard-benchmark.md` and
     `tools/reports/*-ui-behavior-benchmark.md`)
   - Live pages/demos → `node tools/browser/bin/corbi-browser.mjs snapshot <url>`
     (headless Obscura) or `--mode headed` (Chrome window)
   - Diagrams in docs → `@mermaid` (proper Mermaid, no slop)
5. **Build milestone by milestone**; append a progress entry with real
   verification output per milestone; update the board. No evidence,
   no `done-verified`.

## FRESH-REPO BOOTSTRAP — ONLY WHILE FRESH (delete this whole section when graduated)

This repo is a **fresh template**: the app will be built here, then
this setup reused for another project. It is fresh while **all** hold:
`app/frontend/`, `app/backend/`, and `app/domain/` contain no product
code (layer READMEs only), there is no `docs/brand/brand-kit.md`, and
`README.md` says "preparing".

While fresh, before any implementation:

1. Load the **staff-engineer** skill and open the founding initiative
   folder under `docs/<YYYY-MM-DD>-<focus>/` (request verbatim, spec,
   progress) — this is the starting prompt of the cascade.
2. Run the **corbi-ui brand intake (Step 0)** and ask the user:
   logo (files/variants), colors (hexes or reference brand), fonts
   (heading + body, or permission to pick from fontshare.com), tone.
   Record answers in `docs/brand/brand-kit.md` (template in the
   `corbi-ui` skill). Do not invent brand values silently.
3. Research: pipeline report + browser-tool passes over top demos;
   fill compare/contrast tables in the initiative spec.
4. Scaffold the app (`app/frontend/` presentation, `app/backend/`
   transport, `app/domain/` business logic) per the spec.

**Graduation (remove the bootstrap):** once the app is scaffolded and
the brand kit is filled, delete this entire section from `AGENTS.md`,
update `README.md` status, and log graduation in the founding
initiative's `progress/`. A bootstrapped repo must not keep asking
founding questions.

<!-- END FRESH-REPO BOOTSTRAP -->

## Skill routing

| Situation | Skill |
| --- | --- |
| Any substantive request / feature / bug / refactor | `staff-engineer` first |
| Creating a new skill | `skill-creator` |
| Choosing patterns users already know | `jakobs-law` |
| Any UI, brand, color, font, typography, or layout work | `corbi-ui` (brand gate before pixels) |
| Interaction behavior over time (loading, feedback, onboarding, motion, errors) | `ui-behavior` (Laws of UX evidence classes) |
| Any diagram in Markdown | `mermaid` (proper Mermaid, anti-slop) |

Custom skills only — never install external skill packs into this repo.

## Tools

| Tool | Use |
| --- | --- |
| `tools/` pipelines | Top-starred dashboard benchmark (UI/API/organization) + UI-behavior benchmark (Laws of UX). `node tools/bin/run-pipeline.mjs --limit 10`, `node tools/bin/run-ui-behavior-pipeline.mjs --limit 10`; tests: `npm --prefix tools test` |
| Lint gate (centralized) | `docs/lint-policy.md` + `tools/oxlint/` + `tools/check-structure.mjs`. `npm run check` is THE repo gate — do not restate or override it piecemeal |
| `tools/browser/` | agent-browser wrapper. `headless` = Obscura (or `--engine chrome` headless), `headed` = Chrome. Doctor: `node tools/browser/bin/corbi-browser.mjs check --strict`; commands: `snapshot`, `text`, `outline`, `screenshot`, `pdf`, `run -- …`, `close`, `cleanup`. RULE: reuse the one canonical session/tab — navigate it, never respawn per command; idle timeout + `cleanup` sweep staleness; missing pieces install only via `install` after asking the user |
| `tools/font/` | Font creator: FontForge wrapper + typeface generator. Doctor: `node tools/font/bin/font-tool.mjs check --strict`; commands: `install` (asks the human first), `generate [outDir]`, `run -- …`, `python -- …`; upstream https://github.com/fontforge/fontforge. Binary lives in gitignored `tools/font/.bin/` |
| `tools/svg/` | SVG tool: Inkscape wrapper. Doctor: `node tools/svg/bin/svg-tool.mjs check --strict`; commands: `install` (asks the human first), `export in.svg [out]` (PNG), `optimize in.svg [out]`, `run -- …`; upstream (GitLab) https://gitlab.com/inkscape/inkscape, downloads https://inkscape.org/. Binary lives in gitignored `tools/svg/.bin/` |
| `tools/motion/` | 3D + animation + physics studio (zero-dep): `mesh-tool.mjs` (models → GLB/OBJ/STL/PNG/GIF), `anim-tool.mjs` (scenes → animated SVG/GIF/sprite), `physics-tool.mjs` (2D solver + install-gated Rapier/Box2D/MuJoCo bridges), `motion-viewer.mjs` (`docs/showcase/motion-toolkit.html`). Doctor: `check --strict`; tests: `node --test tools/motion/tests/*.test.mjs`; outputs `docs/showcase/assets/` |
| `tools/toonz/` | OpenToonz bridge (`opentoonz/opentoonz`): `check --strict`, `install` (asks the human first), `inspect scene.tnz [--json]`, `render` via `tcomposer`, `run`/`gui` passthrough; binary in gitignored `tools/toonz/.bin/` |
| `tools/rename/` | Rebrand `corbi` → new project name across `.agents/` (dry-run default, `--yes` to apply, swap `--from`/`--to` to reverse). Template-reuse step |

## Standing rules (non-negotiable)

- **Subagents first.** Always use subagents when the harness allows
  them — parallelize research, exploration, and verification; the
  main agent integrates and re-verifies.
- **No git commands** — only if the user explicitly allows *and*
  commands it in that request. No exceptions, no "just status".
- **Binary tools ask first.** `tools/browser`, `tools/font`, `tools/svg` and
  `tools/toonz` shell out to local binaries in gitignored `.bin/` folders
  (`tools/motion/bin/physics-tool.mjs install --engine rapier|box2d|mujoco`
  is gated the same way). Each has
  `check` (locate + version) and `install`. **The agent must ask the human
  for permission before installing**: `install` only prints the plan and
  exits 2 unless the human agreed (then `--yes`, or confirm at the TTY
  prompt). Never install silently; portable archives only, no admin.
- **Ultra-organized, always.** Everything in its named home: skills
  in `.agents/skills/`, initiatives in `docs/<date>-<focus>/`
  (archived to `docs/archive/` at finalize), tools in `tools/`,
  layers in `app/frontend|backend|domain/`. No stray root files.
- **No fallbacks, no backward compatibility.** Fail loudly; delete
  old APIs instead of shimming them. Enforced for app code by the
  centralized lint policy (`corbi/no-fallbacks`,
  `corbi/no-backward-compat` in `docs/lint-policy.md`) — required
  input is present or the code fails, never a silent default.
- **Centralized policy wins.** `docs/lint-policy.md`,
  `tools/oxlint/`, `tools/check-structure.mjs`, and `npm run check`
  are the single gate (no comments, shadcn/Stealth UI only, no
  `apps/`). New rules go through that plugin, not ad-hoc prose.
- **Never treat UI as a whiteboard.** Less words; copy is labels,
  values, states, actions. No H2→H1→H2 sandwich in UI copy *or*
  docs — one H1 per view, ordered outline — enforced by `corbi-ui`;
  behavior rules carry evidence classes from `ui-behavior`.
- Spec before code; `progress/` history is append-only.
- Brand kit before pixels; tokens trace to `docs/brand/brand-kit.md`.
- Majority patterns (≥50% in live pipeline reports) are defaults;
  25–49% are common — strongly prefer with a stated trade-off;
  <25% or unmeasured needs a decision record.
- Every UI/UX rule names its evidence class (`default`, `common`,
  `deviation`, or `hard` Corbi constraint with reason) and cites the live
  report path + row/evidence (plus the law URL for Laws of UX) or a dated
  demo observation. Offline `*-offline-sample.*` is never evidence.
- Verify by running things (`npm run check`, tool tests, doctor,
  snapshots) and paste evidence into progress entries — never
  claim success unrun.
