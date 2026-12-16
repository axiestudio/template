export function TickerTape({ symbols }: { symbols: string[] }) {
  const symbolList = symbols.join(",");
  return (
    <div
      aria-label="Market ticker tape"
      className="tv-widget-scope tv-ticker-scope h-12 w-full shrink-0 overflow-hidden rounded-sm border border-border bg-surface"
    >
      <tv-ticker-tape symbols={symbolList} direction="horizontal" item-size="compact" theme="dark">
        <div className="grid h-full place-items-center text-[10px] text-muted-text">Loading ticker tape…</div>
      </tv-ticker-tape>
    </div>
  );
}
