"use client";

import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The settings page shows one section at a time. The section is the address's #hash, so links
 * from elsewhere ("settings#bank", the go-anywhere search) still open the right one, and the
 * back button returns to the previous section. Without a hash, the first section is shown.
 */
function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function useSection(ids: readonly string[]) {
  const hash = useSyncExternalStore(
    subscribe,
    () => decodeURIComponent(window.location.hash.slice(1)),
    () => "",
  );
  return ids.includes(hash) ? hash : ids[0]!;
}

export function SettingsNav({
  items,
  label,
}: {
  items: { id: string; label: string; icon: ReactNode; tint: string }[];
  label: string;
}) {
  const on = useSection(items.map((i) => i.id));
  return (
    <nav
      aria-label={label}
      className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:gap-1 lg:px-0"
    >
      {items.map((i) => {
        const active = i.id === on;
        return (
          <a
            key={i.id}
            href={`#${i.id}`}
            aria-current={active ? "page" : undefined}
            style={{ "--tile": i.tint } as CSSProperties}
            className={cn(
              "set-tab kashi-btn flex shrink-0 items-center gap-2.5 px-3 py-2 text-sm font-bold whitespace-nowrap lg:rounded-2xl lg:py-2",
              active ? "set-tab-on" : "text-fg-muted hover:text-fg",
            )}
          >
            <span className="set-tab-icon grid size-8 shrink-0 place-items-center rounded-xl [&_svg]:size-4">
              {i.icon}
            </span>
            {i.label}
          </a>
        );
      })}
    </nav>
  );
}

export function SettingsPanels({
  sections,
  children,
}: {
  sections: readonly { id: string; tint: string }[];
  children: ReactNode;
}) {
  const on = useSection(sections.map((s) => s.id));
  const tint = sections.find((s) => s.id === on)?.tint ?? "var(--color-accent)";
  useEffect(() => {
    // A section picked lower down the page opens at its top, not mid-way.
    const el = document.getElementById(on);
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }, [on]);
  return (
    <div className="settings-panels grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
      <style>{`.settings-panels > [id]:not(#${on}) { display: none; } .settings-panels { --tile: ${tint}; }`}</style>
      {children}
    </div>
  );
}
