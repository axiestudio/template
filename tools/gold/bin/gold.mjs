import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { createClient } from "../lib/databento.mjs";
import { barsToCsv, parseDatabentoCsv } from "../lib/csv.mjs";
import {
  DATASET,
  DB_PATH,
  EXPORT_DIR,
  MANIFEST_PATH,
  RAW_DIR,
  SYMBOL,
  STYPE_IN,
  TIERS,
  TIMEFRAMES,
  bucketStart,
  derivedTimeframes,
  findTimeframe,
  monthChunks,
} from "../lib/timeframes.mjs";
import {
  addCost,
  getAllMeta,
  getIngest,
  insertBaseBars,
  lastTimestamp,
  openStore,
  rebuildDerived,
  tableStats,
  totalCost,
  upsertIngest,
  writeManifest,
  setMeta,
} from "../lib/store.mjs";

function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}

function parseFlags(args) {
  const flags = {};
  let index = 0;
  while (index < args.length) {
    const token = args[index];
    if (!token.startsWith("--")) {
      throw new Error(`Unexpected argument: ${token}`);
    }
    const key = token.slice(2);
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }
    flags[key] = value;
    index += 2;
  }
  return flags;
}

function flagString(flags, name, initial) {
  const raw = flags[name];
  if (raw === undefined) {
    return initial;
  }
  return raw;
}

function flagRequired(flags, name) {
  const raw = flags[name];
  if (raw === undefined) {
    throw new Error(`--${name} is required`);
  }
  return raw;
}

function flagNumber(flags, name, initial) {
  const raw = flags[name];
  if (raw === undefined) {
    return initial;
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid --${name}: ${raw}`);
  }
  return value;
}

function resolveApiKey(flags) {
  const keyNumber = flagString(flags, "key", "1");
  if (keyNumber === "1") {
    return process.env.DATABENTO_API_KEY;
  }
  return process.env[`DATABENTO_API_KEY_${keyNumber}`];
}

function selectedTiers(value) {
  const names = value.split(",").map((item) => item.trim());
  const tiers = TIERS.filter((tier) => names.includes(tier.tier));
  if (tiers.length !== names.length) {
    throw new Error(`Unknown tier in --schemas ${value}. Valid tiers: ${TIERS.map((tier) => tier.tier).join(", ")}`);
  }
  return tiers;
}

function isoFromDataset(value) {
  return new Date(`${value.slice(0, 19)}Z`).toISOString();
}

function rawPathFor(tier, chunk, fetchStart) {
  const symbolDir = SYMBOL.replaceAll(".", "_");
  const year = chunk.label.slice(0, 4);
  const name = `${chunk.label}_from-${fetchStart.slice(0, 10)}.csv.gz`;
  return join(RAW_DIR, tier.schema, symbolDir, year, name);
}

function openDatabase() {
  mkdirSync(dirname(DB_PATH), { recursive: true });
  return openStore(DB_PATH);
}

function setBaseMeta(db) {
  setMeta(db, "dataset", DATASET);
  setMeta(db, "symbol", SYMBOL);
  setMeta(db, "stype_in", STYPE_IN);
}

async function ingestEntries(db, client, tier, entries, purpose) {
  let spent = 0;
  let totalRows = 0;
  let index = 0;
  for (const entry of entries) {
    index += 1;
    const csv = await client.getRangeCsv(tier.schema, entry.fetchStart, entry.fetchEnd);
    const filePath = rawPathFor(tier, entry.chunk, entry.fetchStart);
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, gzipSync(Buffer.from(csv)));
    const bars = parseDatabentoCsv(csv);
    insertBaseBars(db, tier.table, bars);
    const chunkKey = `${tier.schema}:${entry.chunk.label}`;
    let coveredStart = entry.chunk.start;
    if (entry.existing) {
      coveredStart = entry.existing.covered_start;
    }
    upsertIngest(db, {
      chunk: chunkKey,
      schema: tier.schema,
      symbol: SYMBOL,
      coveredStart,
      coveredEnd: entry.chunk.end,
      rows: bars.length,
      costUsd: entry.costUsd,
      file: filePath.replaceAll("\\", "/"),
      sha256: sha256(csv),
      ingestedAt: new Date().toISOString(),
    });
    addCost(db, { purpose, chunk: chunkKey, costUsd: entry.costUsd, rows: bars.length });
    spent += entry.costUsd;
    totalRows += bars.length;
    console.log(
      `[${index}/${entries.length}] ${chunkKey} ${entry.fetchStart} -> ${entry.fetchEnd} rows=${bars.length} cost=$${entry.costUsd.toFixed(4)} total=$${spent.toFixed(2)}`,
    );
  }
  return { spent, totalRows };
}

async function deriveAll(db) {
  const results = [];
  for (const tf of derivedTimeframes()) {
    const started = Date.now();
    const rows = rebuildDerived(db, tf);
    results.push({ timeframe: tf.name, rows, ms: Date.now() - started });
    console.log(`derived ${tf.name}: rows=${rows} ms=${Date.now() - started}`);
  }
  return results;
}

function parseBoundFrom(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return Date.parse(`${value}T00:00:00Z`) / 1000;
  }
  return Date.parse(value) / 1000;
}

function parseBoundToExclusive(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return Date.parse(`${value}T00:00:00Z`) / 1000 + 86400;
  }
  return Date.parse(value) / 1000;
}

async function runBackfill(flags) {
  const maxCost = flagNumber(flags, "max-cost", 90);
  const tiers = selectedTiers(flagString(flags, "schemas", "1m,1s"));
  const overrideFrom = flags.from;
  const overrideTo = flags.to;
  const client = createClient(resolveApiKey(flags));
  const db = openDatabase();
  const datasetRange = await client.getDatasetRange();
  const datasetStart = isoFromDataset(datasetRange.start);
  const pending = [];
  const skipped = [];
  for (const tier of tiers) {
    let tierStart = tier.start;
    if (overrideFrom !== undefined) {
      const parsedFrom = Date.parse(overrideFrom);
      if (!Number.isFinite(parsedFrom)) {
        throw new Error(`Invalid --from: ${overrideFrom}`);
      }
      tierStart = new Date(parsedFrom).toISOString();
    }
    if (tierStart === null) {
      tierStart = datasetStart;
    }
    let effectiveEnd = await client.resolveAvailableEnd(tier.schema);
    if (overrideTo !== undefined) {
      const parsedTo = Date.parse(overrideTo);
      if (!Number.isFinite(parsedTo)) {
        throw new Error(`Invalid --to: ${overrideTo}`);
      }
      if (parsedTo < Date.parse(effectiveEnd)) {
        effectiveEnd = new Date(parsedTo).toISOString();
      }
    }
    console.log(`tier ${tier.tier}: ${tierStart} -> ${effectiveEnd}`);
    const chunks = monthChunks(tierStart, effectiveEnd);
    for (const chunk of chunks) {
      const chunkKey = `${tier.schema}:${chunk.label}`;
      const existing = getIngest(db, chunkKey);
      let fetchStart = chunk.start;
      if (existing) {
        const coveredEndMs = Date.parse(existing.covered_end);
        if (coveredEndMs >= chunk.endMs) {
          skipped.push(chunkKey);
          continue;
        }
        fetchStart = new Date(Math.max(chunk.startMs, coveredEndMs)).toISOString();
      }
      pending.push({ tier, chunk, fetchStart, fetchEnd: chunk.end, existing });
    }
  }
  console.log(`chunks: ${pending.length} pending, ${skipped.length} already covered`);
  let estimate = 0;
  for (const entry of pending) {
    entry.costUsd = await client.getCost(entry.tier.schema, entry.fetchStart, entry.fetchEnd);
    estimate += entry.costUsd;
  }
  console.log(`estimated cost for ${pending.length} chunks: $${estimate.toFixed(4)} (cap $${maxCost.toFixed(2)})`);
  if (estimate > maxCost) {
    throw new Error(`Estimated cost $${estimate.toFixed(4)} exceeds --max-cost $${maxCost.toFixed(2)}; nothing downloaded`);
  }
  setBaseMeta(db);
  let spent = 0;
  let rows = 0;
  for (const tier of tiers) {
    const entries = pending.filter((entry) => entry.tier.schema === tier.schema);
    if (entries.length === 0) {
      continue;
    }
    const result = await ingestEntries(db, client, tier, entries, "backfill");
    spent += result.spent;
    rows += result.totalRows;
  }
  await deriveAll(db);
  const manifest = writeManifest(db, MANIFEST_PATH);
  console.log(`backfill done: spent=$${spent.toFixed(4)} new_rows=${rows} tracked_spend=$${manifest.costs.tracked_spend_usd}`);
  db.close();
}

async function runSync(flags) {
  const maxCost = flagNumber(flags, "max-cost", 5);
  const tiers = selectedTiers(flagString(flags, "schemas", "1m,1s"));
  const client = createClient(resolveApiKey(flags));
  const db = openDatabase();
  const pending = [];
  for (const tier of tiers) {
    const last = lastTimestamp(db, tier.table);
    if (last === null) {
      throw new Error(`Table ${tier.table} is empty; run backfill before sync`);
    }
    const fetchFromMs = (last + 1 - 60) * 1000;
    const fetchFromIso = new Date(fetchFromMs).toISOString();
    const effectiveEnd = await client.resolveAvailableEnd(tier.schema);
    const endMs = Date.parse(effectiveEnd);
    if (endMs <= (last + 1) * 1000) {
      console.log(`tier ${tier.tier}: up to date at ${new Date(last * 1000).toISOString()}`);
      continue;
    }
    console.log(`tier ${tier.tier}: ${fetchFromIso} -> ${effectiveEnd} (last bar ${new Date(last * 1000).toISOString()})`);
    const chunks = monthChunks(fetchFromIso, effectiveEnd);
    for (const chunk of chunks) {
      const chunkKey = `${tier.schema}:${chunk.label}`;
      const existing = getIngest(db, chunkKey);
      pending.push({ tier, chunk, fetchStart: chunk.start, fetchEnd: chunk.end, existing });
    }
  }
  if (pending.length === 0) {
    console.log("sync: nothing new; no cost");
    db.close();
    return;
  }
  let estimate = 0;
  for (const entry of pending) {
    entry.costUsd = await client.getCost(entry.tier.schema, entry.fetchStart, entry.fetchEnd);
    estimate += entry.costUsd;
  }
  console.log(`sync estimate for ${pending.length} chunks: $${estimate.toFixed(4)} (cap $${maxCost.toFixed(2)})`);
  if (estimate > maxCost) {
    throw new Error(`Estimated sync cost $${estimate.toFixed(4)} exceeds --max-cost $${maxCost.toFixed(2)}; nothing downloaded`);
  }
  setBaseMeta(db);
  let spent = 0;
  let rows = 0;
  for (const tier of tiers) {
    const entries = pending.filter((entry) => entry.tier.schema === tier.schema);
    if (entries.length === 0) {
      continue;
    }
    const result = await ingestEntries(db, client, tier, entries, "sync");
    spent += result.spent;
    rows += result.totalRows;
  }
  await deriveAll(db);
  const manifest = writeManifest(db, MANIFEST_PATH);
  console.log(`sync done: spent=$${spent.toFixed(4)} new_rows=${rows} tracked_spend=$${manifest.costs.tracked_spend_usd}`);
  db.close();
}

async function runDerive(flags) {
  const db = openDatabase();
  const value = flagString(flags, "tf", "all");
  let targets = derivedTimeframes();
  if (value !== "all") {
    const names = value.split(",").map((item) => item.trim());
    targets = names.map((name) => findTimeframe(name));
  }
  const results = [];
  for (const tf of targets) {
    if (tf.kind !== "derived") {
      throw new Error(`${tf.name} is a base tier, not a derived timeframe`);
    }
    const started = Date.now();
    const rows = rebuildDerived(db, tf);
    results.push({ timeframe: tf.name, rows, ms: Date.now() - started });
    console.log(`derived ${tf.name}: rows=${rows} ms=${Date.now() - started}`);
  }
  writeManifest(db, MANIFEST_PATH);
  db.close();
  return results;
}

async function runExport(flags) {
  const tf = findTimeframe(flagRequired(flags, "tf"));
  const fromValue = flagRequired(flags, "from");
  const toValue = flagRequired(flags, "to");
  const fromSec = parseBoundFrom(fromValue);
  const toSec = parseBoundToExclusive(toValue);
  if (!Number.isFinite(fromSec) || !Number.isFinite(toSec)) {
    throw new Error(`Invalid date range: ${fromValue} -> ${toValue}`);
  }
  if (!(toSec > fromSec)) {
    throw new Error(`--to must be after --from: ${fromValue} -> ${toValue}`);
  }
  const db = openDatabase();
  const rows = db
    .query(`SELECT ts, open, high, low, close, volume FROM ${tf.table} WHERE ts >= ? AND ts < ? ORDER BY ts`)
    .all(fromSec, toSec);
  db.close();
  if (rows.length === 0) {
    throw new Error(`No rows in ${tf.table} between ${fromValue} and ${toValue}`);
  }
  const safeFrom = fromValue.replaceAll(":", "").replaceAll("+", "p");
  const safeTo = toValue.replaceAll(":", "").replaceAll("+", "p");
  let outPath = flags.out;
  if (outPath === undefined) {
    mkdirSync(EXPORT_DIR, { recursive: true });
    outPath = join(EXPORT_DIR, `${tf.name}_${safeFrom}_${safeTo}.csv`);
  }
  mkdirSync(dirname(outPath), { recursive: true });
  const csv = barsToCsv(rows);
  writeFileSync(outPath, csv);
  console.log(
    `exported ${rows.length} rows ${tf.name} ${new Date(rows[0].ts * 1000).toISOString()} -> ${new Date(rows[rows.length - 1].ts * 1000).toISOString()} to ${outPath} (${Buffer.byteLength(csv)} bytes)`,
  );
  return { timeframe: tf.name, rows: rows.length, out: outPath };
}

async function runStatus() {
  const db = openDatabase();
  const tables = {};
  for (const tf of TIMEFRAMES) {
    tables[tf.name] = { ...tableStats(db, tf.table), table: tf.table, kind: tf.kind, seconds: tf.seconds };
  }
  const ingest = db.query("SELECT COUNT(*) AS chunks, MIN(covered_start) AS start, MAX(covered_end) AS end FROM ingest_log").get();
  const costs = totalCost(db);
  const report = {
    db: DB_PATH,
    tables,
    ingest: { chunks: ingest.chunks, covered_start: ingest.start, covered_end: ingest.end },
    costs: { tracked_spend_usd: Number(costs.total.toFixed(6)), ledger_entries: costs.entries },
    meta: getAllMeta(db),
  };
  db.close();
  console.log(JSON.stringify(report, null, 2));
  return report;
}

function invalidRowCount(db, table) {
  const row = db
    .query(
      `SELECT COUNT(*) AS n FROM ${table}
       WHERE high < low OR high < open OR high < close OR low > open OR low > close OR open <= 0 OR close <= 0 OR volume < 0`,
    )
    .get();
  return row.n;
}

function compareDerivedWindow(db, tf, windowStartSec) {
  const baseRows = db
    .query("SELECT ts, open, high, low, close, volume FROM gold_1m WHERE ts >= ? ORDER BY ts")
    .all(windowStartSec);
  const buckets = new Map();
  for (const row of baseRows) {
    const bucket = bucketStart(tf.seconds, row.ts);
    const existing = buckets.get(bucket);
    if (existing === undefined) {
      buckets.set(bucket, { ts: bucket, open: row.open, high: row.high, low: row.low, close: row.close, volume: row.volume });
      continue;
    }
    existing.high = Math.max(existing.high, row.high);
    existing.low = Math.min(existing.low, row.low);
    existing.close = row.close;
    existing.volume += row.volume;
  }
  const stored = db
    .query(`SELECT ts, open, high, low, close, volume FROM ${tf.table} WHERE ts >= ? ORDER BY ts`)
    .all(windowStartSec);
  const storedMap = new Map(stored.map((row) => [row.ts, row]));
  let compared = 0;
  let mismatches = 0;
  for (const expected of buckets.values()) {
    const actual = storedMap.get(expected.ts);
    compared += 1;
    if (actual === undefined) {
      mismatches += 1;
      continue;
    }
    const same =
      Math.abs(actual.open - expected.open) < 0.0001 &&
      Math.abs(actual.high - expected.high) < 0.0001 &&
      Math.abs(actual.low - expected.low) < 0.0001 &&
      Math.abs(actual.close - expected.close) < 0.0001 &&
      actual.volume === expected.volume;
    if (!same) {
      mismatches += 1;
    }
  }
  if (stored.length !== buckets.size) {
    mismatches += Math.abs(stored.length - buckets.size);
  }
  return { compared, mismatches };
}

function compareSecondVsMinute(db) {
  const oneSecondStats = tableStats(db, "gold_1s");
  if (oneSecondStats.rows === 0) {
    return { compared: 0, mismatches: 0, missingMinutes: 0 };
  }
  const firstSec = Date.parse(oneSecondStats.first) / 1000;
  const lastSec = Date.parse(oneSecondStats.last) / 1000;
  const startMinute = Math.ceil(firstSec / 60) * 60;
  const endMinute = Math.floor(lastSec / 60) * 60;
  const buckets = new Map();
  const iterator = db
    .query("SELECT ts, open, high, low, close, volume FROM gold_1s WHERE ts >= ? AND ts < ? ORDER BY ts")
    .iterate(startMinute, endMinute);
  for (const row of iterator) {
    const bucket = Math.floor(row.ts / 60) * 60;
    const existing = buckets.get(bucket);
    if (existing === undefined) {
      buckets.set(bucket, { ts: bucket, open: row.open, high: row.high, low: row.low, close: row.close, volume: row.volume });
      continue;
    }
    existing.high = Math.max(existing.high, row.high);
    existing.low = Math.min(existing.low, row.low);
    existing.close = row.close;
    existing.volume += row.volume;
  }
  const minutes = db
    .query("SELECT ts, open, high, low, close, volume FROM gold_1m WHERE ts >= ? AND ts < ? ORDER BY ts")
    .all(startMinute, endMinute);
  const minuteMap = new Map(minutes.map((row) => [row.ts, row]));
  let compared = 0;
  let mismatches = 0;
  for (const expected of buckets.values()) {
    const actual = minuteMap.get(expected.ts);
    if (actual === undefined) {
      mismatches += 1;
      continue;
    }
    compared += 1;
    const same =
      Math.abs(actual.open - expected.open) < 0.0001 &&
      Math.abs(actual.high - expected.high) < 0.0001 &&
      Math.abs(actual.low - expected.low) < 0.0001 &&
      Math.abs(actual.close - expected.close) < 0.0001 &&
      actual.volume === expected.volume;
    if (!same) {
      mismatches += 1;
    }
  }
  const missingMinutes = minutes.length - compared;
  return { compared, mismatches, missingMinutes };
}

async function runVerify() {
  const db = openDatabase();
  const failures = [];
  const tables = {};
  for (const tf of TIMEFRAMES) {
    const stats = tableStats(db, tf.table);
    const invalid = invalidRowCount(db, tf.table);
    tables[tf.name] = { ...stats, invalidRows: invalid };
    if (stats.rows === 0) {
      failures.push(`${tf.table} is empty`);
    }
    if (invalid > 0) {
      failures.push(`${tf.table} has ${invalid} invalid OHLC rows`);
    }
  }
  const dailyStats = tableStats(db, "gold_1d");
  const dailyLastSec = Math.floor(Date.parse(dailyStats.last) / 1000);
  const derivedChecks = {};
  for (const tf of derivedTimeframes()) {
    const windowStart = bucketStart(tf.seconds, dailyLastSec - 5 * 86400);
    const result = compareDerivedWindow(db, tf, windowStart);
    derivedChecks[tf.name] = result;
    if (result.mismatches > 0) {
      failures.push(`${tf.table} derived check: ${result.mismatches} mismatches of ${result.compared}`);
    }
  }
  const secondCheck = compareSecondVsMinute(db);
  if (secondCheck.compared > 0 && secondCheck.mismatches > secondCheck.compared * 0.001) {
    failures.push(`gold_1s vs gold_1m mismatch: ${secondCheck.mismatches} of ${secondCheck.compared}`);
  }
  const gaps = db
    .query(
      "SELECT ts, ts - LAG(ts) OVER (ORDER BY ts) AS gap FROM gold_1d ORDER BY gap DESC LIMIT 5",
    )
    .all()
    .map((row) => ({ date: new Date(row.ts * 1000).toISOString().slice(0, 10), gapDays: row.gap / 86400 }));
  const costs = totalCost(db);
  const report = {
    tables,
    derivedChecks,
    secondVsMinute: secondCheck,
    largestDailyGaps: gaps,
    tracked_spend_usd: Number(costs.total.toFixed(6)),
    failures,
  };
  console.log(JSON.stringify(report, null, 2));
  db.close();
  if (failures.length > 0) {
    throw new Error(`verify failed: ${failures.join("; ")}`);
  }
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (command === undefined) {
    throw new Error("Usage: gold.mjs <backfill|sync|derive|export|status|verify> [--flag value ...]");
  }
  const flags = parseFlags(rest);
  if (command === "backfill") {
    await runBackfill(flags);
    return;
  }
  if (command === "sync") {
    await runSync(flags);
    return;
  }
  if (command === "derive") {
    await runDerive(flags);
    return;
  }
  if (command === "export") {
    await runExport(flags);
    return;
  }
  if (command === "status") {
    await runStatus();
    return;
  }
  if (command === "verify") {
    await runVerify();
    return;
  }
  throw new Error(`Unknown command: ${command}`);
}

await main();
