import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  HistogramSeries,
  createChart,
  type CandlestickData,
  type IChartApi,
  type Time,
} from "lightweight-charts";
import { ChangeIndicator } from "@/components/change-indicator";
import { readChartPalette } from "@/lib/chart-theme";
import { formatPrice, priceFractionDigits } from "@/lib/format";
import { buildMarketSeries, intervalSpec, type ChartInterval } from "@/lib/market-data";
import { tickerOf } from "@/lib/symbol";

type LegendBar = { open: number; high: number; low: number; close: number };

export function LightweightChart({ symbol, interval }: { symbol: string; interval: ChartInterval }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [legend, setLegend] = useState<LegendBar | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      throw new Error("Chart container is not mounted.");
    }
    const spec = intervalSpec(interval);
    const palette = readChartPalette(container);
    const digits = priceFractionDigits(symbol);
    const chart: IChartApi = createChart(container, {
      autoSize: true,
      layout: {
        background: { color: palette.background },
        textColor: palette.text,
        fontFamily: "'Satoshi', system-ui, sans-serif",
        fontSize: 11,
      },
      localization: {
        priceFormatter: (price: number) => formatPrice(symbol, price),
      },
      grid: {
        vertLines: { color: palette.surface },
        horzLines: { color: palette.surface },
      },
      rightPriceScale: {
        borderColor: palette.border,
        minimumWidth: 64,
        scaleMargins: { top: 0.08, bottom: 0.24 },
      },
      timeScale: {
        borderColor: palette.border,
        timeVisible: spec.seconds < 86400,
        secondsVisible: false,
      },
      crosshair: {
        vertLine: { color: palette.muted, labelBackgroundColor: palette.primary },
        horzLine: { color: palette.muted, labelBackgroundColor: palette.primary },
      },
    });
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: palette.up,
      downColor: palette.down,
      borderUpColor: palette.up,
      borderDownColor: palette.down,
      wickUpColor: palette.up,
      wickDownColor: palette.down,
      priceFormat: { type: "price", precision: digits, minMove: 1 / 10 ** digits },
    });
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "",
    });
    volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    const series = buildMarketSeries(symbol, interval, { up: palette.up, down: palette.down });
    const last = series.candles[series.candles.length - 1];
    if (!last) {
      throw new Error(`Chart series is empty for ${symbol}.`);
    }
    candleSeries.setData(series.candles);
    volumeSeries.setData(series.volumes);
    chart.timeScale().fitContent();
    setLegend({ open: last.open, high: last.high, low: last.low, close: last.close });
    chart.subscribeCrosshairMove((param) => {
      const data = param.seriesData.get(candleSeries);
      if (!param.time || !data) {
        setLegend({ open: last.open, high: last.high, low: last.low, close: last.close });
        return;
      }
      const bar = data as CandlestickData<Time>;
      setLegend({ open: bar.open, high: bar.high, low: bar.low, close: bar.close });
    });
    return () => {
      chart.remove();
    };
  }, [symbol, interval]);

  const changePercent = legend ? ((legend.close - legend.open) / legend.open) * 100 : 0;

  return (
    <div className="absolute inset-0">
      <div
        ref={containerRef}
        className="h-full w-full"
        role="img"
        aria-label={`${symbol} ${interval} price chart`}
      />
      <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-sm border border-border bg-background/90 px-2 py-1 text-[10px] leading-4 text-muted-text">
        <span className="font-semibold text-foreground">{tickerOf(symbol)}</span>
        {legend ? (
          <>
            <span>
              O <span className="tabular text-foreground">{formatPrice(symbol, legend.open)}</span>
            </span>
            <span>
              H <span className="tabular text-foreground">{formatPrice(symbol, legend.high)}</span>
            </span>
            <span>
              L <span className="tabular text-foreground">{formatPrice(symbol, legend.low)}</span>
            </span>
            <span>
              C <span className="tabular text-foreground">{formatPrice(symbol, legend.close)}</span>
            </span>
            <ChangeIndicator changePercent={changePercent} variant="plain" />
          </>
        ) : null}
      </div>
    </div>
  );
}
