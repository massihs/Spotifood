/** Sections of the platform administration (/admin). A super admin sees them all; a limited
 * admin only the ones a super admin opened to them. Managing admins stays with super admins. */
export const ADMIN_SECTIONS = [
  "overview",
  "support",
  "restaurants",
  "users",
  "music",
  "plans",
  "payouts",
  "audience",
  "errors",
  "help",
] as const;
export type AdminSection = (typeof ADMIN_SECTIONS)[number];

export const ADMIN_SECTION_PATHS: Record<AdminSection, string> = {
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

/** Known sections only, in menu order, without duplicates. */
export const cleanAdminSections = (xs: readonly unknown[]): AdminSection[] =>
  ADMIN_SECTIONS.filter((s) => xs.includes(s));

export const canAdmin = <U extends AdminLike>(user: U | null | undefined, section: AdminSection): user is U =>
  !!user && (user.isSuperAdmin || !!user.adminSections?.includes(section));

export const isAnyAdmin = (user: AdminLike | null | undefined): boolean =>
  !!user && (user.isSuperAdmin || cleanAdminSections(user.adminSections ?? []).length > 0);

/** Where an admin lands: the overview, else their first section. */
export const adminHome = (user: AdminLike): string =>
  user.isSuperAdmin
    ? "/admin"
    : ADMIN_SECTION_PATHS[cleanAdminSections(user.adminSections ?? [])[0] ?? "overview"];
