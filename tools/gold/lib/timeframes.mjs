export const DATASET = "GLBX.MDP3";
export const SYMBOL = "GC.v.0";
export const STYPE_IN = "continuous";
export const DATA_DIR = "data/gold";
export const DB_PATH = "data/gold/sqlite/gold.sqlite";
export const MANIFEST_PATH = "data/gold/manifest.json";
export const RAW_DIR = "data/gold/raw";
export const EXPORT_DIR = "data/gold/exports";

export const ONESECOND_START = "2024-10-01T00:00:00.000Z";

export const TIERS = [
  { tier: "1m", schema: "ohlcv-1m", table: "gold_1m", start: null },
  { tier: "1s", schema: "ohlcv-1s", table: "gold_1s", start: ONESECOND_START },
];

export const TIMEFRAMES = [
  { name: "1s", seconds: 1, table: "gold_1s", kind: "base" },
  { name: "1m", seconds: 60, table: "gold_1m", kind: "base" },
  { name: "5m", seconds: 300, table: "gold_5m", kind: "derived" },
  { name: "15m", seconds: 900, table: "gold_15m", kind: "derived" },
  { name: "1h", seconds: 3600, table: "gold_1h", kind: "derived" },
  { name: "4h", seconds: 14400, table: "gold_4h", kind: "derived" },
  { name: "1d", seconds: 86400, table: "gold_1d", kind: "derived" },
  { name: "1w", seconds: 604800, table: "gold_1w", kind: "derived" },
];

const WEEK_OFFSET_SECONDS = 345600;

export function bucketStart(seconds, ts) {
  if (seconds === 604800) {
    return Math.floor((ts - WEEK_OFFSET_SECONDS) / seconds) * seconds + WEEK_OFFSET_SECONDS;
  }
  return Math.floor(ts / seconds) * seconds;
}

export function findTimeframe(name) {
  const entry = TIMEFRAMES.find((item) => item.name === name);
  if (!entry) {
    throw new Error(`Unknown timeframe: ${name}. Valid: ${TIMEFRAMES.map((item) => item.name).join(", ")}`);
  }
  return entry;
}

export function derivedTimeframes() {
  return TIMEFRAMES.filter((item) => item.kind === "derived");
}

export function findTier(schema) {
  const entry = TIERS.find((item) => item.schema === schema);
  if (!entry) {
    throw new Error(`Unknown schema: ${schema}`);
  }
  return entry;
}

export function monthChunks(startIso, endIso) {
  const startMs = Date.parse(startIso);
  const endMs = Date.parse(endIso);
  if (!(endMs > startMs)) {
    return [];
  }
  const chunks = [];
  const cursor = new Date(startMs);
  let year = cursor.getUTCFullYear();
  let month = cursor.getUTCMonth();
  while (true) {
    const monthStart = Date.UTC(year, month, 1);
    if (monthStart >= endMs) {
      break;
    }
    const monthEnd = Date.UTC(year, month + 1, 1);
    const chunkStart = Math.max(monthStart, startMs);
    const chunkEnd = Math.min(monthEnd, endMs);
    if (chunkEnd > chunkStart) {
      chunks.push({
        label: `${year}-${String(month + 1).padStart(2, "0")}`,
        start: new Date(chunkStart).toISOString(),
        end: new Date(chunkEnd).toISOString(),
        startMs: chunkStart,
        endMs: chunkEnd,
      });
    }
    month += 1;
    if (month === 12) {
      month = 0;
      year += 1;
    }
  }
  return chunks;
}
