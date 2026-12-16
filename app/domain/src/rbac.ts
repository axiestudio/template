export const APP_STATEMENTS = {
  dashboard: ["view"],
  chart: ["view", "configure"],
  settings: ["view", "manage"],
  user: ["list", "update"],
} as const;

export type AppStatements = typeof APP_STATEMENTS;
export type AppResource = keyof AppStatements;
export type AppAction<TResource extends AppResource> = AppStatements[TResource][number];

export const ROLE_NAMES = ["admin", "analyst", "viewer"] as const;
export type RoleName = (typeof ROLE_NAMES)[number];

export type PermissionMap = {
  [TResource in AppResource]: AppAction<TResource>[];
};

export type PermissionRequest = {
  [TResource in AppResource]?: readonly AppAction<TResource>[];
};

export const ROLE_STATEMENTS: Record<RoleName, PermissionMap> = {
  admin: {
    dashboard: ["view"],
    chart: ["view", "configure"],
    settings: ["view", "manage"],
    user: ["list", "update"],
  },
  analyst: {
    dashboard: ["view"],
    chart: ["view", "configure"],
    settings: ["view"],
    user: [],
  },
  viewer: {
    dashboard: ["view"],
    chart: ["view"],
    settings: ["view"],
    user: [],
  },
};

const ROLE_SET: ReadonlySet<string> = new Set(ROLE_NAMES);

export function isRoleName(value: string): value is RoleName {
  return ROLE_SET.has(value);
}

export function parseRole(value: string): RoleName {
  if (!isRoleName(value)) {
    throw new Error(`Unknown role: ${value}`);
  }
  return value;
}

export function permissionsForRole(role: RoleName): PermissionMap {
  if (!isRoleName(role)) {
    throw new Error(`Unknown role: ${String(role)}`);
  }
  const statements = ROLE_STATEMENTS[role];
  return {
    dashboard: [...statements.dashboard],
    chart: [...statements.chart],
    settings: [...statements.settings],
    user: [...statements.user],
  };
}

export function hasPermission(role: RoleName, request: PermissionRequest): boolean {
  if (!isRoleName(role)) {
    throw new Error(`Unknown role: ${String(role)}`);
  }
  const statements = ROLE_STATEMENTS[role];
  const resources = Object.keys(request) as AppResource[];
  for (const resource of resources) {
    const requestedActions = request[resource];
    if (requestedActions === undefined) continue;
    const allowedActions: readonly string[] = statements[resource];
    for (const action of requestedActions) {
      if (!allowedActions.includes(action)) {
        return false;
      }
    }
  }
  return true;
}
