import type { PermissionMap, RoleName } from "./rbac";

export type ApiErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL_ERROR";

export type ApiError = {
  error: {
    code: ApiErrorCode;
    message: string;
  };
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: RoleName;
};

export type SessionInfo = {
  id: string;
  expiresAt: string;
};

export type MeResponse = {
  user: SessionUser;
  session: SessionInfo;
  permissions: PermissionMap;
};

export type UserSummary = {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  createdAt: string;
};

export type UsersResponse = {
  users: UserSummary[];
};

export type UpdateUserRoleRequest = {
  role: RoleName;
};

export type UpdateUserRoleResponse = {
  user: UserSummary;
};

export type InstrumentCategory = "Stocks" | "Crypto" | "Forex" | "Futures";

export type Instrument = {
  symbol: string;
  label: string;
  exchange: string;
  category: InstrumentCategory;
};

export type InstrumentsResponse = {
  instruments: Instrument[];
  defaultSymbol: string;
};

export type HealthResponse = {
  status: "ok";
};
