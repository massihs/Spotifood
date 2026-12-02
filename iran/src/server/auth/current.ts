import "server-only";
import { getLocale } from "next-intl/server";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { notFound, redirect as nextRedirect } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { db } from "@/server/db/client";
import { isAppError } from "@/server/errors";
import { loadRestaurantContext, type RestaurantContext } from "@/server/tenancy";
import type { Permission } from "./permissions";
import { canAdmin, isAnyAdmin, type AdminLevel, type AdminSection } from "@/lib/admin-sections";
import { homeScreen, screenAllowed, screenPath, type Screen } from "@/lib/screens";
import { SESSION_COOKIE, sessionCookieOptions } from "./cookies";
import { createAuthSession, revokeAuthSession, validateAuthSession } from "./sessions";

/** Current session, memoized for the duration of one request. */
export const getCurrentSession = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Session validation depends on the current time: it must never be part of a prerendered shell.
  await connection();
  return validateAuthSession(db, token);
});

export async function getCurrentUser() {
  return (await getCurrentSession())?.user ?? null;
}

export async function requireUser() {
  const session = await getCurrentSession();
  if (!session) {
    // Back to the requested page after signing in (only same-site paths, see safeNext).
    const path = (await headers()).get("x-sf-path");
    const locale = path?.match(/^\/(fr|en|ar|fa)(?=\/|$)/)?.[1];
    const login = locale ? `/${locale}/login` : "/login";
    nextRedirect(
      path && path.startsWith("/") && !/\/login(\?|$)/.test(path)
        ? `${login}?next=${encodeURIComponent(path)}`
        : login,
    );
  }
  return session.user;
}

/** A platform admin allowed in this section of /admin (super admins: everywhere). */
export async function requireAdmin(section: AdminSection, level: AdminLevel = "view") {
  const user = await requireUser();
  if (!canAdmin(user, section, level)) notFound();
  return user;
}

/** Any platform admin, full or limited. */
export async function requireAnyAdmin() {
  const user = await requireUser();
  if (!isAnyAdmin(user)) notFound();
  return user;
}

export async function requireSuperAdmin() {
  const user = await requireUser();
  if (!user.isSuperAdmin) notFound();
  return user;
}

/**
 * Loads the tenant context for a dashboard page. Unknown or foreign restaurants
 * render a 404 (never reveal that another tenant's id exists). A page of a screen the owner
 * did not open to this member sends them to their own screen.
 */
export const requireRestaurant = cache(
  async (restaurantId: string, permission?: Permission, screen?: Screen): Promise<RestaurantContext> => {
    const user = await requireUser();
    try {
      const ctx = await loadRestaurantContext(db, user, restaurantId);
      if (screen && !screenAllowed(ctx.screens, screen)) {
        const home = homeScreen(ctx.screens, ctx.restaurant.kind);
        redirect({
          href: `/dashboard/${restaurantId}${home && home !== screen ? screenPath(home) : ""}`,
          locale: await getLocale(),
        });
      }
      if (permission && !ctx.permissions.has(permission))
        redirect({ href: `/dashboard/${restaurantId}`, locale: await getLocale() });
      return ctx;
    } catch (e) {
      if (isAppError(e) && e.code === "TENANT_SUSPENDED")
        redirect({ href: "/dashboard/suspended", locale: await getLocale() });
      if (isAppError(e) && e.code === "NOT_FOUND") notFound();
      throw e;
    }
  },
);

export async function requestMeta() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  return { ip, userAgent: h.get("user-agent") };
}

/** For server actions / route handlers only (cookies are read-only during render). */
export async function startSession(userId: string) {
  const meta = await requestMeta();
  const { token } = await createAuthSession(db, userId, meta);
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
}

export async function endSession() {
  const session = await getCurrentSession();
  if (session) await revokeAuthSession(db, session.sessionId);
  (await cookies()).delete(SESSION_COOKIE);
}
