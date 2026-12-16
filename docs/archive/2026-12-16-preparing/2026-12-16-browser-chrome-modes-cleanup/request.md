# Request — 2026-12-16 · browser-chrome-modes-cleanup

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-browser-chrome-modes-cleanup/` |
| Topic (one sentence) | Give Chrome proper headless support alongside Obscura, stop agent-spawned Chrome/session sprawl in the browser tool, and document + enforce "install if missing, but ask permission" in the tool README/CLI. |
| Type | tool |

## Verbatim request

> its okay that is why we have headed and headlesss feature! =with chrome have proper headed and headless support aswell! and one thing i notice is that agents spawn chrome instant =tab = use it and let it run. then reopen another instant ---> until we have a dozen of chrome isntant! = in the tools have a read me! in the rad me "install if missing but ask permision"

## Context as stated by the user

- The Obscura-vs-Chrome fidelity gap is acceptable because headed and
  headless both exist — but Chrome must also have proper headed *and*
  headless support in the tool.
- Observed failure: agents spawn a Chrome instance/tab, use it, leave
  it running, spawn another — until a dozen Chrome instances exist.
- The tools README must state: install if missing, but ask permission.

## Constraints and preferences stated

- Chrome: proper headed and headless support.
- No Chrome-instance sprawl from agent usage.
- Install-if-missing only with permission asked first.

## Acceptance hints stated

- Chrome headless works; headed still works; obscura stays headless-only.
- Repeated agent use does not accumulate browser instances/sessions.
- README + CLI enforce ask-permission installs.
