import { APP_STATEMENTS, ROLE_STATEMENTS, type RoleName } from "@corbi/domain";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

const statements = {
  user: defaultStatements.user,
  session: defaultStatements.session,
  dashboard: APP_STATEMENTS.dashboard,
  chart: APP_STATEMENTS.chart,
  settings: APP_STATEMENTS.settings,
} as const;

export const ac = createAccessControl(statements);

export const roles = {
  admin: ac.newRole({
    user: [...adminAc.statements.user],
    session: [...adminAc.statements.session],
    dashboard: [...ROLE_STATEMENTS.admin.dashboard],
    chart: [...ROLE_STATEMENTS.admin.chart],
    settings: [...ROLE_STATEMENTS.admin.settings],
  }),
  analyst: ac.newRole({
    user: [],
    session: [],
    dashboard: [...ROLE_STATEMENTS.analyst.dashboard],
    chart: [...ROLE_STATEMENTS.analyst.chart],
    settings: [...ROLE_STATEMENTS.analyst.settings],
  }),
  viewer: ac.newRole({
    user: [],
    session: [],
    dashboard: [...ROLE_STATEMENTS.viewer.dashboard],
    chart: [...ROLE_STATEMENTS.viewer.chart],
    settings: [...ROLE_STATEMENTS.viewer.settings],
  }),
} satisfies Record<RoleName, ReturnType<typeof ac.newRole>>;
