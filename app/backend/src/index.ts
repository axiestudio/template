import { getMigrations } from "better-auth/db/migration";
import { app } from "./app";
import { authConfig } from "./auth";
import { env } from "./env";
import { ensureAdminUser } from "./seed-admin";

const migrations = await getMigrations(authConfig);
await migrations.runMigrations();
await ensureAdminUser();

export default {
  port: env.port,
  fetch: app.fetch,
};
