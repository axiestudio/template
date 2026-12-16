import { useState } from "react";
import type { Instrument } from "@corbi/domain";
import { Search, SearchX } from "lucide-react";
import { ChangeIndicator } from "@/components/change-indicator";
import { EmptyState } from "@/components/ui/empty-state";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";
import { buildQuote } from "@/lib/market-data";
import { tickerOf } from "@/lib/symbol";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { cn } from "@/lib/utils";

export function SymbolSwitcher({
  open,
  onOpenChange,
  instruments,
  selectedSymbol,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  instruments: Instrument[];
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
}) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 120);

  const needle = debouncedQuery.trim().toLowerCase();
  const matches = instruments.filter((instrument) => {
    const searchable = `${instrument.symbol} ${instrument.label} ${instrument.exchange}`.toLowerCase();
    return searchable.includes(needle);
  });

  function pick(symbol: string) {
    onSelect(symbol);
    setQuery("");
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setQuery("");
        }
        onOpenChange(next);
      }}
    >
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <DialogHeader className="gap-1 border-b border-border px-3 py-2.5">
          <DialogTitle className="font-heading text-subheading font-semibold text-foreground">
            Search symbols
          </DialogTitle>
          <DialogDescription className="text-caption text-muted-text">
            Jump to an instrument on the dashboard.
          </DialogDescription>
        </DialogHeader>
        <div className="border-b border-border p-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-text"
              aria-hidden
            />
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  const first = matches[0];
                  if (first) {
                    event.preventDefault();
                    pick(first.symbol);
                  }
                }
              }}
              placeholder="Ticker, company, or exchange"
              aria-label="Search symbols"
              className="h-9 bg-background pl-7 text-body"
            />
          </div>
        </div>
        <div className="max-h-[320px] overflow-y-auto p-1.5">
          {matches.length > 0 ? (
            <div className="flex flex-col gap-px">
              {matches.map((instrument) => {
                const quote = buildQuote(instrument.symbol);
                const active = instrument.symbol === selectedSymbol;
                return (
                  <button
                    key={instrument.symbol}
                    type="button"
                    onClick={() => pick(instrument.symbol)}
                    className={cn(
                      "flex h-10 w-full items-center justify-between gap-2 rounded-sm px-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "bg-primary/10 text-foreground" : "text-muted-text hover:bg-surface-2",
                    )}
                  >
                    <span className="flex min-w-0 flex-1 items-baseline gap-2">
                      <span className="text-xs font-semibold text-foreground">{tickerOf(instrument.symbol)}</span>
                      <span className="truncate text-[11px] text-muted-text">{instrument.label}</span>
                      <span className="ml-auto shrink-0 text-[10px] uppercase tracking-wider text-muted-text">
                        {instrument.exchange}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-0.5">
                      <span className="tabular text-xs leading-4 text-foreground">
                        {formatPrice(instrument.symbol, quote.price)}
                      </span>
                      <ChangeIndicator
                        changePercent={quote.changePercent}
                        variant="plain"
                        className={active ? "text-foreground" : undefined}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <EmptyState
              variant="no-results"
              heading="No symbols match"
              description="Try a ticker, company, or exchange."
              icon={<SearchX className="size-5" />}
              size="sm"
              headingLevel={3}
              className="px-2 py-6"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
