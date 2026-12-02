import { describe, expect, it } from "vitest";
import { adminHome, canAdmin, cleanAdminGrants, dashboardLevel, isAnyAdmin } from "@/lib/admin-sections";

const u = (adminSections: string[], isSuperAdmin = false) => ({ isSuperAdmin, adminSections });

describe("admin access levels", () => {
  it("reads view / manage, and a bare section name as manage", () => {
    const a = u(["support:view", "music", "plans:manage"]);
    expect(canAdmin(a, "support")).toBe(true);
    expect(canAdmin(a, "support", "manage")).toBe(false);
    expect(canAdmin(a, "music", "manage")).toBe(true);
    expect(canAdmin(a, "plans", "manage")).toBe(true);
    expect(canAdmin(a, "payouts")).toBe(false);
  });

  it("dashboards: level, and it implies seeing the restaurants list", () => {
    expect(dashboardLevel(u(["dashboards:view"]))).toBe("view");
    expect(dashboardLevel(u(["dashboards:edit"]))).toBe("edit");
    expect(dashboardLevel(u(["support"]))).toBeNull();
    expect(dashboardLevel(u([], true))).toBe("full");
    expect(canAdmin(u(["dashboards:view"]), "restaurants")).toBe(true);
    expect(canAdmin(u(["dashboards:view"]), "restaurants", "manage")).toBe(false);
    expect(adminHome(u(["dashboards:edit"]))).toBe("/admin/restaurants");
  });

  it("cleans grants: known sections, one level each, view-only sections capped", () => {
    expect(
      cleanAdminGrants(["users:manage", "support:view", "support:manage", "nope:view", "dashboards:edit"]),
    ).toEqual(["support:manage", "dashboards:edit", "users:view"]);
    expect(isAnyAdmin(u([]))).toBe(false);
    expect(isAnyAdmin(u(["help:view"]))).toBe(true);
  });
});
