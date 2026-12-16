export type AppEnv = {
  port: number;
  databasePath: string;
  betterAuthSecret: string;
  betterAuthUrl: string;
  frontendOrigin: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
  autoLoginEnabled: boolean;
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parsePort(value: string): number {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT: ${value}`);
  }
  return port;
}

function parseUrl(name: string, value: string): string {
  try {
    const parsed = new URL(value);
    return parsed.origin;
  } catch (error) {
    throw new Error(`Invalid ${name}: ${value}`, { cause: error });
  }
}

function parseBoolean(name: string, value: string): boolean {
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  throw new Error(`Invalid ${name}: ${value}. Expected "true" or "false".`);
}

export function loadEnv(): AppEnv {
  const betterAuthSecret = requireEnv("BETTER_AUTH_SECRET");
  if (betterAuthSecret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters.");
  }
  const adminEmail = requireEnv("ADMIN_EMAIL").trim().toLowerCase();
  if (!adminEmail.includes("@")) {
    throw new Error(`Invalid ADMIN_EMAIL: ${adminEmail}`);
  }
  const adminPassword = requireEnv("ADMIN_PASSWORD");
  if (adminPassword.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
  }
  return {
    port: parsePort(requireEnv("PORT")),
    databasePath: requireEnv("DATABASE_PATH"),
    betterAuthSecret,
    betterAuthUrl: parseUrl("BETTER_AUTH_URL", requireEnv("BETTER_AUTH_URL")),
    frontendOrigin: parseUrl("FRONTEND_ORIGIN", requireEnv("FRONTEND_ORIGIN")),
    adminName: requireEnv("ADMIN_NAME"),
    adminEmail,
    adminPassword,
    autoLoginEnabled: parseBoolean("AUTO_LOGIN_ENABLED", requireEnv("AUTO_LOGIN_ENABLED")),
  };
}

export const env = loadEnv();
