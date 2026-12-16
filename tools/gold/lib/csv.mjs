const NANO = 1_000_000_000;

function roundPrice(nanoDollars) {
  return Math.round((nanoDollars / NANO) * 100) / 100;
}

function columnIndex(columns, name) {
  const position = columns.indexOf(name);
  if (position < 0) {
    throw new Error(`Missing CSV column: ${name}`);
  }
  return position;
}

export function parseDatabentoCsv(csv) {
  const trimmed = csv.trim();
  if (trimmed.length === 0) {
    throw new Error("Databento CSV response was empty");
  }
  const lines = trimmed.split("\n");
  const columns = lines[0].split(",");
  const tsAt = columnIndex(columns, "ts_event");
  const instrumentAt = columnIndex(columns, "instrument_id");
  const openAt = columnIndex(columns, "open");
  const highAt = columnIndex(columns, "high");
  const lowAt = columnIndex(columns, "low");
  const closeAt = columnIndex(columns, "close");
  const volumeAt = columnIndex(columns, "volume");
  const bars = [];
  for (const line of lines.slice(1)) {
    const cells = line.split(",");
    bars.push({
      ts: Math.floor(Number(cells[tsAt]) / NANO),
      open: roundPrice(Number(cells[openAt])),
      high: roundPrice(Number(cells[highAt])),
      low: roundPrice(Number(cells[lowAt])),
      close: roundPrice(Number(cells[closeAt])),
      volume: Number(cells[volumeAt]),
      instrumentId: Number(cells[instrumentAt]),
    });
  }
  bars.sort((left, right) => left.ts - right.ts);
  return bars;
}

export function formatCsvRow(bar) {
  return [
    new Date(bar.ts * 1000).toISOString(),
    bar.open.toFixed(2),
    bar.high.toFixed(2),
    bar.low.toFixed(2),
    bar.close.toFixed(2),
    bar.volume,
  ].join(",");
}

export function barsToCsv(bars) {
  const lines = ["ts_utc,open,high,low,close,volume"];
  for (const bar of bars) {
    lines.push(formatCsvRow(bar));
  }
  return `${lines.join("\n")}\n`;
}
