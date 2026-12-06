import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Apple, Download, Monitor } from "@/components/icons";
import { PageHeader } from "@/components/dashboard/app-shell";
import { DesktopShots } from "@/components/site/desktop-showcase";
import { Card, CardHeader } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { desktopDownloads } from "@/lib/desktop";
import { requireRestaurant } from "@/server/auth/current";
import { db } from "@/server/db/client";
import { can } from "@/server/tenancy";
import { listDevices } from "@/server/modules/offline/service";
import { DesktopPanel } from "../settings/desktop-panel";

type Props = PageProps<"/[locale]/dashboard/[restaurantId]/desktop">;

/** "Seen 3 min ago" is computed against the render time, the same on server and client. */
const renderedAt = () => Date.now();

export default function DesktopPage(props: Props) {
  return (
    <Suspense fallback={<div className="h-60 animate-pulse rounded-2xl bg-surface-2" />}>
      <Desktop {...props} />
    </Suspense>
  );
}

/** Dashboard → Desktop app: download for Windows or Mac, how to install, the linked PCs. */
async function Desktop({ params }: Props) {
  const { restaurantId } = await params;
  const ctx = await requireRestaurant(restaurantId, "restaurant.view", "settings");
  const [t, devices] = await Promise.all([getTranslations("desktopPage"), listDevices(db, ctx)]);
  const d = desktopDownloads();
  const steps = (k: "winSteps" | "macSteps" | "after") =>
    (["1", "2", "3"] as const).map((n) => t(`${k}.${n}`));

  const os = [
    {
      key: "win",
      title: t("winTitle"),
      req: t("winReq"),
      href: d.windows,
      Icon: Download,
      file: "Spotifood-Setup.exe",
      steps: steps("winSteps"),
    },
    {
      key: "mac",
      title: t("macTitle"),
      req: t("macReq"),
      href: d.mac,
      Icon: Apple,
      file: "Spotifood-mac.dmg",
      steps: steps("macSteps"),
    },
  ] as const;

  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <div className="space-y-6 xl:max-w-6xl">
        <div className="grid gap-4 md:grid-cols-2">
          {os.map((o) => (
            <Card key={o.key} className="overflow-hidden">
              <div className="flex items-center gap-4 bg-gradient-to-b from-accent-50 to-surface p-5 sm:p-6">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-accent-400 to-accent-700 text-white shadow-[var(--shadow-soft)]">
                  {o.key === "mac" ? (
                    <Apple className="size-7" aria-hidden="true" />
                  ) : (
                    <Monitor className="size-7" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-black text-accent-900">{o.title}</h2>
                  <p className="text-sm text-fg-muted">{o.req}</p>
                </div>
                {o.href ? (
                  <a
                    href={o.href}
                    className="kashi-btn inline-flex h-11 shrink-0 items-center gap-2 bg-accent-600 px-5 text-sm font-bold text-white hover:bg-accent-700"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    {t("download")}
                  </a>
                ) : null}
              </div>
              <div className="border-t border-accent-100 p-5 sm:p-6">
                <p className="text-sm font-bold">
                  {t("installTitle")}{" "}
                  <span dir="ltr" className="font-mono text-xs font-normal text-fg-subtle">
                    {o.file}
                  </span>
                </p>
                <ol className="mt-3 space-y-2.5">
                  {o.steps.map((s, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-7 text-fg-muted">
                      <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-accent-100 text-[11px] font-bold text-accent-800">
                        {i + 1}
                      </span>
                      <span className="min-w-0 [overflow-wrap:anywhere]">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader title={t("afterTitle")} />
          <ol className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
            {steps("after").map((s, i) => (
              <li key={i} className="rounded-2xl bg-accent-50 p-4 text-sm leading-7">
                <span className="text-2xl font-black text-accent-500">{i + 1}</span>
                <p className="mt-1 text-fg">{s}</p>
              </li>
            ))}
          </ol>
        </Card>

        <Card>
          <CardHeader title={t("linkedTitle")} />
          <div className="p-5 sm:p-6">
            <DesktopPanel
              restaurantId={ctx.restaurant.id}
              readOnly={!can(ctx, "restaurant.manage")}
              downloads={{ windows: null, mac: null }}
              hideIntro
              now={renderedAt()}
              devices={devices.map((x) => ({
                id: x.id,
                name: x.name,
                lastSeenAt: x.lastSeenAt?.toISOString() ?? null,
                lastSyncAt: x.lastSyncAt?.toISOString() ?? null,
                syncedOrders: x.syncedOrders,
                appVersion: x.appVersion,
              }))}
            />
          </div>
        </Card>

        <Card>
          <CardHeader
            title={t("screensTitle")}
            action={
              <Link
                href="/how-it-works#desktop"
                className="text-sm font-semibold text-accent-600 hover:underline"
              >
                {t("more")}
              </Link>
            }
          />
          <div className="p-5 sm:p-8">
            <DesktopShots />
          </div>
        </Card>
      </div>
    </>
  );
}
