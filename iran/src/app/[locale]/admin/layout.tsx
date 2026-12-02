import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { AppShell, ShellSkeleton } from "@/components/dashboard/app-shell";
import { IconChart, IconStore, IconUsers } from "@/components/ui/icons";
import { requireAnyAdmin } from "@/server/auth/current";
import { canAdmin } from "@/lib/admin-sections";
import {
  BookOpen,
  Bug,
  CreditCard,
  Eye,
  Headset,
  Landmark,
  LayoutGrid,
  Music,
  ShieldCheck,
} from "@/components/icons";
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
          {
            s: "overview",
            href: "/admin",
            label: t("adminOverview"),
            icon: <IconChart />,
            exact: true,
            primary: true,
          },
          {
            s: "support",
            href: "/admin/support",
            label: t("adminSupport"),
            icon: <Headset />,
            primary: true,
          },
          {
            s: "restaurants",
            href: "/admin/restaurants",
            label: t("adminRestaurants"),
            icon: <IconStore />,
            primary: true,
          },
          { s: "users", href: "/admin/users", label: t("adminUsers"), icon: <IconUsers />, primary: true },
          { s: "music", href: "/admin/music", label: t("adminMusic"), icon: <Music />, primary: true },
          { s: "plans", href: "/admin/plans", label: t("adminPlans"), icon: <CreditCard />, primary: true },
          {
            s: "payouts",
            href: "/admin/payouts",
            label: t("adminPayouts"),
            icon: <Landmark />,
            primary: true,
          },
          { s: "audience", href: "/admin/audience", label: t("adminAudience"), icon: <Eye />, primary: true },
          { s: "errors", href: "/admin/errors", label: t("adminErrors"), icon: <Bug />, primary: true },
          { s: "help", href: "/admin/help", label: t("adminHelp"), icon: <BookOpen /> },
          // The Spotifood team (accounts and their access): super admins only.
          { s: "team", href: "/admin/team", label: t("adminTeam"), icon: <ShieldCheck /> },
        ] as const
      )
        .filter((item) => (item.s === "team" ? user.isSuperAdmin : canAdmin(user, item.s)))
        .map(({ s: _s, ...item }) => item)}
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
