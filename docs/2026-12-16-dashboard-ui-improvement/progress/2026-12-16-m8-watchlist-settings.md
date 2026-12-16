# 2026-12-16 — M8 watchlist filters, keyboard navigation, settings shortcuts

| Field | Value |
| --- | --- |
| Milestone | M8 — Watchlist and settings |
| Spec refs | REQ-19, REQ-20 |
| Status after this entry | done-verified |
| Index | [`00-index.md`](00-index.md) |

## Done

- `SymbolSelector`:
  - category filter chips `All 15 · Stocks 6 · Crypto 3 · Forex 3 · Futures 3`
    with `aria-pressed`, combined with the debounced search;
  - empty state "No symbols match" + `Clear filters` (resets search and
    category, refocuses the search input);
  - keyboard navigation on the list: ArrowDown/ArrowUp/Home/End move
    focus across visible `[data-symbol-row]` rows;
  - selected row scrolls into view (`scrollIntoView({ block: "nearest" })`)
    when the selection changes from the switcher;
  - `LOCAL` chip in the panel header with a tooltip explaining local
    deterministic quotes vs live TradingView chart; count badge kept.
- `_app.settings.tsx`: new H2 `Shortcuts` card listing `Ctrl K`
  (Search symbols) and `/` (Focus symbol search (dashboard)) with `<kbd>`
  chips; outline now H1 Settings → H2 Profile (H3 Permissions) → H2
  Session → H2 Shortcuts.

## Changed

| Path | Change |
| --- | --- |
| `app/frontend/src/components/symbol-selector.tsx` | category chips, Clear filters, keyboard nav, scroll-into-view, LOCAL tooltip |
| `app/frontend/src/routes/_app.settings.tsx` | Shortcuts card |

## Verification

```text
Chrome headless:
  click chip "Crypto 3" -> rows BTCUSDT/ETHUSDT/SOLUSDT, groups ["Crypto"],
    chips All15:false Stocks6:false Crypto3:true Forex3:false Futures3:false
  search "zzz" (filter Crypto) -> H3 "No symbols match" + "Clear filters"
  click "Clear filters" -> 15 rows, All 15 active, search "", focus "Search symbols"
  keyboard: focus first row "AAPLApple257" -> ArrowDown -> "NVDANVIDIA174.48"
    -> ArrowUp -> "AAPLApple257.530" -> End -> "ES1!S&P 500 Futures5"
  Settings: outline [H1:Settings, H2:Profile, H3:Permissions, H2:Session, H2:Shortcuts],
    kbd ["Ctrl K","Ctrl K","/"]
  screenshot ui-chrome-settings.png
npm run check -> Structure OK; oxlint 0 warnings 0 errors
bun run build:frontend -> exit 0
```

## Decisions and blockers

- Decisions: none new.
- Blockers: none.

## Next

- M9: final gate, verification entry, closeout.
