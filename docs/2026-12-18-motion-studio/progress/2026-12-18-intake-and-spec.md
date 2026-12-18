# 2026-12-18 — Intake + spec

- **Received**: request to build 3D design + animation tools for the template
  repo, mirroring `tools/font` + `tools/svg`; top picks OpenToonz, Rapier,
  Google DeepMind, Box2D; an HTML viewer to showcase them; copy to
  `axiestudio/template` temp clone, commit, push.
- **Context read**: `AGENTS.md`, `.agents/memory/MEMORY.md`,
  `staff-engineer` skill, `corbi-ui` skill, `docs/brand/brand-kit.md`,
  `docs/2026-12-17-logo-font-refresh/{spec,my-thoughts}.md`,
  `tools/font/bin/font-tool.mjs`, `tools/svg/bin/svg-tool.mjs`,
  `tools/README.md`, oxlint rules (`corbi/no-comments`,
  `corbi/no-silent-defaults`, `corbi/no-bc`, `corbi/ui-library-policy`).
- **Spec decided**: `tools/motion/` suite (mesh/anim/physics/viewer bins,
  zero-dep libs, JSON model + scene libraries), `tools/toonz/` OpenToonz
  bridge, showcase at `docs/showcase/motion-toolkit.html`. Bridges to
  Rapier / Box2D(`planck`) / MuJoCo are permission-gated under
  `tools/motion/.bin/`; built-in engines are the offline verified path.
- **Environment facts**: node v22.24.0, npm 10.9.9, Python 3.15.3 + pip 26.3,
  npm registry reachable, no ffmpeg, no python3 alias. Temp template clone
  at `C:/Users/mist24lk/AppData/Local/Temp/corbi-template-clone` (remote
  `https://github.com/axiestudio/template`, last commit 4274700, author
  `agent <agent@local>`).
- **Next**: M1 — scaffold `tools/motion/` and write the shared libs.
