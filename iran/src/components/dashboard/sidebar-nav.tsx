"use client";

import { ChevronDown, ChevronLeft, LayoutGrid, X } from "@/components/icons";
import { useTranslations } from "next-intl";
import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { catStyle, categoryTint } from "@/lib/category-tint";

export type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  /** The same icon, solid: drawn for the page you are on. */
  iconActive?: ReactNode;
  exact?: boolean;
  /** Shown in the mobile bottom tab bar (keep it to 4 items). */
  primary?: boolean;
  /** Count shown on the item (e.g. new orders); hidden at 0. */
  badge?: number;
  /** Sidebar section label; a heading is drawn when it changes. */
  group?: string;
  /** Stable id of the section (collapse state is remembered per device). */
  groupKey?: string;
};

type Section = { key: string; label?: string; items: NavItem[] };
function sections(items: NavItem[]): Section[] {
  const out: Section[] = [];
  for (const item of items) {
    const key = item.groupKey ?? item.group ?? "";
    const last = out[out.length - 1];
    if (last && last.key === key) last.items.push(item);
    else out.push({ key, label: item.group, items: [item] });
  }
  return out;
}

/**
 * Open and closed sidebar sections, remembered on this device ("sales:o,finance:c").
 * By default only the first section and the one holding the current page are open, so the
 * menu fits on screen; a section someone opened or closed stays that way.
 */
const GROUPS_KEY = "sf-nav-groups";
const GROUPS_EVENT = "sf-nav-groups-change";
function readGroups() {
  try {
    return localStorage.getItem(GROUPS_KEY) ?? "";
  } catch {
    return "";
  }
}
function subscribeGroups(cb: () => void) {
  window.addEventListener(GROUPS_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(GROUPS_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
function parseGroups(raw: string) {
  return new Map(
    raw
      .split(",")
      .map((x) => x.split(":"))
      .filter((x): x is [string, string] => x.length === 2 && (x[1] === "o" || x[1] === "c")),
  );
}
function setGroup(key: string, open: boolean) {
  const map = parseGroups(readGroups());
  map.set(key, open ? "o" : "c");
  try {
    localStorage.setItem(GROUPS_KEY, [...map].map(([k, v]) => `${k}:${v}`).join(","));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(GROUPS_EVENT));
}

/** Icons stay quiet (grey line icons); the page you are on gets its solid icon in the brand colour. */
const iconOf = (item: NavItem, active: boolean) => (active && item.iconActive ? item.iconActive : item.icon);

function Badge({ n, className }: { n?: number; className?: string }) {
  if (!n) return null;
  return (
    <span
      className={cn(
        "grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1.5 text-xs leading-none font-bold text-white tabular-nums",
        className,
      )}
    >
      {n > 99 ? "99+" : n}
    </span>
  );
}

function useActive() {
  const pathname = usePathname();
  return (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Desktop sidebar navigation: grey icons and labels, collapsible sections, the current page a white row. */
export function SidebarNav({ items, label }: { items: NavItem[]; label: string }) {
  const isActive = useActive();
  const saved = parseGroups(useSyncExternalStore(subscribeGroups, readGroups, () => ""));
  const all = sections(items);
  const first = all.findIndex((x) => x.label);
  // The current section's colour also marks the page title (`--section`).
  const current = all.findIndex((x) => x.items.some(isActive));
  useEffect(() => {
    // On the themed shell, where the tone variables are defined.
    const root = (document.querySelector<HTMLElement>(".dash-theme") ?? document.documentElement).style;
    if (current > 0) root.setProperty("--section", categoryTint(current));
    else root.removeProperty("--section");
  }, [current]);
  return (
    <nav aria-label={label} className="space-y-px">
      {all.map((section, si) => {
        const hasActive = section.items.some(isActive);
        const choice = saved.get(section.key);
        const open = !section.label || hasActive || (choice ? choice === "o" : si === first);
        const badge = section.items.reduce((n, i) => n + (i.badge ?? 0), 0);
        const id = `nav-${section.key}`;
        return (
          <Fragment key={section.key || "top"}>
            {section.label ? (
              <button
                type="button"
                onClick={() => !hasActive && setGroup(section.key, !open)}
                title={section.label}
                aria-expanded={open}
                aria-controls={id}
                style={catStyle(si)}
                className="nav-head group/h mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-[13px] font-bold text-[color-mix(in_oklab,var(--cat)_75%,var(--fg))] transition-colors hover:bg-sidebar-2"
              >
                <span className="nav-dot size-2 shrink-0 rounded-full bg-(--cat)" aria-hidden="true" />
                <span className="nav-label flex-1">{section.label}</span>
                {!open && badge ? <Badge n={badge} className="nav-badge" /> : null}
                <ChevronDown
                  className={cn(
                    "nav-chev size-4 opacity-60 transition-[transform,opacity] group-hover/h:opacity-100",
                    !open && "-rotate-90 rtl:rotate-90",
                    hasActive && "invisible",
                  )}
                  aria-hidden="true"
                />
              </button>
            ) : null}
            <div id={id} hidden={!open} className="space-y-px" style={catStyle(si)}>
              {section.items.map((item) => {
                const active = isActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "nav-item group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors",
                      active
                        ? "bg-[color-mix(in_oklab,var(--cat)_13%,var(--sidebar-active))] font-semibold text-fg shadow-[0_0_0_1px_color-mix(in_oklab,var(--cat)_30%,transparent)] before:absolute before:inset-y-2.5 before:start-0 before:w-[3px] before:rounded-full before:bg-(--cat)"
                        : "font-medium text-fg-muted hover:bg-sidebar-2 hover:text-fg",
                    )}
                  >
                    <span
                      className={cn(
                        "shrink-0 transition-[color,scale] duration-200 [&_svg]:size-5",
                        "text-(--cat)",
                        !active && "opacity-80 group-hover:scale-110 group-hover:opacity-100",
                      )}
                      aria-hidden="true"
                    >
                      {iconOf(item, active)}
                    </span>
                    <span className="nav-label min-w-0 flex-1 truncate">{item.label}</span>
                    <Badge n={item.badge} className="nav-badge" />
                  </Link>
                );
              })}
            </div>
          </Fragment>
        );
      })}
    </nav>
  );
}

/** "Section › Page" trail for the top bar, from the active navigation item. */
export function NavTrail({ items }: { items: NavItem[] }) {
  const isActive = useActive();
  const pathname = usePathname();
  const item = items.filter(isActive).sort((a, b) => b.href.length - a.href.length)[0];
  if (!item) return null;
  const deeper = pathname !== item.href;
  return (
    <nav aria-label="breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm lg:flex">
      {item.group ? (
        <>
          <span className="truncate text-fg-subtle">{item.group}</span>
          <ChevronLeft className="size-3.5 shrink-0 text-fg-subtle ltr:rotate-180" aria-hidden="true" />
        </>
      ) : null}
      {deeper ? (
        <Link href={item.href} className="truncate font-medium text-fg-muted hover:text-fg">
          {item.label}
        </Link>
      ) : (
        <span className="truncate font-semibold">{item.label}</span>
      )}
    </nav>
  );
}

/** Mobile: bottom tab bar (primary items) + a "More" sheet with everything else. */
export function MobileTabBar({ items, sheet }: { items: NavItem[]; sheet: ReactNode }) {
  const t = useTranslations("nav");
  const isActive = useActive();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);
  const primary = items.filter((i) => i.primary).slice(0, 4);
  const moreActive = !primary.some(isActive);

  return (
    <>
      <nav
        aria-label={t("mainNav")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden print:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {primary.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-xs",
                  active ? "font-semibold text-fg" : "font-medium text-fg-subtle",
                )}
              >
                <span
                  className={cn(
                    "relative grid h-7 w-12 place-items-center rounded-full transition-colors duration-200 [&_svg]:size-6",
                    active && "bg-accent-soft text-accent",
                  )}
                  aria-hidden="true"
                >
                  {iconOf(item, active)}
                  <Badge n={item.badge} className="absolute -end-0.5 -top-1.5 ring-2 ring-surface" />
                </span>
                <span className="max-w-full truncate px-1">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            className={cn(
              "flex h-16 flex-col items-center justify-center gap-1 text-xs",
              open || moreActive ? "font-semibold text-fg" : "font-medium text-fg-subtle",
            )}
          >
            <span
              className={cn(
                "grid h-7 w-12 place-items-center rounded-full transition-colors duration-200 [&_svg]:size-6",
                (open || moreActive) && "bg-accent-soft text-accent",
              )}
              aria-hidden="true"
            >
              <LayoutGrid weight={open || moreActive ? "fill" : "regular"} />
            </span>
            {t("more")}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t("more")}>
          <button
            type="button"
            aria-label={t("close")}
            className="animate-fade-in absolute inset-0 bg-black/30 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div className="animate-sheet-up absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-surface px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-float)]">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-surface-3" aria-hidden="true" />
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("close")}
                className="grid size-9 place-items-center rounded-full bg-surface-2 text-fg-muted"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-4">
              {sections(items).map((section, si) => (
                <div key={section.key || "top"} style={catStyle(si)}>
                  {section.label ? (
                    <p className="mb-2 flex items-center gap-2 px-1 text-[13px] font-bold text-[color-mix(in_oklab,var(--cat)_75%,var(--fg))]">
                      <span className="size-2 rounded-full bg-(--cat)" aria-hidden="true" />
                      {section.label}
                    </p>
                  ) : null}
                  <div className="grid grid-cols-3 gap-2">
                    {section.items.map((item) => {
                      const active = isActive(item);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex flex-col items-center gap-2 rounded-xl border px-2 py-3.5 text-center text-xs font-medium",
                            active
                              ? "border-[color-mix(in_oklab,var(--cat)_45%,transparent)] bg-[color-mix(in_oklab,var(--cat)_14%,var(--surface))] text-fg"
                              : "border-border bg-[color-mix(in_oklab,var(--cat)_5%,var(--surface))] text-fg-muted",
                          )}
                        >
                          <span
                            className={cn(
                              "relative grid size-8 place-items-center text-(--cat) [&_svg]:size-6",
                            )}
                            aria-hidden="true"
                          >
                            {iconOf(item, active)}
                            <Badge n={item.badge} className="absolute -end-3 -top-2" />
                          </span>
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">{sheet}</div>
          </div>
        </div>
      ) : null}
    </>
  );
}
