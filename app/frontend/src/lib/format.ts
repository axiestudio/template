export function priceFractionDigits(symbol: string): number {
  if (symbol.startsWith("FX:")) {
    return symbol.includes("JPY") ? 3 : 5;
  }
  return 2;
}

export function formatPrice(symbol: string, value: number): string {
  const digits = priceFractionDigits(symbol);
  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return formatter.format(value);
}

export function formatSignedValue(value: number, digits: number): string {
  const rounded = Number(value.toFixed(digits));
  const sign = rounded > 0 ? "+" : rounded < 0 ? "-" : "";
  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${sign}${formatter.format(Math.abs(rounded))}`;
}

export function formatChange(symbol: string, value: number): string {
  return formatSignedValue(value, priceFractionDigits(symbol));
}

export function formatChangePercent(value: number): string {
  return `${formatSignedValue(value, 2)}%`;
}

export type ChangeDirection = "up" | "down" | "flat";

export function changeDirection(value: number): ChangeDirection {
  const rounded = Number(value.toFixed(2));
  if (rounded > 0) {
    return "up";
  }
  if (rounded < 0) {
    return "down";
  }
  return "flat";
}
