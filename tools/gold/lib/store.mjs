import { Database } from "bun:sqlite";
import { writeFileSync } from "node:fs";
import { DATASET, SYMBOL, STYPE_IN, TIERS, TIMEFRAMES, bucketStart } from "./timeframes.mjs";

function createTables(db) {
  for (const tier of TIERS) {
    db.run(`CREATE TABLE IF NOT EXISTS ${tier.table} (
      ts INTEGER PRIMARY KEY,
      open REAL NOT NULL,
      high REAL NOT NULL,
      low REAL NOT NULL,
      close REAL NOT NULL,
      volume INTEGER NOT NULL,
      instrument_id INTEGER NOT NULL
    )`);
  }
  for (const tf of TIMEFRAMES) {
    if (tf.kind !== "derived") {
      continue;
    }
    db.run(`CREATE TABLE IF NOT EXISTS ${tf.table} (
      ts INTEGER PRIMARY KEY,
      open REAL NOT NULL,
      high REAL NOT NULL,
      low REAL NOT NULL,
      close REAL NOT NULL,
      volume INTEGER NOT NULL
    )`);
  }
  db.run(`CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS ingest_log (
    chunk TEXT PRIMARY KEY,
    schema TEXT NOT NULL,
    symbol TEXT NOT NULL,
    covered_start TEXT NOT NULL,
    covered_end TEXT NOT NULL,
    rows INTEGER NOT NULL,
    cost_usd REAL NOT NULL,
    file TEXT NOT NULL,
    sha256 TEXT NOT NULL,
    ingested_at TEXT NOT NULL
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS cost_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at TEXT NOT NULL,
    purpose TEXT NOT NULL,
    chunk TEXT NOT NULL,
    est_cost_usd REAL NOT NULL,
    rows INTEGER NOT NULL
  )`);
}

export function openStore(dbPath) {
  const db = new Database(dbPath, { create: true });
  db.run("PRAGMA journal_mode = WAL");
  db.run("PRAGMA synchronous = NORMAL");
  db.run("PRAGMA cache_size = -200000");
  createTables(db);
  return db;
}

export function insertBaseBars(db, table, bars) {
  const insert = db.prepare(
    `INSERT OR REPLACE INTO ${table} (ts, open, high, low, close, volume, instrument_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const flush = db.transaction((rows) => {
    for (const bar of rows) {
      insert.run(bar.ts, bar.open, bar.high, bar.low, bar.close, bar.volume, bar.instrumentId);
    }
  });
  flush(bars);
}

export function insertDerivedBars(db, table, bars) {
  const insert = db.prepare(
    `INSERT OR REPLACE INTO ${table} (ts, open, high, low, close, volume) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  const flush = db.transaction((rows) => {
    for (const bar of rows) {
      insert.run(bar.ts, bar.open, bar.high, bar.low, bar.close, bar.volume);
    }
  });
  flush(bars);
}

export function getIngest(db, chunkKey) {
  return db.query(
    "SELECT chunk, schema, symbol, covered_start, covered_end, rows, cost_usd, file, sha256, ingested_at FROM ingest_log WHERE chunk = ?",
  ).get(chunkKey);
}

export function upsertIngest(db, record) {
  db.prepare(
    `INSERT INTO ingest_log (chunk, schema, symbol, covered_start, covered_end, rows, cost_usd, file, sha256, ingested_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(chunk) DO UPDATE SET
       covered_start = excluded.covered_start,
       covered_end = excluded.covered_end,
       rows = excluded.rows,
       cost_usd = excluded.cost_usd,
       file = excluded.file,
       sha256 = excluded.sha256,
       ingested_at = excluded.ingested_at`,
  ).run(
    record.chunk,
    record.schema,
    record.symbol,
    record.coveredStart,
    record.coveredEnd,
    record.rows,
    record.costUsd,
    record.file,
    record.sha256,
    record.ingestedAt,
  );
}

export function addCost(db, record) {
  db.prepare(
    "INSERT INTO cost_ledger (at, purpose, chunk, est_cost_usd, rows) VALUES (?, ?, ?, ?, ?)",
  ).run(new Date().toISOString(), record.purpose, record.chunk, record.costUsd, record.rows);
}

export function setMeta(db, key, value) {
  db.prepare("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(
    key,
    value,
  );
}

export function getAllMeta(db) {
  const rows = db.query("SELECT key, value FROM meta ORDER BY key").all();
  const out = {};
  for (const row of rows) {
    out[row.key] = row.value;
  }
  return out;
}

export function lastTimestamp(db, table) {
  const row = db.query(`SELECT MAX(ts) AS last FROM ${table}`).get();
  return row.last;
}

export function tableStats(db, table) {
  const row = db.query(`SELECT COUNT(*) AS rows, MIN(ts) AS first, MAX(ts) AS last FROM ${table}`).get();
  let first = null;
  let last = null;
  if (row.first !== null) {
    first = new Date(row.first * 1000).toISOString();
    last = new Date(row.last * 1000).toISOString();
  }
  return { rows: row.rows, first, last };
}

export function rebuildDerived(db, tf) {
  if (tf.kind !== "derived") {
    throw new Error(`rebuildDerived only accepts derived timeframes, got ${tf.name}`);
  }
  db.run(`DELETE FROM ${tf.table}`);
  const insert = db.prepare(
    `INSERT INTO ${tf.table} (ts, open, high, low, close, volume) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  const flush = db.transaction((rows) => {
    for (const bar of rows) {
      insert.run(bar.ts, bar.open, bar.high, bar.low, bar.close, bar.volume);
    }
  });
  const iterator = db.query("SELECT ts, open, high, low, close, volume FROM gold_1m ORDER BY ts").iterate();
  let current = null;
  let pending = [];
  let total = 0;
  for (const row of iterator) {
    const bucket = bucketStart(tf.seconds, row.ts);
    if (current !== null && current.ts === bucket) {
      current.high = Math.max(current.high, row.high);
      current.low = Math.min(current.low, row.low);
      current.close = row.close;
      current.volume += row.volume;
      continue;
    }
    if (current !== null) {
      pending.push(current);
    }
    current = { ts: bucket, open: row.open, high: row.high, low: row.low, close: row.close, volume: row.volume };
    if (pending.length >= 100000) {
      flush(pending);
      total += pending.length;
      pending = [];
    }
  }
  if (current !== null) {
    pending.push(current);
  }
  if (pending.length > 0) {
    flush(pending);
    total += pending.length;
  }
  return total;
}

export function totalCost(db) {
  const row = db.query("SELECT SUM(est_cost_usd) AS total, COUNT(*) AS entries FROM cost_ledger").get();
  let total = 0;
  if (row.total !== null) {
    total = row.total;
  }
  return { total, entries: row.entries };
}

export function writeManifest(db, manifestPath) {
  const tables = {};
  for (const tf of TIMEFRAMES) {
    tables[tf.name] = { ...tableStats(db, tf.table), kind: tf.kind, seconds: tf.seconds, table: tf.table };
  }
  const ingest = db.query("SELECT COUNT(*) AS chunks, SUM(rows) AS rows FROM ingest_log").get();
  const costs = totalCost(db);
  const manifest = {
    provider: "Databento",
    dataset: DATASET,
    symbol: SYMBOL,
    stype_in: STYPE_IN,
    notes:
      "COMEX gold futures, volume-rolled front-month continuous contract (unadjusted), USD per troy ounce. Base tiers: gold_1m (full history) and gold_1s (recent). Derived timeframes aggregate gold_1m in UTC buckets. Sub-minute exports come from gold_1s.",
    base_tiers: TIERS.map((tier) => ({ tier: tier.tier, schema: tier.schema, table: tier.table, start: tier.start })),
    coverage: tables,
    ingest: { chunks: ingest.chunks, rows: ingest.rows },
    costs: { tracked_spend_usd: Number(costs.total.toFixed(6)), ledger_entries: costs.entries },
    meta: getAllMeta(db),
    updated_at: new Date().toISOString(),
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}
