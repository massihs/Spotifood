import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { AppShell, ShellSkeleton } from "@/components/dashboard/app-shell";
import { IconChart, IconStore, IconUsers } from "@/components/ui/icons";
import { requireAnyAdmin } from "@/server/auth/current";
import { canAdmin, ADMIN_SECTION_PATHS, type AdminSection } from "@/lib/admin-sections";
import { BookOpen, Bug, CreditCard, Eye, Headset, Landmark, LayoutGrid, Music } from "@/components/icons";
import { Link } from "@/i18n/navigation";
import { AreaMessages } from "@/i18n/area-messages";

export default function AdminLayout({ children }: LayoutProps<"/[locale]/admin">) {
  return (
    <AreaMessages area="admin">
      <Suspense fallback={<ShellSkeleton />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </AreaMessages>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const user = await requireAnyAdmin();
  const t = await getTranslations("nav");
  return (
    <AppShell
      title={t("admin")}
      subtitle={user.isSuperAdmin ? "Super admin" : "Admin"}
      brand="indigo"
      user={user}
      nav={(
        [
          { href: "/admin", label: t("adminOverview"), icon: <IconChart />, exact: true, primary: true },
          { href: "/admin/support", label: t("adminSupport"), icon: <Headset />, primary: true },
          { href: "/admin/restaurants", label: t("adminRestaurants"), icon: <IconStore />, primary: true },
          { href: "/admin/users", label: t("adminUsers"), icon: <IconUsers />, primary: true },
          { href: "/admin/music", label: t("adminMusic"), icon: <Music />, primary: true },
          { href: "/admin/plans", label: t("adminPlans"), icon: <CreditCard />, primary: true },
          { href: "/admin/payouts", label: t("adminPayouts"), icon: <Landmark />, primary: true },
          { href: "/admin/audience", label: t("adminAudience"), icon: <Eye />, primary: true },
          { href: "/admin/errors", label: t("adminErrors"), icon: <Bug />, primary: true },
          { href: "/admin/help", label: t("adminHelp"), icon: <BookOpen /> },
        ] as const
      ).filter((item) =>
        canAdmin(
          user,
          (Object.keys(ADMIN_SECTION_PATHS) as AdminSection[]).find(
            (k) => ADMIN_SECTION_PATHS[k] === item.href,
          )!,
        ),
      )}
      footer={
        <Link
          href="/dashboard"
          className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-fg-muted hover:bg-surface-2 hover:text-fg"
        >
          <LayoutGrid className="size-4" aria-hidden="true" />
          {t("switchRestaurant")}
        </Link>
      }
    >
      {children}
    </AppShell>
  );
}
