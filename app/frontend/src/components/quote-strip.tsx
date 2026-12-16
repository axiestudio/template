import { ChangeIndicator } from "@/components/change-indicator";
import { formatChange, formatPrice } from "@/lib/format";
import type { QuoteSummary } from "@/lib/market-data";

export function QuoteStrip({ symbol, quote }: { symbol: string; quote: QuoteSummary }) {
  const stats = [
    { label: "O", value: quote.open },
    { label: "H", value: quote.high },
    { label: "L", value: quote.low },
    { label: "Prev", value: quote.previousClose },
  ];

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border bg-background px-2.5 py-1.5 sm:gap-x-4 sm:px-3 sm:py-2">
      <div className="flex min-w-0 flex-wrap items-baseline gap-1.5 sm:gap-2">
        <span className="tabular font-heading text-[20px] font-semibold leading-6 text-foreground">
          {formatPrice(symbol, quote.price)}
        </span>
        <ChangeIndicator variant="badge" changePercent={quote.changePercent} absolute={formatChange(symbol, quote.change)} />
        <span className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-muted-text sm:inline">
          Local series
        </span>
      </div>
      <dl className="grid w-full grid-cols-4 gap-x-2 sm:ml-auto sm:w-auto sm:gap-x-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-baseline gap-1">
            <dt className="font-mono text-[10px] text-muted-text">{stat.label}</dt>
            <dd className="tabular text-[11px] text-foreground">{formatPrice(symbol, stat.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
