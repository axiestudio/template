import { auth } from "./auth";
import { env } from "./env";

export async function ensureAdminUser(): Promise<void> {
  const context = await auth.$context;
  const existing = await context.internalAdapter.findUserByEmail(env.adminEmail);
  if (existing) {
    await context.internalAdapter.updateUser(existing.user.id, {
      name: env.adminName,
      role: "admin",
    });
    const passwordHash = await context.password.hash(env.adminPassword);
    await context.internalAdapter.updatePassword(existing.user.id, passwordHash);
    return;
  }
  await auth.api.createUser({
    body: {
      email: env.adminEmail,
      password: env.adminPassword,
      name: env.adminName,
      role: "admin",
    },
  });
}
