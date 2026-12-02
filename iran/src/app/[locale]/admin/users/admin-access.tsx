"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Dialog, useDialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { ADMIN_SECTIONS, VIEW_ONLY_SECTIONS, type AdminSection } from "@/lib/admin-sections";
import { setAdminAccessAction } from "../actions";

export type AccessMode = "none" | "full" | "limited";

const NAV_KEY: Record<AdminSection, string> = {
  overview: "adminOverview",
  support: "adminSupport",
  restaurants: "adminRestaurants",
  dashboards: "adminDashboards",
  users: "adminUsers",
  music: "adminMusic",
  plans: "adminPlans",
  payouts: "adminPayouts",
  audience: "adminAudience",
  errors: "adminErrors",
  help: "adminHelp",
};

/** Levels offered per section ("" = no access). */
const levelsOf = (s: AdminSection): string[] =>
  s === "dashboards"
    ? ["", "view", "edit", "full"]
    : VIEW_ONLY_SECTIONS.includes(s)
      ? ["", "view"]
      : ["", "view", "manage"];

/** "support:view" grants → { support: "view" } (a bare name is the top level). */
export function levelsFromGrants(grants: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const g of grants) {
    const [s, l] = g.split(":") as [AdminSection, string | undefined];
    if (!ADMIN_SECTIONS.includes(s)) continue;
    out[s] = l ?? (s === "dashboards" ? "full" : VIEW_ONLY_SECTIONS.includes(s) ? "view" : "manage");
  }
  return out;
}

/** Short summary of a grant list for the tables: "Support (voir), Restaurants (modifier)…". */
export function AccessSummary({
  isSuperAdmin,
  grants,
}: {
  isSuperAdmin: boolean;
  grants: readonly string[];
}) {
  const t = useTranslations("admin.users");
  const tn = useTranslations("nav");
  if (isSuperAdmin) return <span className="font-semibold">{t("modeFull")}</span>;
  const lv = levelsFromGrants(grants);
  const keys = ADMIN_SECTIONS.filter((s) => lv[s]);
  if (!keys.length) return <span className="text-fg-subtle">{t("modeNone")}</span>;
  return (
    <span className="text-fg-muted">
      {keys.map((s) => `${tn(NAV_KEY[s])} (${t(`level.${lv[s]}`)})`).join("، ")}
    </span>
  );
}

/**
 * Mode (none / limited / full) and, for a limited admin, one level per section. Fields:
 * mode, grant_<section>. Shared by the access dialog and the Team tab's new-account form.
 */
export function AccessFields({
  initialMode,
  initialGrants,
  allowNone = true,
}: {
  initialMode: AccessMode;
  initialGrants: readonly string[];
  allowNone?: boolean;
}) {
  const t = useTranslations("admin.users");
  const tn = useTranslations("nav");
  const [mode, setMode] = useState<AccessMode>(initialMode);
  const [levels, setLevels] = useState<Record<string, string>>(() => levelsFromGrants(initialGrants));
  const modes: { id: AccessMode; label: string; hint: string }[] = [
    ...(allowNone ? [{ id: "none" as const, label: t("modeNone"), hint: t("modeNoneHint") }] : []),
    { id: "limited", label: t("modeLimited"), hint: t("modeLimitedHint") },
    { id: "full", label: t("modeFull"), hint: t("modeFullHint") },
  ];
  return (
    <>
      <input type="hidden" name="mode" value={mode} />
      <fieldset className="grid gap-2">
        <legend className="sr-only">{t("access")}</legend>
        {modes.map((m) => (
          <label
            key={m.id}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm",
              mode === m.id ? "border-accent bg-accent/5" : "border-border hover:bg-surface-2",
            )}
          >
            <input
              type="radio"
              name="modeChoice"
              className="mt-0.5 size-4 accent-[var(--ink)]"
              checked={mode === m.id}
              onChange={() => setMode(m.id)}
            />
            <span>
              <span className="block font-semibold">{m.label}</span>
              <span className="block text-fg-muted">{m.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {mode === "limited" ? (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t("sectionsTitle")}</legend>
          <div className="divide-y divide-border rounded-xl border border-border">
            {ADMIN_SECTIONS.map((s) => (
              <div key={s} className="flex items-center gap-3 px-3 py-2">
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-medium">{tn(NAV_KEY[s])}</span>
                  {s === "dashboards" ? (
                    <span className="block text-xs text-fg-muted">{t("dashboardsHint")}</span>
                  ) : null}
                </span>
                <select
                  name={`grant_${s}`}
                  value={levels[s] ?? ""}
                  onChange={(e) => setLevels((prev) => ({ ...prev, [s]: e.target.value }))}
                  aria-label={tn(NAV_KEY[s])}
                  className="h-9 rounded-lg border border-border bg-surface px-2 text-sm"
                >
                  {levelsOf(s).map((l) => (
                    <option key={l} value={l}>
                      {l ? t(`level.${l}`) : t("level.none")}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-fg-muted">{t("sectionsNote")}</p>
        </fieldset>
      ) : null}
    </>
  );
}

/** Button + dialog: no access, full super admin, or a limited admin with a level per section. */
export function AdminAccess({
  userId,
  name,
  isSuperAdmin,
  sections,
}: {
  userId: string;
  name: string;
  isSuperAdmin: boolean;
  sections: string[];
}) {
  const t = useTranslations("admin.users");
  const current: AccessMode = isSuperAdmin ? "full" : sections.length ? "limited" : "none";
  // The dialog sits inside a right-aligned table cell: reset the text alignment for its content.
  return (
    <div className="inline-block text-start">
      <Dialog
        title={t("accessTitle", { name })}
        description={t("accessHint")}
        size="lg"
        trigger={(open) => (
          <Button type="button" size="sm" variant={current === "none" ? "secondary" : "ghost"} onClick={open}>
            {current === "none" ? t("grant") : t("edit")}
          </Button>
        )}
      >
        <AccessForm userId={userId} current={current} sections={sections} />
      </Dialog>
    </div>
  );
}

function AccessForm({
  userId,
  current,
  sections,
}: {
  userId: string;
  current: AccessMode;
  sections: string[];
}) {
  const t = useTranslations("admin.users");
  const dialog = useDialog();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-5 px-5 py-5 sm:px-6"
      action={(fd) => {
        if (fd.get("mode") === "full" && current !== "full" && !window.confirm(t("fullConfirm"))) return;
        setError(null);
        start(async () => {
          const res = await setAdminAccessAction(fd);
          if (res.ok) dialog?.close();
          else setError(t(`errors.${res.error}`));
        });
      }}
    >
      <input type="hidden" name="userId" value={userId} />
      <AccessFields initialMode={current} initialGrants={sections} />
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={pending}>
          {t("save")}
        </Button>
      </div>
    </form>
  );
}
