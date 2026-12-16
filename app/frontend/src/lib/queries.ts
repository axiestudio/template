import { queryOptions } from "@tanstack/react-query";
import type {
  InstrumentsResponse,
  RoleName,
  UpdateUserRoleResponse,
  UsersResponse,
} from "@corbi/domain";
import { apiGet, apiPatch, fetchMe } from "./api";

export const meQueryOptions = queryOptions({
  queryKey: ["me"],
  queryFn: fetchMe,
  staleTime: 30_000,
});

export const instrumentsQueryOptions = queryOptions({
  queryKey: ["market", "instruments"],
  queryFn: () => apiGet<InstrumentsResponse>("/api/market/instruments"),
  staleTime: 5 * 60_000,
});

export const usersQueryOptions = queryOptions({
  queryKey: ["admin", "users"],
  queryFn: () => apiGet<UsersResponse>("/api/admin/users"),
});

export async function updateUserRole(userId: string, role: RoleName): Promise<UpdateUserRoleResponse> {
  return apiPatch<UpdateUserRoleResponse>(`/api/admin/users/${encodeURIComponent(userId)}/role`, { role });
}
