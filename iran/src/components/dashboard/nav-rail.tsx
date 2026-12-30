"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { ChevronsLeft } from "@/components/icons";
import { cn } from "@/lib/cn";

/**
 * Narrow sidebar (icons only) for more room on the till, the kitchen and wide tables.
 * The choice is kept on this device; the boot script applies it before the first paint.
 */
export const RAIL_KEY = "sf-nav-rail";
const RAIL_EVENT = "sf-nav-rail-change";

function readRail() {
  return document.documentElement.dataset.nav === "rail";
}
function subscribeRail(cb: () => void) {
  window.addEventListener(RAIL_EVENT, cb);
  return () => window.removeEventListener(RAIL_EVENT, cb);
}

export function NavRailToggle({ collapse, expand }: { collapse: string; expand: string }) {
  const rail = useSyncExternalStore(subscribeRail, readRail, () => false);
  const toggle = () => {
    const next = !readRail();
    if (next) document.documentElement.dataset.nav = "rail";
    else delete document.documentElement.dataset.nav;
    try {
      localStorage.setItem(RAIL_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(RAIL_EVENT));
  };
  const label = rail ? expand : collapse;
  return (
    <button
      type="button"
      onClick={toggle}
      title={label}
      aria-label={label}
      aria-pressed={rail}
      className="nav-rail-btn grid size-9 shrink-0 place-items-center rounded-xl text-fg-muted transition hover:bg-sidebar-2 hover:text-fg"
    >
      <ChevronsLeft
        className={cn("size-5 transition-transform ltr:rotate-180", rail && "rotate-180 ltr:rotate-0")}
      />
    </button>
  );
}

/**
 * The account row at the bottom of the sidebar opens a small panel (language, theme, phone,
 * password, log out). It closes on a click outside, but not while one of its dialogs is open.
 */
export function AccountMenu({
  label,
  trigger,
  children,
}: {
  label: string;
  trigger: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const d = ref.current;
      const target = e.target as Element | null;
      if (!d?.open || !target || d.contains(target) || target.closest("dialog")) return;
      d.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.open && !document.querySelector("dialog[open]")) {
        ref.current.open = false;
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <details ref={ref} className="acct-menu group/acct">
      <summary
        aria-label={label}
        title={label}
        className="flex cursor-pointer list-none items-center gap-2.5 rounded-xl p-2 transition-colors hover:bg-sidebar-2 [&::-webkit-details-marker]:hidden"
      >
        {trigger}
      </summary>
      <div className="acct-panel animate-pop-in fixed bottom-20 z-50 w-72 rounded-2xl border border-border bg-surface p-1 shadow-[var(--shadow-float)] ltr:left-3 rtl:right-3">
        {children}
      </div>
    </details>
  );
}
