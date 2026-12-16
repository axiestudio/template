import { betterAuth, type BetterAuthOptions } from "better-auth";
import { admin } from "better-auth/plugins";
import { ac, roles } from "./access-control";
import { database } from "./db";
import { env } from "./env";

export const authConfig = {
  secret: env.betterAuthSecret,
  baseURL: env.betterAuthUrl,
  basePath: "/api/auth",
  database,
  trustedOrigins: [env.frontendOrigin],
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
  plugins: [
    admin({
      ac,
      roles,
      defaultRole: "viewer",
    }),
  ],
} satisfies BetterAuthOptions;

export const auth = betterAuth(authConfig);
