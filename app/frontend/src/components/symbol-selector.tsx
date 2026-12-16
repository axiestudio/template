import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import type { Instrument, InstrumentCategory } from "@corbi/domain";
import { ChangeIndicator } from "@/components/change-indicator";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatPrice } from "@/lib/format";
import { buildQuote, type QuoteSummary } from "@/lib/market-data";
import { tickerOf } from "@/lib/symbol";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { cn } from "@/lib/utils";

const CATEGORY_ORDER: InstrumentCategory[] = ["Stocks", "Crypto", "Forex", "Futures"];
type CategoryFilter = InstrumentCategory | "All";
const CATEGORY_FILTERS: CategoryFilter[] = ["All", ...CATEGORY_ORDER];

export function SymbolSelector({
  instruments,
  selectedSymbol,
  onSelect,
  searchInputRef,
  embedded,
}: {
  instruments: Instrument[];
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  embedded: boolean;
}) {
  const idPrefix = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const debouncedQuery = useDebouncedValue(query, 120);
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());

  const quotes = useMemo(() => {
    const map = new Map<string, QuoteSummary>();
    for (const instrument of instruments) {
      map.set(instrument.symbol, buildQuote(instrument.symbol));
    }
    return map;
  }, [instruments]);

  const groups = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    const filtered = instruments.filter((instrument) => {
      if (category !== "All" && instrument.category !== category) {
        return false;
      }
      const searchable = `${instrument.symbol} ${instrument.label} ${instrument.exchange}`.toLowerCase();
      return searchable.includes(needle);
    });
    return CATEGORY_ORDER.map((groupCategory) => ({
      category: groupCategory,
      items: filtered.filter((instrument) => instrument.category === groupCategory),
    })).filter((group) => group.items.length > 0);
  }, [category, debouncedQuery, instruments]);

  useEffect(() => {
    const row = rowRefs.current.get(selectedSymbol);
    if (row) {
      row.scrollIntoView({ block: "nearest" });
    }
  }, [selectedSymbol]);

  const hasMatches = groups.length > 0;

  function clearFilters() {
    setQuery("");
    setCategory("All");
    searchInputRef.current?.focus();
  }

  function handleListKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") {
      return;
    }
    const rows = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-symbol-row]"));
    if (rows.length === 0) {
      return;
    }
    const active = document.activeElement;
    if (!(active instanceof HTMLButtonElement)) {
      return;
    }
    const index = rows.indexOf(active);
    if (index < 0) {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowDown") {
      nextIndex = Math.min(rows.length - 1, index + 1);
    }
    if (event.key === "ArrowUp") {
      nextIndex = Math.max(0, index - 1);
    }
    if (event.key === "Home") {
      nextIndex = 0;
    }
    if (event.key === "End") {
      nextIndex = rows.length - 1;
    }
    const nextRow = rows[nextIndex];
    if (nextRow) {
      nextRow.focus();
    }
  }

  const searchControls = (
    <div className="shrink-0 border-b border-border p-2.5">
      {embedded ? null : (
        <div className="flex items-center justify-between gap-2">
          <h2 id={`${idPrefix}-symbols-heading`} className="font-heading text-heading font-semibold leading-6 text-foreground">
            Symbols
          </h2>
          <span className="flex shrink-0 items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="rounded-sm border border-border bg-background px-1.5 py-0.5 text-[10px] uppercase leading-4 tracking-wider text-muted-text">
                    Local
                  </span>
                }
              />
              <TooltipContent side="bottom" sideOffset={6} align="end">
                Deterministic local quotes; the chart shows live TradingView data.
              </TooltipContent>
            </Tooltip>
            <span className="tabular rounded-sm border border-border bg-background px-1.5 py-0.5 text-[11px] leading-4 text-muted-text">
              {instruments.length}
            </span>
          </span>
        </div>
      )}
      <div className={cn("relative", embedded ? "" : "mt-2")}>
        <Search
          className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-text"
          aria-hidden
        />
        <Input
          ref={searchInputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search symbols"
          aria-label="Search symbols"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={embedded}
          className="h-10 rounded-sm bg-background pl-7 pr-9 text-xs lg:h-8 lg:pr-7"
        />
        {query.length > 0 ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              searchInputRef.current?.focus();
            }}
            className="absolute right-0.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-sm text-muted-text transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:right-1 lg:size-6"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </div>
      <div role="group" aria-label="Filter by category" className="mt-2 flex flex-wrap gap-1">
        {CATEGORY_FILTERS.map((filter) => {
          const active = category === filter;
          const count =
            filter === "All"
              ? instruments.length
              : instruments.filter((instrument) => instrument.category === filter).length;
          return (
            <button
              key={filter}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(filter)}
              className={cn(
                "inline-flex h-9 items-center gap-1 rounded-sm border px-2 text-[11px] font-medium tabular transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-6 lg:px-1.5",
                active
                  ? "border-primary/50 bg-primary/10 text-foreground"
                  : "border-border bg-background text-muted-text hover:text-foreground",
              )}
            >
              {filter}
              <span className="text-[10px] opacity-70">{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const listPanel = (
    <div
      className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-4 pt-1 [scrollbar-gutter:stable]"
      onKeyDown={handleListKeyDown}
    >
      {hasMatches ? (
        <div className="flex flex-col">
          {groups.map((group) => (
            <div key={group.category} role="group" aria-labelledby={`${idPrefix}-${group.category}`}>
              <h3
                id={`${idPrefix}-${group.category}`}
                className="px-2 pb-1 pt-2 font-sans text-[11px] font-medium uppercase tracking-wider text-muted-text"
              >
                {group.category}
              </h3>
              <div className="flex flex-col gap-px">
                {group.items.map((instrument) => {
                  const active = instrument.symbol === selectedSymbol;
                  const ticker = tickerOf(instrument.symbol);
                  const quote = quotes.get(instrument.symbol);
                  if (!quote) {
                    throw new Error(`Missing quote for ${instrument.symbol}`);
                  }
                  return (
                    <button
                      key={instrument.symbol}
                      ref={(node) => {
                        if (node) {
                          rowRefs.current.set(instrument.symbol, node);
                        } else {
                          rowRefs.current.delete(instrument.symbol);
                        }
                      }}
                      data-symbol-row="true"
                      type="button"
                      onClick={() => onSelect(instrument.symbol)}
                      aria-pressed={active}
                      title={`${instrument.label} · ${instrument.exchange}`}
                      className={cn(
                        "flex h-11 w-full items-center justify-between gap-2 border-l-2 px-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring lg:h-10",
                        active
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-transparent text-muted-text hover:bg-surface-2 hover:text-foreground",
                      )}
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-xs font-semibold leading-4 text-foreground">{ticker}</span>
                        <span className="truncate text-[11px] leading-4 text-muted-text">{instrument.label}</span>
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
            </div>
          ))}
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
        >
          <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </EmptyState>
      )}
    </div>
  );

  if (embedded) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {searchControls}
        {listPanel}
      </div>
    );
  }

  return (
    <section
      aria-labelledby={`${idPrefix}-symbols-heading`}
      className="flex min-h-[320px] min-w-0 flex-1 flex-col overflow-hidden rounded-sm border border-border bg-surface lg:min-h-0"
    >
      {searchControls}
      {listPanel}
    </section>
  );
}
