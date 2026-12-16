import type { Instrument } from "./contracts";

export const INSTRUMENTS: Instrument[] = [
  { symbol: "NASDAQ:AAPL", label: "Apple", exchange: "NASDAQ", category: "Stocks" },
  { symbol: "NASDAQ:NVDA", label: "NVIDIA", exchange: "NASDAQ", category: "Stocks" },
  { symbol: "NASDAQ:MSFT", label: "Microsoft", exchange: "NASDAQ", category: "Stocks" },
  { symbol: "NASDAQ:TSLA", label: "Tesla", exchange: "NASDAQ", category: "Stocks" },
  { symbol: "NASDAQ:AMZN", label: "Amazon", exchange: "NASDAQ", category: "Stocks" },
  { symbol: "NYSE:JPM", label: "JPMorgan Chase", exchange: "NYSE", category: "Stocks" },
  { symbol: "BINANCE:BTCUSDT", label: "Bitcoin", exchange: "BINANCE", category: "Crypto" },
  { symbol: "BINANCE:ETHUSDT", label: "Ethereum", exchange: "BINANCE", category: "Crypto" },
  { symbol: "BINANCE:SOLUSDT", label: "Solana", exchange: "BINANCE", category: "Crypto" },
  { symbol: "FX:EURUSD", label: "Euro / US Dollar", exchange: "FX", category: "Forex" },
  { symbol: "FX:GBPUSD", label: "British Pound / US Dollar", exchange: "FX", category: "Forex" },
  { symbol: "FX:USDJPY", label: "US Dollar / Japanese Yen", exchange: "FX", category: "Forex" },
  { symbol: "COMEX:GC1!", label: "Gold Futures", exchange: "COMEX", category: "Futures" },
  { symbol: "NYMEX:CL1!", label: "Crude Oil Futures", exchange: "NYMEX", category: "Futures" },
  { symbol: "CME:ES1!", label: "S&P 500 Futures", exchange: "CME", category: "Futures" },
];

export const DEFAULT_SYMBOL = "NASDAQ:AAPL";
