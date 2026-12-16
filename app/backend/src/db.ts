import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { env } from "./env";

const databaseFile = env.databasePath === ":memory:" ? env.databasePath : resolve(env.databasePath);

if (databaseFile !== ":memory:") {
  mkdirSync(dirname(databaseFile), { recursive: true });
}

export function configureDatabase(target: Database): void {
  target.exec("PRAGMA journal_mode = WAL;");
  target.exec("PRAGMA foreign_keys = ON;");
  target.exec("PRAGMA busy_timeout = 5000;");
}

export const database = new Database(databaseFile);
configureDatabase(database);
