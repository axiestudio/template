import {
  DEFAULT_SYMBOL,
  INSTRUMENTS,
  ROLE_NAMES,
  hasPermission,
  isRoleName,
  permissionsForRole,
  type ApiError,
  type ApiErrorCode,
  type InstrumentsResponse,
  type MeResponse,
  type PermissionRequest,
  type RoleName,
  type SessionUser,
  type UpdateUserRoleResponse,
  type UserSummary,
  type UsersResponse,
} from "@corbi/domain";
import { Hono, type Context, type Next } from "hono";
import { cors } from "hono/cors";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";
import { auth } from "./auth";
import { env } from "./env";

type AuthSessionInfo = {
  id: string;
  expiresAt: string;
};

type AppVariables = {
  authUser: SessionUser;
  authSession: AuthSessionInfo;
};

type AppContext = Context<{ Variables: AppVariables }>;

const updateRoleSchema = z.object({
  role: z.enum(ROLE_NAMES),
});

function errorResponse(context: Context, status: ContentfulStatusCode, code: ApiErrorCode, message: string) {
  const body: ApiError = { error: { code, message } };
  return context.json(body, status);
}

function resolveRole(value: string | undefined): RoleName {
  if (value === undefined || !isRoleName(value)) {
    throw new Error(`Unknown role: ${String(value)}`);
  }
  return value;
}

function toUserSummary(user: {
  id: string;
  name: string;
  email: string;
  role?: string | undefined;
  createdAt: Date | string;
}): UserSummary {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: resolveRole(user.role),
    createdAt: new Date(user.createdAt).toISOString(),
  };
}

async function requireSession(context: AppContext, next: Next) {
  const session = await auth.api.getSession({ headers: context.req.raw.headers });
  if (!session) {
    return errorResponse(context, 401, "UNAUTHENTICATED", "Sign in required.");
  }
  const rawRole = session.user.role;
  if (rawRole === null || rawRole === undefined || !isRoleName(rawRole)) {
    return errorResponse(context, 403, "FORBIDDEN", "Unknown role.");
  }
  context.set("authUser", {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: rawRole,
  });
  context.set("authSession", {
    id: session.session.id,
    expiresAt: new Date(session.session.expiresAt).toISOString(),
  });
  await next();
}

function requirePermission(request: PermissionRequest) {
  return async (context: AppContext, next: Next) => {
    const user = context.get("authUser");
    if (!hasPermission(user.role, request)) {
      return errorResponse(context, 403, "FORBIDDEN", "You do not have permission for this action.");
    }
    await next();
  };
}

export function createApp(options: { autoLoginEnabled: boolean }) {
  const app = new Hono<{ Variables: AppVariables }>();

  app.use(
    "/api/*",
    cors({
      origin: env.frontendOrigin,
      credentials: true,
      allowMethods: ["GET", "POST", "PATCH", "OPTIONS"],
      allowHeaders: ["Content-Type"],
    }),
  );

  app.on(["POST", "GET"], "/api/auth/*", (context) => auth.handler(context.req.raw));

  app.get("/api/health", (context) => context.json({ status: "ok" }));

  app.post("/api/dev/auto-login", async (context) => {
    if (!options.autoLoginEnabled) {
      return errorResponse(context, 403, "FORBIDDEN", "Dev auto-login is disabled.");
    }
    const request = new Request(`${env.betterAuthUrl}/api/auth/sign-in/email`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: env.frontendOrigin,
      },
      body: JSON.stringify({ email: env.adminEmail, password: env.adminPassword }),
    });
    const response = await auth.handler(request);
    if (!response.ok) {
      return errorResponse(context, 500, "INTERNAL_ERROR", "Auto-login failed. Check env admin credentials.");
    }
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) {
      context.header("Set-Cookie", setCookie);
    }
    return context.json((await response.json()) as unknown);
  });

  app.get("/api/me", requireSession, (context) => {
    const user = context.get("authUser");
    const session = context.get("authSession");
    const body: MeResponse = {
      user,
      session,
      permissions: permissionsForRole(user.role),
    };
    return context.json(body);
  });

  app.get(
    "/api/market/instruments",
    requireSession,
    requirePermission({ dashboard: ["view"] }),
    (context) => {
      const body: InstrumentsResponse = {
        instruments: INSTRUMENTS,
        defaultSymbol: DEFAULT_SYMBOL,
      };
      return context.json(body);
    },
  );

  app.get("/api/admin/users", requireSession, requirePermission({ user: ["list"] }), async (context) => {
    const result = await auth.api.listUsers({
      headers: context.req.raw.headers,
      query: { limit: 100 },
    });
    const body: UsersResponse = {
      users: result.users.map((user) => toUserSummary(user)),
    };
    return context.json(body);
  });

  app.patch("/api/admin/users/:id/role", requireSession, requirePermission({ user: ["update"] }), async (context) => {
    const userId = context.req.param("id");
    if (!userId) {
      return errorResponse(context, 400, "VALIDATION_ERROR", "User id is required.");
    }
    let payload: unknown;
    try {
      payload = await context.req.json();
    } catch {
      return errorResponse(context, 400, "VALIDATION_ERROR", "Request body must be valid JSON.");
    }
    const parsed = updateRoleSchema.safeParse(payload);
    if (!parsed.success) {
      return errorResponse(context, 400, "VALIDATION_ERROR", "Role must be one of admin, analyst, viewer.");
    }
    const contextData = await auth.$context;
    const target = await contextData.internalAdapter.findUserById(userId);
    if (!target) {
      return errorResponse(context, 404, "NOT_FOUND", "User not found.");
    }
    const updated = await auth.api.setRole({
      headers: context.req.raw.headers,
      body: { userId, role: parsed.data.role },
    });
    const body: UpdateUserRoleResponse = {
      user: toUserSummary(updated.user),
    };
    return context.json(body);
  });

  app.notFound((context) => errorResponse(context, 404, "NOT_FOUND", "Route not found."));

  app.onError((error, context) => {
    console.error(error);
    return errorResponse(context, 500, "INTERNAL_ERROR", "Unexpected server error.");
  });

  return app;
}

export const app = createApp({ autoLoginEnabled: env.autoLoginEnabled });
