# Spec — Wrap-up: key 2, memory, GitHub publish

| Field | Value |
| --- | --- |
| Date | 2026-12-16 |
| Folder | `docs/2026-12-16-github-publish-wrapup/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | done-verified |

## 1. Summary

Add the second Databento key to `.env` (usable via `--key 2`), update
`.agents/memory/` with the new credential/credit/git state, stop ignoring
`.env` and gold data in `.gitignore`, then commit and push the repository
(including `.env` and the gold raw data) to `github.com/axiestudio/template`.

## 2. Problem and evidence

- `.env` had only `DATABENTO_API_KEY`; key 1 spent $90 of $120 trial credit.
- `.gitignore` ignored `.env` and `data/`, so neither was on GitHub.
- Remote `origin` = `https://github.com/axiestudio/template.git`, **public**
  (`api.github.com/repos/axiestudio/template` → `"visibility":"public"`).
- `data/gold` = 1.5 GB; `data/gold/sqlite/gold.sqlite` = 1.24 GB (exceeds
  GitHub's 100 MB per-file hard limit → cannot be pushed via normal git).
  Raw gzip chunks = 193 MB (largest file 8.9 MB), archive = 92 MB (largest
  file 31 MB), all pushable.

## 3. Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| REQ-1 | Add `DATABENTO_API_KEY_2` to `.env` (and placeholder to `.env.example`); verify key works | user-stated |
| REQ-2 | Gold CLI can spend key 2 (`--key 2` on backfill/sync) | derived from "please use that credit" |
| REQ-3 | Update `.agents/memory/` (hot index, user, project, gold-data, log) | user-stated |
| REQ-4 | Remove `.env` and `data/` from `.gitignore`; keep only oversized/derived DBs ignored | user-stated |
| REQ-5 | Commit and push code + `.env` + gold data to origin | user-stated |
| REQ-6 | `npm run check` stays green | repo rule |

## 4. Design / decisions

- `.gitignore`: keep ignoring only `data/gold/sqlite/` and runtime
  `data/*.sqlite*` (GitHub rejects files > 100 MB; DB is rebuildable from raw
  gzip chunks). Raw chunks, `manifest.json`, `archive/`, `exports/` are tracked.
- Public-repo secret exposure: repo is public; user was asked explicitly and
  chose **"Push real .env as-is"** (option offered: placeholders / keep ignored
  / push as-is). Recorded in memory and here.
- Key selection: `resolveApiKey(flags)` reads `DATABENTO_API_KEY` for `--key 1`
  (default) and `DATABENTO_API_KEY_<n>` for other `--key` values (no fallbacks).

## 5. Verification plan

| ID | Criterion | How verified |
| --- | --- | --- |
| AC-1 | Key 2 valid | `metadata.list_datasets` with key 2 → HTTP 200 |
| AC-2 | `--key` flag wired | oxlint + grep + CLI help/readme |
| AC-3 | Memory updated | files contain key 2 / credits / git state; log appended |
| AC-4 | `.gitignore` no longer ignores `.env` | `git check-ignore .env` → not ignored |
| AC-5 | Push succeeded | `git push` output + `git status` clean |
| AC-6 | Data in remote commit | `git ls-tree`/`git log` includes `data/gold/raw/...` |
| AC-7 | `npm run check` green | command output |

## 6. Risks

| Risk | Mitigation |
| --- | --- |
| Public exposure of `.env` secrets (both Databento keys, admin password, BetterAuth secret) | User explicitly confirmed after warning; log rotation advice in memory and final message |
| 1.24 GB SQLite cannot be pushed | Excluded from git; complete source data is in pushed `data/gold/raw` gzip chunks |
| Large push (~285 MB) | Single commit; monitor push exit code |
