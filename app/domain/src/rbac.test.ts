import { describe, expect, test } from "bun:test";
import { DEFAULT_SYMBOL, INSTRUMENTS } from "./instruments";
import {
  APP_STATEMENTS,
  ROLE_NAMES,
  hasPermission,
  isRoleName,
  parseRole,
  permissionsForRole,
} from "./rbac";

describe("rbac", () => {
  test("admin has every app permission", () => {
    expect(hasPermission("admin", { dashboard: ["view"] })).toBe(true);
    expect(hasPermission("admin", { chart: ["view", "configure"] })).toBe(true);
    expect(hasPermission("admin", { settings: ["view", "manage"] })).toBe(true);
    expect(hasPermission("admin", { user: ["list", "update"] })).toBe(true);
  });

  test("analyst can configure charts but cannot manage settings or users", () => {
    expect(hasPermission("analyst", { chart: ["configure"] })).toBe(true);
    expect(hasPermission("analyst", { settings: ["view"] })).toBe(true);
    expect(hasPermission("analyst", { settings: ["manage"] })).toBe(false);
    expect(hasPermission("analyst", { user: ["list"] })).toBe(false);
  });

  test("viewer can view dashboard and charts but cannot configure", () => {
    expect(hasPermission("viewer", { dashboard: ["view"] })).toBe(true);
    expect(hasPermission("viewer", { chart: ["view"] })).toBe(true);
    expect(hasPermission("viewer", { chart: ["configure"] })).toBe(false);
    expect(hasPermission("viewer", { user: ["list"] })).toBe(false);
  });

  test("empty permission request is allowed", () => {
    expect(hasPermission("viewer", {})).toBe(true);
  });

  test("permissionsForRole returns a defensive copy", () => {
    const permissions = permissionsForRole("admin");
    permissions.user.push("update");
    permissions.chart.length = 0;
    expect(permissionsForRole("admin").user).toEqual(["list", "update"]);
    expect(permissionsForRole("admin").chart).toEqual(["view", "configure"]);
  });

  test("unknown roles fail loudly", () => {
    expect(isRoleName("guest")).toBe(false);
    expect(() => parseRole("guest")).toThrow("Unknown role: guest");
    expect(() => hasPermission("guest" as "viewer", { dashboard: ["view"] })).toThrow("Unknown role: guest");
    expect(() => permissionsForRole("owner" as "admin")).toThrow("Unknown role: owner");
  });

  test("role statements cover every declared app resource", () => {
    const resources = Object.keys(APP_STATEMENTS).sort();
    for (const role of ROLE_NAMES) {
      expect(Object.keys(permissionsForRole(role)).sort()).toEqual(resources);
    }
  });
});

describe("instruments", () => {
  test("catalog has unique symbols across every category", () => {
    const symbols = INSTRUMENTS.map((instrument) => instrument.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
    const categories = new Set(INSTRUMENTS.map((instrument) => instrument.category));
    expect([...categories].sort()).toEqual(["Crypto", "Forex", "Futures", "Stocks"]);
  });

  test("default symbol exists in the catalog", () => {
    expect(INSTRUMENTS.some((instrument) => instrument.symbol === DEFAULT_SYMBOL)).toBe(true);
  });
});
