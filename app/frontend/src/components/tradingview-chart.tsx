import { intervalSpec, type ChartInterval } from "@/lib/market-data";

export function TradingViewChart({ symbol, interval }: { symbol: string; interval: ChartInterval }) {
  const spec = intervalSpec(interval);
  return (
    <div className="tv-widget-scope relative min-h-0 flex-1 overflow-hidden rounded-sm border border-border bg-background">
      <tv-advanced-chart
        symbol={symbol}
        interval={spec.widget}
        theme="dark"
        hide-top-toolbar="true"
        style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%" }}
      >
        <div className="grid h-full place-items-center text-caption text-muted-text">Loading market chart…</div>
      </tv-advanced-chart>
    </div>
  );
}
