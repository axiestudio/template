export function tickerOf(symbol: string): string {
  const parts = symbol.split(":");
  const ticker = parts[parts.length - 1];
  if (!ticker) {
    throw new Error(`Invalid instrument symbol: ${symbol}`);
  }
  return ticker;
}
