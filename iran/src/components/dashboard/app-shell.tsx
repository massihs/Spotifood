import { LogOut, MoreHorizontal } from "@/components/icons";
import { AccountMenu, NavRailToggle } from "./nav-rail";
import { ChangePassword } from "./change-password";
import { PhoneSettings } from "./phone-settings";
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { logoutAction } from "@/app/[locale]/(auth)/actions";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo, LogoMark } from "@/components/ui/logo";
import { Link } from "@/i18n/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { CommandPalette, type SearchEntry } from "./command-palette";
import { MobileTabBar, NavTrail, SidebarNav, type NavItem } from "./sidebar-nav";

/** The solid version of a menu icon (an icon component accepts `weight`), for the current page. */
function solid(icon: ReactNode): ReactNode {
  return isValidElement(icon) && typeof icon.type !== "string"
    ? cloneElement(icon as ReactElement<{ weight?: string }>, { weight: "fill" })
    : icon;
}

/** Shared chrome for the restaurant dashboard and the super-admin console. */
export async function AppShell({
  title,
  subtitle,
  avatar,
  nav,
  footer,
  user,
  headerExtra,
  brand,
  kind,
  search,
  children,
}: {
  /** Extra go-anywhere entries (tabs, settings sections) on top of the navigation. */
  search?: SearchEntry[];
  /** Restaurant brand color key: scopes the accent (data-brand). */
  brand?: string;
  /** Establishment kind: hotels get their own, quieter navy theme (data-kind). */
  kind?: string;
  title: string;
  subtitle?: string;
  /** Restaurant logo URL, shown in the sidebar identity card. */
  avatar?: string | null;
  nav: NavItem[];
  footer?: ReactNode;
  /** Shown in the top bar on every breakpoint (notifications, live status). */
  headerExtra?: ReactNode;
  user: { fullName: string; email: string; phone?: string | null; phoneVerifiedAt?: Date | null };
  children: ReactNode;
}) {
  const t = await getTranslations();
  nav = nav.map((n) => ({ ...n, iconActive: n.iconActive ?? solid(n.icon) }));
  const identity = (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-white text-base font-bold text-fg-muted">
        {avatar ? (
          <img src={avatar} alt="" className="size-full object-contain p-0.5" />
        ) : (
          ([...title.trim()][0] ?? "S")
        )}
      </span>
      <div className="rail-hide min-w-0">
        <p className="truncate text-sm font-semibold">{title}</p>
        {subtitle ? (
          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-fg-muted">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
  const initials = user.fullName
    .split(/\s+/)
    .map((w) => [...w][0] ?? "")
    .slice(0, 2)
    .join("");
  const account = (
    <div className="rounded-xl border border-border bg-surface p-3">
      <div className="flex items-center gap-2.5">
        <span
          className="grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
          style={{ background: "var(--brand-gradient)" }}
          aria-hidden="true"
        >
          {initials || "•"}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.fullName}</p>
          <p className="truncate text-xs text-fg-muted">{user.email}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
        <PhoneSettings phone={user.phone ?? null} verified={!!user.phoneVerifiedAt} />
        <ChangePassword />
        <form action={logoutAction}>
          <button
            type="submit"
            className="kashi-btn kashi-frame inline-flex h-9 items-center gap-1.5 px-3 text-sm font-medium whitespace-nowrap text-fg-muted [--kashi-fill-hover:var(--surface-2)] hover:text-fg"
          >
            <LogOut className="size-4" aria-hidden="true" />
            {t("common.logout")}
          </button>
        </form>
      </div>
    </div>
  );

  // Desktop sidebar: one compact row that opens the account panel (language, theme, phone…).
  const accountRow = (
    <AccountMenu
      label={t("nav.accountMenu")}
      trigger={
        <>
          <span
            className="grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_2px_0_rgb(0_0_0/0.18)]"
            style={{ background: "var(--brand-gradient)" }}
            aria-hidden="true"
          >
            {initials || "•"}
          </span>
          <span className="rail-hide min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{user.fullName}</span>
            <span className="block truncate text-xs text-fg-muted">{user.email}</span>
          </span>
          <MoreHorizontal className="rail-hide size-5 shrink-0 text-fg-muted" aria-hidden="true" />
        </>
      }
    >
      {account}
    </AccountMenu>
  );

  return (
    <div
      data-brand={brand}
      data-kind={kind}
      className="dash-theme min-h-dvh bg-bg lg:grid lg:grid-cols-[280px_minmax(0,1fr)] print:block print:bg-white"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2"
      >
        {t("common.skipToContent")}
      </a>

      {/* Desktop sidebar */}
      <div className="dash-sidebar on-dark relative hidden overflow-hidden border-e border-sidebar-border bg-sidebar lg:block print:hidden">
        <aside className="relative flex flex-col lg:sticky lg:top-0 lg:h-dvh">
          <div className="nav-top flex items-center justify-between gap-2 ps-5 pe-3 pt-5 pb-4">
            <Link href="/dashboard" aria-label="Spotifood" className="inline-flex">
              <Logo className="rail-hide" />
              <LogoMark className="rail-only size-9" />
            </Link>
            <NavRailToggle collapse={t("nav.railCollapse")} expand={t("nav.railExpand")} />
          </div>
          <div className="mx-3 rounded-xl bg-[var(--sidebar-active)] p-2.5 shadow-[0_0_0_1px_var(--sidebar-border)]">
            {identity}
          </div>
          <div className="relative min-h-0 flex-1">
            <div className="h-full [scrollbar-width:thin] overflow-y-auto px-3 pt-2 pb-8">
              <SidebarNav items={nav} label={title} />
              {footer ? <div className="rail-hide mt-4 border-t border-border pt-4">{footer}</div> : null}
            </div>
            {/* Fades the list out above the account row instead of cutting a label in half. */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-sidebar to-transparent"
              aria-hidden="true"
            />
          </div>
          <div className="border-t border-sidebar-border p-2">{accountRow}</div>
        </aside>
      </div>

      <div className="relative min-w-0">
        {/* Top bar */}
        <header className="dash-top sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-xl print:hidden">
          <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-8">
            {/* Phones: the header buttons leave little room, so the venue name takes the logo's place
                (it still leads to the venue list). */}
            <Link href="/dashboard" aria-label="Spotifood" className="max-sm:hidden lg:hidden">
              <LogoMark className="size-8" />
            </Link>
            <Link href="/dashboard" className="min-w-0 flex-1 lg:hidden">
              <p className="truncate text-sm font-semibold">{title}</p>
              {subtitle ? <p className="truncate text-xs text-fg-muted">{subtitle}</p> : null}
            </Link>
            <NavTrail items={nav} />
            <div className="ms-auto flex items-center gap-1 sm:gap-1.5">
              <CommandPalette
                entries={[
                  ...nav.map((n) => ({ href: n.href, label: n.label, hint: n.group, icon: n.icon })),
                  ...(search ?? []),
                ]}
              />
              {headerExtra}
            </div>
          </div>
        </header>
        <main
          id="main"
          className="relative mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-8 lg:pt-8 lg:pb-12 print:max-w-none print:p-0"
        >
          {children}
        </main>
      </div>

      <MobileTabBar
        items={nav}
        sheet={
          <div className="space-y-3">
            {footer ? <div className="rounded-xl border border-border p-2">{footer}</div> : null}
            {account}
          </div>
        }
      />
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:gap-4 lg:mb-8">
      <div className="min-w-0">
        <h1 className="page-title text-[24px] leading-tight font-extrabold tracking-tight sm:text-[30px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-6 text-fg-muted sm:mt-2.5 sm:line-clamp-none sm:text-[15px]">
            {description}
          </p>
        ) : null}
      </div>
      {/* Phones: one row of actions that scrolls, instead of a stack of pills above the content. */}
      {actions ? (
        <div className="flex items-center gap-2 max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:[scrollbar-width:none] max-sm:overflow-x-auto max-sm:px-4 sm:flex-wrap max-sm:[&>*]:shrink-0">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export function ShellSkeleton() {
  return (
    <div className="min-h-dvh bg-bg lg:grid lg:grid-cols-[296px_1fr]" aria-busy="true">
      <aside className="hidden bg-sidebar lg:block" />
      <div className="px-4 py-8 sm:px-8">
        <div className="h-8 w-56 animate-pulse rounded-full bg-surface-3" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      </div>
    </div>
  );
}
