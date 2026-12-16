# 2026-12-16 — M5 (partial) live UI pass: login structure verified, screenshots blocked

| Field | Value |
| --- | --- |
| Milestone | M5 — integration verification (partial; waiting on M3/M4) |
| Spec refs | REQ-14, AC-5/AC-6/AC-7 |
| Status after this entry | in-progress |
| Index | [`00-index.md`](../00-index.md) |
| Ledger | [`agents/00-coordination.md`](agents/00-coordination.md) |

## Done

- Browser doctor: `node tools/browser/bin/corbi-browser.mjs check --strict` →
  READY (node 22.24.0, agent-browser 0.45.1, Obscura 0.2.9, Chrome 159).
- Dev servers already running (peer-owned): frontend :5173, backend :4000.
- Login page (`/login`, signed-out session `corbi-m5`): heading outline is
  exactly one H1 "Sign in to Corbi"; snapshot shows labeled Email + Password
  fields, Show password toggle, Sign in button, `.env` hint, and the market
  snapshot strip (AAPL/NVDA/BTC/EUR-USD).
- Dashboard (canonical signed-in session): one H1 "Market Dashboard" plus
  "Loading chart" / "Loading symbols" text at snapshot time.
- Possible UI-bug lead: AAPL ticker row shows `0.00%` while others show a
  signed change; the peer was notified.
- Screenshot retry succeeded in a separate session (`corbi-m5c`, chrome headless,
  1440x900): `tools/browser/artifacts/corbi-login-m5-2026-12-16.png`. The earlier
  EOF failures were a stale/contended daemon (peer's diagnosis), not a hard
  breakage.
- Login screenshot review (visual): clean layout, one H1, brand mark, labeled
  fields, market strip. Two drifts: (1) email placeholder still reads
  `admin@corbi.local` though REQ-7 says it must not reference the old admin
  email; (2) the market strip disagrees with itself at zero change — AAPL
  `0.00%` is red with a down arrow, EUR/USD `0.00%` is green with an up arrow.
  Both reported to `Trading Dashboard UI`.

## Changed

| Path | Change |
| --- | --- |
| `progress/2026-12-16-m5-live-ui-pass.md` | created — this entry |
| `progress/agents/00-coordination.md` | modified — browser tooling note |

## Verification

```text
corbi-browser check --strict -> READY (obscura+headless, chrome+headless, chrome+headed)
outline http://localhost:5173/login -> "Sign in to Corbi" (single H1)
snapshot http://localhost:5173/login -> form with Email/Password textboxes,
  "Show password" button, "Sign in" button, market snapshot strip
snapshot http://localhost:5173/dashboard (signed-in) -> H1 "Market Dashboard",
  "Loading chart", "Loading symbols"

screenshot (canonical session, new sessions corbi-m5 / corbi-m5b, chrome and
obscura engines) -> FAILED every time:
  "Invalid response: EOF while parsing a value at line 1 column 0
   (the command reached the daemon but no response came back...)"
```

## Decisions and blockers

- Blockers: (1) `screenshot` command crashes the agent-browser daemon in this
  environment while `snapshot`/`outline`/`text` work; (2) the 2:1 grid and
  `/auto-login` route are still not on disk (owned by `Trading Dashboard UI`).
- Decisions: verification used separate named sessions so the peer's canonical
  `corbi-browser` session was not disturbed; my sessions were closed after use.

## Next

- Re-run M5 when M3/M4 land: 2:1 grid metrics, `/auto-login` flow, interval and
  symbol switching, chart rendering, settings/users, sign-out. Screenshot
  evidence is blocked until the browser daemon issue is resolved.
