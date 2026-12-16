import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { Instrument } from "@corbi/domain";
import { AlertTriangle, ChevronDown } from "lucide-react";
import { ChangeIndicator } from "@/components/change-indicator";
import { LightweightChart } from "@/components/lightweight-chart";
import { MobileSymbolSheet } from "@/components/mobile-symbol-sheet";
import { QuoteStrip } from "@/components/quote-strip";
import { SymbolSelector } from "@/components/symbol-selector";
import { TickerTape } from "@/components/ticker-tape";
import { TradingViewChart } from "@/components/tradingview-chart";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton, SkeletonBlock, SkeletonLine } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatChange, formatPrice } from "@/lib/format";
import { INTERVALS, buildQuote, type ChartInterval } from "@/lib/market-data";
import { instrumentsQueryOptions } from "@/lib/queries";
import { tickerOf } from "@/lib/symbol";
import { getSelectedSymbol, setSelectedSymbol, subscribeSelectedSymbol } from "@/lib/symbol-store";
import { cn } from "@/lib/utils";

const TAPE_SYMBOLS: string[] = [
  "NASDAQ:AAPL",
  "NASDAQ:NVDA",
  "NASDAQ:MSFT",
  "BINANCE:BTCUSDT",
  "BINANCE:ETHUSDT",
  "FX:EURUSD",
  "COMEX:GC1!",
  "CME:ES1!",
];

export const Route = createFileRoute("/_app/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const query = useQuery(instrumentsQueryOptions);
  return (
    <div className="flex h-full min-h-0 flex-col gap-2 p-2">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-0.5">
        <h1 className="font-heading text-heading font-semibold tracking-tight text-foreground sm:text-title">
          Market Dashboard
        </h1>
        {query.data ? (
          <span className="hidden text-caption text-muted-text sm:inline">
            {query.data.instruments.length} instruments · local quotes · TradingView chart
          </span>
        ) : null}
      </div>
      {query.isPending ? <DashboardSkeleton /> : null}
      {query.isError ? (
        <EmptyState
          variant="default"
          heading="Market data unavailable"
          description={query.error.message}
          icon={<AlertTriangle className="size-5" />}
          size="md"
          headingLevel={2}
        >
          <Button type="button" variant="outline" size="sm" onClick={() => void query.refetch()}>
            Retry
          </Button>
        </EmptyState>
      ) : null}
      {query.data ? (
        <MarketWorkspace instruments={query.data.instruments} defaultSymbol={query.data.defaultSymbol} />
      ) : null}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="h-10 shrink-0 rounded-sm border border-border bg-surface" />
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-h-[60vh] flex-col rounded-sm border border-border bg-surface p-2 lg:min-h-0">
          <Skeleton animation="shimmer" label="Loading chart" className="flex h-full min-h-0 flex-1 flex-col gap-2">
            <SkeletonLine width="24%" className="text-heading" />
            <SkeletonBlock className="min-h-0 flex-1 rounded-sm" />
          </Skeleton>
        </div>
        <div className="flex max-h-[340px] flex-col rounded-sm border border-border bg-surface p-2 lg:max-h-none">
          <Skeleton animation="shimmer" label="Loading symbols" className="flex h-full min-h-0 flex-1 flex-col gap-2">
            <SkeletonLine width="50%" className="text-heading" />
            {Array.from({ length: 9 }, (_, index) => (
              <SkeletonLine key={index} width="90%" className="text-body" />
            ))}
          </Skeleton>
        </div>
      </div>
    </div>
  );
}

function MarketWorkspace({ instruments, defaultSymbol }: { instruments: Instrument[]; defaultSymbol: string }) {
  const storedSymbol = useSyncExternalStore(subscribeSelectedSymbol, getSelectedSymbol, getSelectedSymbol);
  const [interval, setInterval] = useState<ChartInterval>("1D");
  const [chartView, setChartView] = useState("advanced");
  const [sheetOpen, setSheetOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const matched = instruments.find((instrument) => instrument.symbol === storedSymbol);
  const selectedSymbol = matched ? matched.symbol : defaultSymbol;
  const quote = useMemo(() => buildQuote(selectedSymbol), [selectedSymbol]);

  useEffect(() => {
    if (storedSymbol === null) {
      setSelectedSymbol(defaultSymbol);
    }
  }, [storedSymbol, defaultSymbol]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;
      let inField = false;
      if (target instanceof HTMLElement) {
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
          inField = true;
        }
      }
      if (event.key === "/" && !inField) {
        event.preventDefault();
        if (window.matchMedia("(min-width: 1024px)").matches) {
          searchInputRef.current?.focus();
        } else {
          setSheetOpen(true);
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const selected = instruments.find((instrument) => instrument.symbol === selectedSymbol);
  if (!selected) {
    throw new Error(`Unknown selected symbol: ${selectedSymbol}`);
  }
  const ticker = tickerOf(selectedSymbol);
  const tapeSymbols = TAPE_SYMBOLS.filter((symbol) => instruments.some((instrument) => instrument.symbol === symbol));
  const localView = chartView === "lightweight";

  return (
    <>
      <div className="hidden shrink-0 lg:block">
        <TickerTape symbols={tapeSymbols} />
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="chart-heading"
          className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-sm border border-border bg-surface"
        >
          <Tabs
            value={chartView}
            onValueChange={(value) => {
              if (typeof value === "string") {
                setChartView(value);
              }
            }}
            orientation="horizontal"
            className="flex min-h-0 min-w-0 flex-1 flex-col gap-0"
          >
            <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-2.5 py-1.5">
              <h2 id="chart-heading" className="font-heading text-heading font-semibold leading-6 text-foreground">
                Chart
              </h2>
              <div className="hidden min-w-0 flex-wrap items-baseline gap-x-2 lg:flex">
                <span className="font-heading text-subheading font-semibold leading-5 text-foreground">{ticker}</span>
                <span className="truncate text-caption text-muted-text">
                  {selected.exchange} · {selected.label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                aria-label={`Select symbol, current ${ticker}`}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-sm border border-border bg-background px-2.5 text-xs text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
              >
                <span className="font-heading font-semibold">{ticker}</span>
                <ChevronDown className="size-3.5 text-muted-text" aria-hidden />
              </button>
              {localView ? (
                <div className="ml-auto hidden items-center gap-2 lg:flex">
                  <span className="tabular font-heading text-subheading font-semibold leading-5 text-foreground">
                    {formatPrice(selectedSymbol, quote.price)}
                  </span>
                  <ChangeIndicator
                    variant="badge"
                    changePercent={quote.changePercent}
                    absolute={formatChange(selectedSymbol, quote.change)}
                  />
                </div>
              ) : (
                <div className="ml-auto flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-background px-1.5 py-0.5 text-[11px] leading-4 text-muted-text">
                    <span className="size-1.5 rounded-full bg-up" aria-hidden />
                    TradingView
                  </span>
                </div>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border px-2.5 py-1">
              <div
                role="group"
                aria-label="Chart interval"
                className="flex items-center gap-0.5 rounded-sm border border-border bg-background p-0.5"
              >
                {INTERVALS.map((spec) => (
                  <button
                    key={spec.value}
                    type="button"
                    title={spec.title}
                    aria-pressed={interval === spec.value}
                    onClick={() => setInterval(spec.value)}
                    className={cn(
                      "h-9 min-w-10 rounded-sm px-2 text-[11px] font-medium tabular transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-6 lg:min-w-9 lg:px-1.5",
                      interval === spec.value
                        ? "bg-surface-2 text-foreground"
                        : "text-muted-text hover:text-foreground",
                    )}
                  >
                    {spec.value}
                  </button>
                ))}
              </div>
              <div className="flex w-full items-center gap-2 lg:w-auto">
                <TabsList variant="line" className="h-auto! w-full! gap-1 lg:h-7! lg:w-fit!" aria-label="Chart view">
                  <TabsTrigger value="advanced" className="h-9! text-xs lg:h-6!">
                    Advanced
                  </TabsTrigger>
                  <TabsTrigger value="lightweight" className="h-9! text-xs lg:h-6!">
                    Lightweight
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>

            <TabsContent value="advanced" className="flex min-h-0 flex-1 flex-col">
              <TradingViewChart symbol={selectedSymbol} interval={interval} />
            </TabsContent>
            <TabsContent value="lightweight" className="flex min-h-0 flex-1 flex-col">
              <QuoteStrip symbol={selectedSymbol} quote={quote} />
              <div className="relative min-h-0 flex-1">
                <LightweightChart symbol={selectedSymbol} interval={interval} />
              </div>
            </TabsContent>
          </Tabs>
        </section>

        <div className="hidden min-h-0 flex-col lg:flex">
          <SymbolSelector
            embedded={false}
            instruments={instruments}
            selectedSymbol={selectedSymbol}
            onSelect={setSelectedSymbol}
            searchInputRef={searchInputRef}
          />
        </div>
      </div>

      <MobileSymbolSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        instruments={instruments}
        selectedSymbol={selectedSymbol}
        onSelect={setSelectedSymbol}
        searchInputRef={searchInputRef}
      />
    </>
  );
}
