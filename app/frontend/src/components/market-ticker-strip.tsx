import { useMemo } from "react";
import { ChangeIndicator } from "@/components/change-indicator";
import { formatPrice } from "@/lib/format";
import { buildQuote } from "@/lib/market-data";

const SNAPSHOT_SYMBOLS: { symbol: string; ticker: string }[] = [
  { symbol: "NASDAQ:AAPL", ticker: "AAPL" },
  { symbol: "NASDAQ:NVDA", ticker: "NVDA" },
  { symbol: "NASDAQ:MSFT", ticker: "MSFT" },
  { symbol: "BINANCE:BTCUSDT", ticker: "BTC" },
  { symbol: "FX:EURUSD", ticker: "EUR/USD" },
  { symbol: "COMEX:GC1!", ticker: "GOLD" },
];

export function MarketTickerStrip({ variant }: { variant: "grid" | "tape" }) {
  const rows = useMemo(() => {
    const picked = variant === "grid" ? SNAPSHOT_SYMBOLS.slice(0, 4) : SNAPSHOT_SYMBOLS.slice(0, 5);
    return picked.map((item) => ({
      symbol: item.symbol,
      ticker: item.ticker,
      quote: buildQuote(item.symbol),
    }));
  }, [variant]);

  if (variant === "tape") {
    return (
      <div
        role="group"
        aria-label="Market snapshot"
        className="flex shrink-0 items-stretch gap-px overflow-x-auto rounded-md border border-border bg-border"
      >
        {rows.map((row) => (
          <div
            key={row.symbol}
            className="flex min-w-[172px] flex-1 items-center gap-2 whitespace-nowrap bg-surface px-3 py-1.5"
          >
            <span className="text-[11px] font-semibold leading-4 tracking-wide text-foreground">{row.ticker}</span>
            <span className="tabular text-[11px] leading-4 text-muted-text">
              {formatPrice(row.symbol, row.quote.price)}
            </span>
            <ChangeIndicator changePercent={row.quote.changePercent} variant="plain" className="ml-auto shrink-0" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Market snapshot"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border"
    >
      {rows.map((row) => (
        <div key={row.symbol} className="flex min-w-0 flex-col gap-0.5 bg-surface px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-semibold leading-4 tracking-wide text-foreground">
              {row.ticker}
            </span>
            <ChangeIndicator changePercent={row.quote.changePercent} variant="plain" className="shrink-0" />
          </div>
          <span className="tabular text-[12px] leading-4 text-muted-text">
            {formatPrice(row.symbol, row.quote.price)}
          </span>
        </div>
      ))}
    </div>
  );
}
