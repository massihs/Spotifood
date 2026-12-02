/**
 * Platform administration (/admin) access. A super admin has everything, admins included. A
 * limited admin has a list of grants, each a section and a level:
 *   "support" or "support:manage" → see and act; "support:view" → see only.
 * "dashboards" opens the restaurants' own dashboards: view (read only), edit (day-to-day work,
 * no team, settings, refunds or cancellations) or full (like the owner).
 * Managing admins (who has access, the Spotifood team) is never grantable: super admins only.
 */
export const ADMIN_SECTIONS = [
  "overview",
  "support",
  "restaurants",
  "dashboards",
  "users",
  "music",
  "plans",
  "payouts",
  "audience",
  "errors",
  "help",
] as const;
export type AdminSection = (typeof ADMIN_SECTIONS)[number];
export type AdminLevel = "view" | "manage";
export type DashboardLevel = "view" | "edit" | "full";

/** Sections that only show information: one level. */
export const VIEW_ONLY_SECTIONS: readonly AdminSection[] = ["overview", "users", "audience"];

export const ADMIN_SECTION_PATHS: Record<Exclude<AdminSection, "dashboards">, string> = {
  overview: "/admin",
  support: "/admin/support",
  restaurants: "/admin/restaurants",
  users: "/admin/users",
  music: "/admin/music",
  plans: "/admin/plans",
  payouts: "/admin/payouts",
  audience: "/admin/audience",
  errors: "/admin/errors",
  help: "/admin/help",
};

type AdminLike = { isSuperAdmin: boolean; adminSections?: readonly string[] | null };

const LEVELS: Record<string, number> = { view: 1, edit: 2, manage: 3, full: 3 };

/** The level a grant list gives in a section (0: none). A bare section name is the top level. */
function rawLevel(grants: readonly string[] | null | undefined, section: AdminSection): number {
  let best = 0;
  for (const g of grants ?? []) {
    const [s, l] = g.split(":");
    if (s === section) best = Math.max(best, l ? (LEVELS[l] ?? 0) : 3);
  }
  return best;
}

/** Same, plus: opening the restaurants' dashboards implies seeing their list. */
function levelOf(grants: readonly string[] | null | undefined, section: AdminSection): number {
  const lv = rawLevel(grants, section);
  return section === "restaurants" && lv === 0 && rawLevel(grants, "dashboards") > 0 ? 1 : lv;
}

/** Known grants only ("section:level"), in menu order, one per section. */
export function cleanAdminGrants(xs: readonly unknown[]): string[] {
  const grants = xs.filter((x): x is string => typeof x === "string");
  const out: string[] = [];
  for (const s of ADMIN_SECTIONS) {
    const lv = rawLevel(grants, s);
    if (!lv) continue;
    if (s === "dashboards") out.push(`dashboards:${lv === 1 ? "view" : lv === 2 ? "edit" : "full"}`);
    else out.push(`${s}:${VIEW_ONLY_SECTIONS.includes(s) || lv === 1 ? "view" : "manage"}`);
  }
  return out;
}

/** Sections a grant list touches (any level), in menu order. */
export const grantedSections = (grants: readonly string[] | null | undefined): AdminSection[] =>
  ADMIN_SECTIONS.filter((s) => levelOf(grants, s) > 0);

/** Kept for older callers: the sections of a grant list. */
export const cleanAdminSections = (xs: readonly unknown[]): AdminSection[] =>
  grantedSections(cleanAdminGrants(xs));

export const canAdmin = <U extends AdminLike>(
  user: U | null | undefined,
  section: AdminSection,
  level: AdminLevel = "view",
): user is U => !!user && (user.isSuperAdmin || levelOf(user.adminSections, section) >= LEVELS[level]!);

/** Level in the restaurants' dashboards for an admin who is not a member there (null: none). */
export function dashboardLevel(user: AdminLike): DashboardLevel | null {
  if (user.isSuperAdmin) return "full";
  const lv = rawLevel(user.adminSections, "dashboards");
  return lv === 0 ? null : lv === 1 ? "view" : lv === 2 ? "edit" : "full";
}

export const isAnyAdmin = (user: AdminLike | null | undefined): boolean =>
  !!user && (user.isSuperAdmin || grantedSections(user.adminSections).length > 0);

/** Where an admin lands: the overview, else their first page. */
export function adminHome(user: AdminLike): string {
  if (user.isSuperAdmin) return "/admin";
  const first = grantedSections(user.adminSections).find((s) => s !== "dashboards");
  return first ? ADMIN_SECTION_PATHS[first as Exclude<AdminSection, "dashboards">] : "/admin/restaurants";
}
