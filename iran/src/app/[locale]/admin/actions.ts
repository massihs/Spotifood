"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { users } from "@/server/db/schema";
import { cleanAdminSections } from "@/lib/admin-sections";
import { db } from "@/server/db/client";
import { requestMeta, requireAdmin, requireSuperAdmin } from "@/server/auth/current";
import { recordAudit } from "@/server/audit";
import { setRestaurantStatus } from "@/server/modules/restaurants/service";
import { resolveError } from "@/server/modules/ops/errors";
import {
  adminEndOffer,
  adminGrantPlan,
  adminOfferPlan,
  adminUpdatePlan,
  billingCurrency,
} from "@/server/modules/billing/service";
import { parseMoneyInput } from "@/lib/money";

const statusSchema = z.object({
  restaurantId: z.uuid(),
  status: z.enum(["active", "suspended"]),
});

export async function setRestaurantStatusAction(formData: FormData) {
  const admin = await requireAdmin("restaurants");
  const input = statusSchema.parse({
    restaurantId: formData.get("restaurantId"),
    status: formData.get("status"),
  });
  const { ip } = await requestMeta();
  const updated = await db.transaction(async (tx) => {
    const row = await setRestaurantStatus(tx, input.restaurantId, input.status);
    if (row) {
      await recordAudit(tx, {
        action: input.status === "suspended" ? "admin.restaurant_suspended" : "admin.restaurant_reactivated",
        actorUserId: admin.id,
        restaurantId: row.id,
        entityType: "restaurant",
        entityId: row.id,
        ip,
      });
    }
    return row;
  });
  if (updated) refresh();
}

export async function resolveErrorAction(formData: FormData) {
  await requireAdmin("errors");
  const id = z.uuid().parse(formData.get("id"));
  await resolveError(db, id);
  refresh();
}

const limitField = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : Number(s);
};

export async function updatePlanAction(formData: FormData) {
  const admin = await requireAdmin("plans");
  const planId = z.uuid().parse(formData.get("planId"));
  const price = parseMoneyInput(String(formData.get("price") ?? "0"), billingCurrency());
  await adminUpdatePlan(db, admin.id, planId, {
    name: formData.get("name"),
    priceMonthlyCents: price ?? 0,
    isPublic: formData.get("isPublic") === "on",
    maxTables: limitField(formData.get("maxTables")),
    maxStaff: limitField(formData.get("maxStaff")),
    maxRestaurants: limitField(formData.get("maxRestaurants")),
    maxOrdersPerMonth: limitField(formData.get("maxOrdersPerMonth")),
  });
  refresh();
}

export async function grantPlanAction(formData: FormData) {
  const admin = await requireAdmin("plans");
  const input = z
    .object({
      restaurantId: z.uuid(),
      planCode: z.string().min(1).max(32),
      months: z.coerce.number().int().min(0).max(36),
    })
    .parse({
      restaurantId: formData.get("restaurantId"),
      planCode: formData.get("planCode"),
      months: formData.get("months"),
    });
  const amount = parseMoneyInput(String(formData.get("amount") ?? "") || "0", billingCurrency()) ?? 0;
  await adminGrantPlan(db, admin.id, { ...input, amountCents: amount });
  refresh();
}

export async function offerPlanAction(formData: FormData) {
  const admin = await requireAdmin("plans");
  const get = (k: string) => {
    const v = formData.get(k);
    return v === null || v === "" ? undefined : String(v);
  };
  await adminOfferPlan(db, admin.id, {
    restaurantId: String(formData.get("restaurantId") ?? ""),
    planCode: String(formData.get("planCode") ?? ""),
    unit: (get("unit") ?? "months") as "months",
    amount: get("amount") ? Number(get("amount")) : undefined,
    until: get("until"),
    note: get("note") ?? "",
  });
  refresh();
}

export async function endOfferAction(formData: FormData) {
  const admin = await requireAdmin("plans");
  await adminEndOffer(db, admin.id, z.uuid().parse(formData.get("restaurantId")));
  refresh();
}

/** The account named by SEED_SUPERADMIN_EMAIL is promoted again at every boot: it cannot be revoked here. */
const primaryAdminEmail = () => (process.env.SEED_SUPERADMIN_EMAIL ?? "admin@spotifood.local").toLowerCase();

/** Gives an account full admin (every section, admins included), limited admin (the chosen
 * sections, never admin management) or no access. Super admins only. */
export async function setAdminAccessAction(formData: FormData) {
  const admin = await requireSuperAdmin();
  const input = z
    .object({ userId: z.uuid(), mode: z.enum(["none", "full", "limited"]) })
    .parse({ userId: formData.get("userId"), mode: formData.get("mode") });
  const sections = input.mode === "limited" ? cleanAdminSections(formData.getAll("sections")) : [];
  const mode = input.mode === "limited" && sections.length === 0 ? "none" : input.mode;
  // Nobody changes their own access (no locking oneself out).
  if (input.userId === admin.id) return { ok: false as const, error: "self" };
  const { ip } = await requestMeta();
  return db.transaction(async (tx) => {
    const [target] = await tx.select().from(users).where(eq(users.id, input.userId)).for("update");
    if (!target) return { ok: false as const, error: "not_found" };
    if (target.email.toLowerCase() === primaryAdminEmail() && mode !== "full")
      return { ok: false as const, error: "primary" };
    if (mode !== "none" && target.status !== "active") return { ok: false as const, error: "inactive" };
    const next = { isSuperAdmin: mode === "full", adminSections: sections };
    await tx.update(users).set(next).where(eq(users.id, target.id));
    await recordAudit(tx, {
      action: "admin.access_changed",
      actorUserId: admin.id,
      entityType: "user",
      entityId: target.id,
      metadata: {
        before: { isSuperAdmin: target.isSuperAdmin, adminSections: target.adminSections },
        after: next,
      },
      ip,
    });
    refresh();
    return { ok: true as const };
  });
}
