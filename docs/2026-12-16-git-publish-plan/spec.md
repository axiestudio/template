# Spec — Git publish plan (HELD — execute only on user command)

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-git-publish-plan/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | blocked (awaiting explicit user command) |

## 1. Summary

Held plan, in the user's order: (A) initialize this repo and push it
as `github.com/axiestudio/template`; (B) remove/repoint this repo to
`github.com/axiestudio/trading`; (C) begin scaffolding the app there.
Nothing in this spec is executed until the user explicitly commands
it. Current state verified 2026-12-16: no `.git` exists; `npm run
check` green; secrets excluded by `.gitignore`
(`node_modules/`, `tools/browser/.bin/`, `artifacts/`, `.cache/`,
`.env`).

## 2. Preconditions (check at execution time, not before)

- [ ] Owner LICENSE decision (open since finalize; decide before publishing)
- [ ] `npm run check` green on final tree
- [ ] Staged-file review: no `.env*` values, tokens, `.bin/`, `node_modules/`
- [ ] Remote state checked: `template` and `trading` emptiness/contents confirmed with owner before any push

## 3. Phase A — publish template

1. `git init -b main`
2. `git add .` then review `git status` staged list against §2
3. Commit, e.g. `chore: initialize corbi template (preparing)`
   with body listing skills, tools, layered app placeholders, archived initiatives
4. `git remote add origin https://github.com/axiestudio/template.git`
5. `git push -u origin main`

## 4. Phase B — repoint to trading (owner confirms variant)

- **Recommended:** `git remote set-url origin https://github.com/axiestudio/trading.git`
  (keeps template history; scaffolding lands as new commits/branches here)
- **Alternative:** delete local `.git`, re-init fresh pointing at
  `trading` (clean history, template history only on GitHub)
- Before pushing to `trading`: confirm whether it is empty; if it has
  content, stop and ask (never force-push over unknown history).

## 5. Phase C — scaffold the app

Per AGENTS.md fresh bootstrap: staff-engineer founding folder →
corbi-ui brand intake (logo/colors/fonts) → pipeline/browser research
→ scaffold `app/frontend|backend|domain`. On graduation: remove the
FRESH-REPO BOOTSTRAP block from AGENTS.md, update README status.

## 6. Open questions (ask when user commands execution)

- Repoint variant: set-url (recommended) vs delete-and-reinit?
- LICENSE choice for the template push?
- Trading repo current state (empty/fresh/existing)?

## 7. Decision log

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| 2026-12-16 | Plan recorded, NOT executed; execution only on explicit user command | User: "do not do this now! i will tell you" + AGENTS.md git rule | user-stated |
| 2026-12-16 | Branch name `main` | Majority among researched top repos (Grafana) | derived |
