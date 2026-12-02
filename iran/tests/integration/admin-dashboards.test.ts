import { describe, expect, it } from "vitest";
import { db } from "@/server/db/client";
import { loadRestaurantContext } from "@/server/tenancy";
import { createOwnerWithRestaurant } from "../helpers/factories";

describe("Spotifood admins in a restaurant's dashboard", () => {
  it("view: read only; edit: no team, settings, refunds or cancellations; none: not found", async () => {
    const { restaurant } = await createOwnerWithRestaurant("Tableau Admin");
    const { sessionUser } = await createOwnerWithRestaurant("Autre");
    const as = (adminSections: string[]) => ({ ...sessionUser, isSuperAdmin: false, adminSections });

    const view = await loadRestaurantContext(db, as(["dashboards:view"]), restaurant.id);
    expect(view.permissions.has("menu.view")).toBe(true);
    expect(view.permissions.has("menu.manage")).toBe(false);
    expect(view.permissions.has("orders.update_status")).toBe(false);

    const edit = await loadRestaurantContext(db, as(["dashboards:edit"]), restaurant.id);
    expect(edit.permissions.has("menu.manage")).toBe(true);
    expect(edit.permissions.has("members.manage")).toBe(false);
    expect(edit.permissions.has("restaurant.manage")).toBe(false);
    expect(edit.permissions.has("payments.refund")).toBe(false);
    expect(edit.permissions.has("orders.cancel")).toBe(false);

    const full = await loadRestaurantContext(db, as(["dashboards:full"]), restaurant.id);
    expect(full.permissions.has("members.manage")).toBe(true);

    await expect(loadRestaurantContext(db, as(["support:manage"]), restaurant.id)).rejects.toThrow();
  });
});
