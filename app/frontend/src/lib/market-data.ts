import type { CandlestickData, HistogramData, Time, UTCTimestamp } from "lightweight-charts";

export type MarketCandle = CandlestickData<Time>;
export type MarketVolume = HistogramData<Time>;

export const MARKET_SERIES_DAYS = 180;

export type ChartInterval = "5m" | "15m" | "1H" | "4H" | "1D" | "1W";

export type IntervalSpec = {
  value: ChartInterval;
  widget: string;
  title: string;
  seconds: number;
  bars: number;
};

export const INTERVALS: IntervalSpec[] = [
  { value: "5m", widget: "5", title: "5 minutes", seconds: 300, bars: 120 },
  { value: "15m", widget: "15", title: "15 minutes", seconds: 900, bars: 120 },
  { value: "1H", widget: "60", title: "1 hour", seconds: 3600, bars: 120 },
  { value: "4H", widget: "240", title: "4 hours", seconds: 14400, bars: 120 },
  { value: "1D", widget: "D", title: "1 day", seconds: 86400, bars: 180 },
  { value: "1W", widget: "W", title: "1 week", seconds: 604800, bars: 104 },
];

export function intervalSpec(value: ChartInterval): IntervalSpec {
  const spec = INTERVALS.find((item) => item.value === value);
  if (!spec) {
    throw new Error(`Unknown chart interval: ${value}`);
  }
  return spec;
}

export type QuoteSummary = {
  symbol: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
};

type RawPoint = {
  candle: { time: UTCTimestamp; open: number; high: number; low: number; close: number };
  volume: number;
  isUp: boolean;
};

const ANCHOR_SECONDS = Math.floor(Date.UTC(2026, 11, 16, 20, 0, 0) / 1000);

function hashSymbol(symbol: string): number {
  let hash = 2166136261;
  for (let index = 0; index < symbol.length; index += 1) {
    hash ^= symbol.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) {
    state += 2147483646;
  }
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function basePriceFor(symbol: string): number {
  if (symbol.includes("BTC")) return 68000;
  if (symbol.includes("ETH")) return 3400;
  if (symbol.includes("SOL")) return 170;
  if (symbol.includes("JPY")) return 156;
  if (symbol.includes("EUR") || symbol.includes("GBP")) return 1.08;
  if (symbol.includes("GC")) return 2350;
  if (symbol.includes("CL")) return 78;
  if (symbol.includes("ES")) return 5400;
  if (symbol.includes("AAPL")) return 228;
  if (symbol.includes("NVDA")) return 132;
  if (symbol.includes("MSFT")) return 430;
  if (symbol.includes("TSLA")) return 248;
  if (symbol.includes("AMZN")) return 195;
  if (symbol.includes("JPM")) return 212;
  const digest = hashSymbol(symbol) % 400;
  return 40 + digest;
}

function roundPrice(value: number): number {
  return Number(value.toFixed(2));
}

function buildDailyPoints(symbol: string, count: number): RawPoint[] {
  const random = seededRandom(hashSymbol(symbol));
  const base = basePriceFor(symbol);
  const points: RawPoint[] = [];
  let close = base;
  for (let index = 0; index < count; index += 1) {
    const drift = base * 0.0008;
    const noise = (random() - 0.5) * base * 0.024;
    const open = close;
    const nextClose = Math.max(base * 0.35, open + drift + noise + (random() - 0.5) * base * 0.01);
    const high = Math.max(open, nextClose) + random() * base * 0.012;
    const low = Math.min(open, nextClose) - random() * base * 0.012;
    const time = (ANCHOR_SECONDS - (count - 1 - index) * 86400) as UTCTimestamp;
    points.push({
      candle: {
        time,
        open: roundPrice(open),
        high: roundPrice(high),
        low: roundPrice(low),
        close: roundPrice(nextClose),
      },
      volume: Math.round(1_000_000 + random() * 6_500_000),
      isUp: nextClose >= open,
    });
    close = nextClose;
  }
  return points;
}

function buildAnchoredPoints(symbol: string, spec: IntervalSpec, endPrice: number): RawPoint[] {
  const random = seededRandom(hashSymbol(`${symbol}:${spec.value}`));
  const base = basePriceFor(symbol);
  const volatility = base * 0.012 * Math.min(4, Math.max(0.35, Math.sqrt(spec.seconds / 3600)));
  const levels: number[] = [];
  let level = 0;
  for (let index = 0; index < spec.bars; index += 1) {
    level += (random() - 0.5) * volatility * 2;
    levels.push(level);
  }
  const lastLevel = levels[levels.length - 1];
  if (lastLevel === undefined) {
    throw new Error(`Interval series needs at least one bar: ${spec.value}`);
  }
  const shift = endPrice - lastLevel;
  const points: RawPoint[] = [];
  for (let index = 0; index < spec.bars; index += 1) {
    const raw = levels[index];
    if (raw === undefined) {
      throw new Error(`Interval series lost a bar: ${spec.value}`);
    }
    const close = raw + shift;
    let open: number;
    if (index === 0) {
      open = close - volatility * 0.15;
    } else {
      const previous = levels[index - 1];
      if (previous === undefined) {
        throw new Error(`Interval series lost the previous bar: ${spec.value}`);
      }
      open = previous + shift;
    }
    const spread = Math.abs(close - open) + volatility * (0.2 + random() * 0.5);
    const high = Math.max(open, close) + spread * 0.5;
    const low = Math.min(open, close) - spread * 0.5;
    const time = (ANCHOR_SECONDS - (spec.bars - 1 - index) * spec.seconds) as UTCTimestamp;
    points.push({
      candle: {
        time,
        open: roundPrice(open),
        high: roundPrice(high),
        low: roundPrice(low),
        close: roundPrice(close),
      },
      volume: Math.round(1_000_000 + random() * 6_500_000),
      isUp: close >= open,
    });
  }
  return points;
}

export function buildMarketSeries(
  symbol: string,
  interval: ChartInterval,
  palette: { up: string; down: string },
): { candles: MarketCandle[]; volumes: MarketVolume[] } {
  const spec = intervalSpec(interval);
  const daily = buildDailyPoints(symbol, MARKET_SERIES_DAYS);
  const lastDaily = daily[daily.length - 1];
  if (!lastDaily) {
    throw new Error(`Daily series is empty for ${symbol}.`);
  }
  const points = interval === "1D" ? daily : buildAnchoredPoints(symbol, spec, lastDaily.candle.close);
  return {
    candles: points.map((point) => point.candle),
    volumes: points.map((point) => ({
      time: point.candle.time,
      value: point.volume,
      color: point.isUp ? `${palette.up}55` : `${palette.down}55`,
    })),
  };
}

export function buildQuote(symbol: string): QuoteSummary {
  const points = buildDailyPoints(symbol, MARKET_SERIES_DAYS);
  const last = points[points.length - 1];
  const previous = points[points.length - 2];
  if (!last || !previous) {
    throw new Error(`Market series too short for quote: ${symbol}`);
  }
  const price = last.candle.close;
  const previousClose = previous.candle.close;
  const change = price - previousClose;
  const changePercent = (change / previousClose) * 100;
  return {
    symbol,
    price,
    previousClose,
    change,
    changePercent,
    open: last.candle.open,
    high: last.candle.high,
    low: last.candle.low,
  };
}
