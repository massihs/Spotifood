"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { users } from "@/server/db/schema";
import { hashPassword } from "@/server/auth/password";
import { normalizeIranMobile } from "@/lib/phone";
import { sms } from "@/server/infra/sms";
import { enforceRateLimit } from "@/server/infra/rate-limit";
import { revokeAllUserSessions } from "@/server/auth/sessions";
import { emailSchema, passwordSchema } from "@/server/modules/auth/schemas";
import { isUniqueViolation } from "@/server/db/errors";
import { ADMIN_SECTIONS, cleanAdminGrants } from "@/lib/admin-sections";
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
  const admin = await requireAdmin("restaurants", "manage");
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
  await requireAdmin("errors", "manage");
  const id = z.uuid().parse(formData.get("id"));
  await resolveError(db, id);
  refresh();
}

const limitField = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : Number(s);
};

export async function updatePlanAction(formData: FormData) {
  const admin = await requireAdmin("plans", "manage");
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
  const admin = await requireAdmin("plans", "manage");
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
  const admin = await requireAdmin("plans", "manage");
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
  const admin = await requireAdmin("plans", "manage");
  await adminEndOffer(db, admin.id, z.uuid().parse(formData.get("restaurantId")));
  refresh();
}

/** The access editor sends one field per section: grant_<section> = "" | view | manage | edit | full. */
function grantsFromForm(formData: FormData): string[] {
  return cleanAdminGrants(
    ADMIN_SECTIONS.map((s) => {
      const level = String(formData.get(`grant_${s}`) ?? "");
      return level ? `${s}:${level}` : "";
    }),
  );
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
  const sections = input.mode === "limited" ? grantsFromForm(formData) : [];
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

const teamMemberSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: emailSchema,
  password: passwordSchema,
  mode: z.enum(["full", "limited"]),
});

/**
 * Team tab: a new Spotifood team account (sign-in email + password), with full or limited admin
 * access. Super admins only. The person can change the password afterwards from their menu.
 */
export async function createTeamMemberAction(formData: FormData) {
  const admin = await requireSuperAdmin();
  const parsed = teamMemberSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    mode: formData.get("mode"),
  });
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "form");
    return { ok: false as const, error: field === "password" ? "password_too_short" : "validation", field };
  }
  const grants = parsed.data.mode === "limited" ? grantsFromForm(formData) : [];
  if (parsed.data.mode === "limited" && grants.length === 0)
    return { ok: false as const, error: "no_section" };
  const { ip } = await requestMeta();
  try {
    await db.transaction(async (tx) => {
      const [u] = await tx
        .insert(users)
        .values({
          email: parsed.data.email,
          fullName: parsed.data.fullName,
          passwordHash: await hashPassword(parsed.data.password),
          isSuperAdmin: parsed.data.mode === "full",
          adminSections: grants,
        })
        .returning({ id: users.id });
      await recordAudit(tx, {
        action: "admin.team_member_created",
        actorUserId: admin.id,
        entityType: "user",
        entityId: u!.id,
        metadata: { isSuperAdmin: parsed.data.mode === "full", adminSections: grants },
        ip,
      });
    });
  } catch (e) {
    if (isUniqueViolation(e, "users_email_lower_uq")) return { ok: false as const, error: "email_taken" };
    throw e;
  }
  refresh();
  return { ok: true as const };
}

/** Team tab: sets a new password for a team account (theirs is forgotten); it signs them out. */
export async function setTeamPasswordAction(userId: string, password: string) {
  const admin = await requireSuperAdmin();
  const id = z.uuid().parse(userId);
  if (id === admin.id) return { ok: false as const, error: "self" };
  const pw = passwordSchema.safeParse(password);
  if (!pw.success) return { ok: false as const, error: "password_too_short" };
  const { ip } = await requestMeta();
  const [target] = await db.select().from(users).where(eq(users.id, id));
  if (!target) return { ok: false as const, error: "not_found" };
  if (target.email.toLowerCase() === primaryAdminEmail()) return { ok: false as const, error: "primary" };
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(pw.data) })
    .where(eq(users.id, id));
  await revokeAllUserSessions(db, id);
  await recordAudit(db, {
    action: "admin.team_password_set",
    actorUserId: admin.id,
    entityType: "user",
    entityId: id,
    ip,
  });
  return { ok: true as const };
}

/** Team tab: disables (signs out at once) or re-enables a team account. */
export async function setTeamStatusAction(userId: string, status: "active" | "disabled") {
  const admin = await requireSuperAdmin();
  const id = z.uuid().parse(userId);
  const next = z.enum(["active", "disabled"]).parse(status);
  if (id === admin.id) return { ok: false as const, error: "self" };
  const { ip } = await requestMeta();
  const [target] = await db.select().from(users).where(eq(users.id, id));
  if (!target) return { ok: false as const, error: "not_found" };
  if (target.email.toLowerCase() === primaryAdminEmail()) return { ok: false as const, error: "primary" };
  await db.update(users).set({ status: next }).where(eq(users.id, id));
  if (next === "disabled") await revokeAllUserSessions(db, id);
  await recordAudit(db, {
    action: next === "disabled" ? "admin.team_member_disabled" : "admin.team_member_enabled",
    actorUserId: admin.id,
    entityType: "user",
    entityId: id,
    ip,
  });
  refresh();
  return { ok: true as const };
}

/** Team tab: is SMS really sent (Kavenegar configured), and a test message to a number. */
export async function testSmsAction(rawPhone: string) {
  const admin = await requireSuperAdmin();
  const phone = normalizeIranMobile(String(rawPhone ?? ""));
  if (!phone) return { ok: false as const, error: "invalid_phone" };
  try {
    await enforceRateLimit("proCode", `test:${admin.id}`);
    const res = await sms().send(phone, "اسپاتیفود: پیامک آزمایشی — ارسال پیامک کار می‌کند.");
    return { ok: true as const, provider: sms().name, ref: res.ref };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message.slice(0, 200) : "unknown" };
  }
}
