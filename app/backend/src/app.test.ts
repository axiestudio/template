import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type {
  ApiError,
  HealthResponse,
  InstrumentsResponse,
  MeResponse,
  UpdateUserRoleResponse,
  UsersResponse,
} from "@corbi/domain";

process.env.PORT = "4000";
process.env.DATABASE_PATH = ":memory:";
process.env.BETTER_AUTH_SECRET = "corbi-test-secret-0123456789abcdef0123456789";
process.env.BETTER_AUTH_URL = "http://localhost:4000";
process.env.FRONTEND_ORIGIN = "http://localhost:5173";
process.env.ADMIN_NAME = "Test Admin";
process.env.ADMIN_EMAIL = "admin@test.local";
process.env.ADMIN_PASSWORD = "test-password-1234";
process.env.AUTO_LOGIN_ENABLED = "true";

const { getMigrations } = await import("better-auth/db/migration");
const { auth, authConfig } = await import("./auth");
const { configureDatabase, database } = await import("./db");
const { ensureAdminUser } = await import("./seed-admin");
const { createApp } = await import("./app");

const migrations = await getMigrations(authConfig);
await migrations.runMigrations();
await ensureAdminUser();

const app = createApp({ autoLoginEnabled: true });
const disabledApp = createApp({ autoLoginEnabled: false });

const viewer = await auth.api.createUser({
  body: {
    email: "viewer@test.local",
    password: "viewer-password-1234",
    name: "Viewer Test",
    role: "viewer",
  },
});

let signInSequence = 0;

function cookiePair(setCookie: string | null): string {
  if (!setCookie) {
    throw new Error("Missing session cookie");
  }
  const [pair] = setCookie.split(";");
  if (!pair) {
    throw new Error("Missing session cookie pair");
  }
  return pair;
}

async function signIn(email: string, password: string): Promise<string> {
  signInSequence += 1;
  const response = await app.request("/api/auth/sign-in/email", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "http://localhost:5173",
      "x-forwarded-for": `10.0.0.${signInSequence}`,
    },
    body: JSON.stringify({ email, password }),
  });
  expect(response.status).toBe(200);
  return cookiePair(response.headers.get("set-cookie"));
}

describe("corbi backend", () => {
  test("health endpoint is public", async () => {
    const response = await app.request("/api/health");
    expect(response.status).toBe(200);
    const body = (await response.json()) as HealthResponse;
    expect(body.status).toBe("ok");
  });

  test("unauthenticated API calls return the error envelope", async () => {
    const response = await app.request("/api/me");
    expect(response.status).toBe(401);
    const body = (await response.json()) as ApiError;
    expect(body.error.code).toBe("UNAUTHENTICATED");
  });

  test("bad credentials are rejected", async () => {
    const response = await app.request("/api/auth/sign-in/email", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.1.1" },
      body: JSON.stringify({ email: "admin@test.local", password: "wrong-password" }),
    });
    expect(response.status).toBe(401);
  });

  test("sign-up is disabled", async () => {
    const response = await app.request("/api/auth/sign-up/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "unknown@test.local",
        password: "password-1234",
        name: "Unknown",
      }),
    });
    expect(response.status).toBe(400);
  });

  test("seeded admin can sign in and receives RBAC permissions", async () => {
    const cookie = await signIn("admin@test.local", "test-password-1234");
    const meResponse = await app.request("/api/me", { headers: { cookie } });
    expect(meResponse.status).toBe(200);
    const me = (await meResponse.json()) as MeResponse;
    expect(me.user.email).toBe("admin@test.local");
    expect(me.user.role).toBe("admin");
    expect(me.permissions.user).toEqual(["list", "update"]);
    expect(me.permissions.chart).toEqual(["view", "configure"]);

    const instrumentsResponse = await app.request("/api/market/instruments", { headers: { cookie } });
    expect(instrumentsResponse.status).toBe(200);
    const instruments = (await instrumentsResponse.json()) as InstrumentsResponse;
    expect(instruments.instruments.length).toBeGreaterThan(0);
    expect(instruments.defaultSymbol).toBe("NASDAQ:AAPL");

    const usersResponse = await app.request("/api/admin/users", { headers: { cookie } });
    expect(usersResponse.status).toBe(200);
    const users = (await usersResponse.json()) as UsersResponse;
    expect(users.users.some((user) => user.email === "admin@test.local" && user.role === "admin")).toBe(true);
  });

  test("viewer is forbidden from admin APIs and admin can change their role", async () => {
    const viewerCookie = await signIn("viewer@test.local", "viewer-password-1234");
    const forbidden = await app.request("/api/admin/users", { headers: { cookie: viewerCookie } });
    expect(forbidden.status).toBe(403);
    const forbiddenBody = (await forbidden.json()) as ApiError;
    expect(forbiddenBody.error.code).toBe("FORBIDDEN");

    const adminCookie = await signIn("admin@test.local", "test-password-1234");
    const invalid = await app.request(`/api/admin/users/${viewer.user.id}/role`, {
      method: "PATCH",
      headers: { "content-type": "application/json", cookie: adminCookie },
      body: JSON.stringify({ role: "owner" }),
    });
    expect(invalid.status).toBe(400);

    const updated = await app.request(`/api/admin/users/${viewer.user.id}/role`, {
      method: "PATCH",
      headers: { "content-type": "application/json", cookie: adminCookie },
      body: JSON.stringify({ role: "analyst" }),
    });
    expect(updated.status).toBe(200);
    const updatedBody = (await updated.json()) as UpdateUserRoleResponse;
    expect(updatedBody.user.role).toBe("analyst");

    const viewerMe = await app.request("/api/me", { headers: { cookie: viewerCookie } });
    const viewerMeBody = (await viewerMe.json()) as MeResponse;
    expect(viewerMeBody.user.role).toBe("analyst");
    expect(viewerMeBody.permissions.chart).toEqual(["view", "configure"]);
    expect(viewerMeBody.permissions.user).toEqual([]);
  });

  test("sqlite pragmas are applied and the better-auth schema exists", () => {
    const target = new Database(":memory:");
    configureDatabase(target);
    const foreignKeys = target.query("PRAGMA foreign_keys").get() as { foreign_keys: number };
    const busyTimeout = target.query("PRAGMA busy_timeout").get() as { timeout: number };
    const journalMode = target.query("PRAGMA journal_mode").get() as { journal_mode: string };
    expect(foreignKeys.foreign_keys).toBe(1);
    expect(busyTimeout.timeout).toBe(5000);
    expect(journalMode.journal_mode).toBe("memory");
    target.close();

    const tempFile = join(tmpdir(), `corbi-pragma-${Date.now()}.sqlite`);
    const fileDatabase = new Database(tempFile);
    configureDatabase(fileDatabase);
    const fileJournalMode = fileDatabase.query("PRAGMA journal_mode").get() as { journal_mode: string };
    expect(fileJournalMode.journal_mode).toBe("wal");
    fileDatabase.close();
    rmSync(tempFile, { force: true });
    rmSync(`${tempFile}-wal`, { force: true });
    rmSync(`${tempFile}-shm`, { force: true });

    const tables = database
      .query("select name from sqlite_master where type = 'table' and name in ('user','session','account','verification') order by name")
      .all() as { name: string }[];
    expect(tables.map((table) => table.name)).toEqual(["account", "session", "user", "verification"]);

    const indexes = database
      .query("select name from sqlite_master where type = 'index' and name in ('account_userId_idx','session_userId_idx','verification_identifier_idx') order by name")
      .all() as { name: string }[];
    expect(indexes.map((index) => index.name)).toEqual([
      "account_userId_idx",
      "session_userId_idx",
      "verification_identifier_idx",
    ]);
  });

  test("env admin seed is idempotent", async () => {
    await ensureAdminUser();
    await ensureAdminUser();
    const users = database
      .query("select email, role from user where email = ?")
      .all("admin@test.local") as { email: string; role: string }[];
    expect(users).toEqual([{ email: "admin@test.local", role: "admin" }]);
    const credentials = database
      .query("select count(*) as count from account a join user u on u.id = a.userId where u.email = ? and a.providerId = 'credential'")
      .get("admin@test.local") as { count: number };
    expect(credentials.count).toBe(1);
  });

  test("dev auto-login returns a session cookie and the admin session when enabled", async () => {
    const response = await app.request("/api/dev/auto-login", {
      method: "POST",
      headers: { origin: "http://localhost:5173", "x-forwarded-for": "10.0.2.1" },
    });
    expect(response.status).toBe(200);
    const cookie = cookiePair(response.headers.get("set-cookie"));
    const meResponse = await app.request("/api/me", { headers: { cookie } });
    expect(meResponse.status).toBe(200);
    const me = (await meResponse.json()) as MeResponse;
    expect(me.user.email).toBe("admin@test.local");
    expect(me.user.role).toBe("admin");
  });

  test("dev auto-login is forbidden when disabled", async () => {
    const response = await disabledApp.request("/api/dev/auto-login", { method: "POST" });
    expect(response.status).toBe(403);
    const body = (await response.json()) as ApiError;
    expect(body.error.code).toBe("FORBIDDEN");
  });
});
