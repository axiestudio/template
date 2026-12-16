import type { AppAction, AppResource, PermissionMap } from "@corbi/domain";

export function hasUiPermission<TResource extends AppResource>(
  permissions: PermissionMap,
  resource: TResource,
  action: AppAction<TResource>,
): boolean {
  return permissions[resource].includes(action);
}
