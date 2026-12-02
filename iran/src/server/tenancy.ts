import { canAdmin, dashboardLevel, type AdminLevel, type AdminSection } from "@/lib/admin-sections";
import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import type { DbOrTx } from "@/server/db/client";
import { restaurantMembers, restaurants, teamJobs, teamSections } from "@/server/db/schema";
import { resolvePermissions, type MemberRole, type Permission } from "@/server/auth/permissions";
import type { SessionUser } from "@/server/auth/sessions";
import { AppError, forbidden, notFound } from "@/server/errors";
import { isUuid } from "@/lib/ids";
import { resolveScreens, type Screen } from "@/lib/screens";

export type RestaurantSummary = {
  id: string;
  organizationId: string;
  slug: string;
  name: string;
  status: "active" | "suspended";
  currency: string;
  timezone: string;
  defaultLocale: string;
  logoKey: string | null;
  kind: "restaurant" | "cafe" | "food_court" | "hotel";
  brandColor: string;
};

/**
 * Authenticated context for every tenant-scoped operation.
 * Services must take `restaurantId` from here — never from request input.
 */
export type RestaurantContext = {
  user: SessionUser;
  restaurant: RestaurantSummary;
  role: MemberRole;
  permissions: ReadonlySet<Permission>;
  /** True when a super admin accesses a restaurant they are not a member of. */
  viaSuperAdmin: boolean;
  /** The member's job (manager, cashier, waiter, bar, kitchen) and station, when set. */
  job?: string | null;
  stationId?: string | null;
  /** Team sections the member belongs to (their access and which notifications they get). */
  sectionIds?: string[];
  /** Dashboard screens the owner opened to this member (null or absent: every screen). */
  screens?: Screen[] | null;
};

const restaurantColumns = {
  id: restaurants.id,
  organizationId: restaurants.organizationId,
  slug: restaurants.slug,
  name: restaurants.name,
  status: restaurants.status,
  currency: restaurants.currency,
  timezone: restaurants.timezone,
  defaultLocale: restaurants.defaultLocale,
  logoKey: restaurants.logoKey,
  kind: restaurants.kind,
  brandColor: restaurants.brandColor,
};

export async function loadRestaurantContext(
  db: DbOrTx,
  user: SessionUser,
  restaurantId: string,
): Promise<RestaurantContext> {
  // Same error for "does not exist" and "not yours": never leak other tenants' ids.
  if (!isUuid(restaurantId)) throw notFound("Restaurant not found");

  const [row] = await db
    .select({
      restaurant: restaurantColumns,
      member: {
        role: restaurantMembers.role,
        status: restaurantMembers.status,
        granted: restaurantMembers.grantedPermissions,
        revoked: restaurantMembers.revokedPermissions,
        job: restaurantMembers.job,
        stationId: restaurantMembers.stationId,
        sectionIds: restaurantMembers.sectionIds,
        screens: restaurantMembers.screens,
      },
      jobScreens: teamJobs.screens,
    })
    .from(restaurants)
    .leftJoin(
      restaurantMembers,
      and(eq(restaurantMembers.restaurantId, restaurants.id), eq(restaurantMembers.userId, user.id)),
    )
    .leftJoin(teamJobs, eq(teamJobs.id, restaurantMembers.teamJobId))
    .where(and(eq(restaurants.id, restaurantId), isNull(restaurants.deletedAt)))
    .limit(1);

  if (!row) throw notFound("Restaurant not found");

  const activeMember = row.member && row.member.status === "active" ? row.member : null;

  if (!activeMember) {
    // Spotifood team: super admins, and admins allowed into the restaurants' dashboards.
    const level = dashboardLevel(user);
    if (!level) throw notFound("Restaurant not found");
    return {
      user,
      restaurant: row.restaurant,
      role: level === "full" ? "owner" : "admin",
      permissions: adminDashboardPermissions(level),
      viaSuperAdmin: true,
    };
  }

  if (row.restaurant.status === "suspended" && !user.isSuperAdmin) {
    throw new AppError("TENANT_SUSPENDED", "This restaurant is suspended");
  }

  const access =
    activeMember.role === "staff" ? await sectionAccess(db, row.restaurant.id, activeMember.sectionIds) : [];
  return {
    user,
    restaurant: row.restaurant,
    role: activeMember.role,
    permissions: resolvePermissions(activeMember.role, activeMember.granted, activeMember.revoked, access),
    viaSuperAdmin: false,
    job: activeMember.job,
    stationId: activeMember.stationId,
    sectionIds: activeMember.sectionIds,
    screens: resolveScreens({
      role: activeMember.role,
      job: activeMember.job,
      memberScreens: activeMember.screens,
      jobScreens: row.jobScreens,
    }),
  };
}

/**
 * What a Spotifood admin may do in a restaurant's dashboard: view → every ".view" permission;
 * edit → day-to-day work, without the team, the settings and payment setup, refunds,
 * cancellations or the audit log; full → like the owner.
 */
export function adminDashboardPermissions(level: "view" | "edit" | "full"): Set<Permission> {
  const all = resolvePermissions("owner");
  if (level === "full") return all;
  if (level === "view") return new Set([...all].filter((p) => p.endsWith(".view")));
  const blocked = new Set<Permission>([
    "members.manage",
    "restaurant.manage",
    "payments.refund",
    "orders.cancel",
    "audit.view",
  ]);
  return new Set([...all].filter((p) => !blocked.has(p)));
}

/** Access lists of a member's sections (only the sections that set one). */
export async function sectionAccess(db: DbOrTx, restaurantId: string, ids: readonly string[]) {
  if (!ids.length) return [];
  const rows = await db
    .select({ permissions: teamSections.permissions })
    .from(teamSections)
    .where(
      and(
        eq(teamSections.restaurantId, restaurantId),
        inArray(teamSections.id, [...ids]),
        isNotNull(teamSections.permissions),
      ),
    );
  return rows.map((r) => r.permissions ?? []);
}

export function can(ctx: RestaurantContext, permission: Permission): boolean {
  return ctx.permissions.has(permission);
}

export function assertCan(ctx: RestaurantContext, permission: Permission): void {
  if (!ctx.permissions.has(permission)) throw forbidden(`Missing permission: ${permission}`);
}

export function assertSuperAdmin(user: SessionUser): void {
  if (!user.isSuperAdmin) throw forbidden("Super admin only");
}

/** A platform admin allowed in this section of /admin (super admins: everywhere). */
export function assertAdmin(user: SessionUser, section: AdminSection, level: AdminLevel = "view"): void {
  if (!canAdmin(user, section, level)) throw forbidden("Admin section not allowed");
}

export async function listUserRestaurants(db: DbOrTx, userId: string) {
  return db
    .select({ ...restaurantColumns, role: restaurantMembers.role })
    .from(restaurantMembers)
    .innerJoin(restaurants, eq(restaurants.id, restaurantMembers.restaurantId))
    .where(
      and(
        eq(restaurantMembers.userId, userId),
        eq(restaurantMembers.status, "active"),
        isNull(restaurants.deletedAt),
      ),
    )
    .orderBy(restaurants.name);
}
