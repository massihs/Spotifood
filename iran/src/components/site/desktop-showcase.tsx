import { getTranslations } from "next-intl/server";
import { Apple, Calculator, ChefHat, Download, RefreshCw, WifiOff } from "@/components/icons";
import { Tilt3D } from "@/components/site/tilt-3d";
import { cn } from "@/lib/cn";
import { desktopDownloads } from "@/lib/desktop";

/**
 * The Windows / Mac app, shown with real screenshots of it (Brielle's menu, captured from the
 * app itself): the till, ordering without internet, the kitchen, and the sync once it is back.
 */
const SHOTS = [
  { key: "till", os: "win", src: "/landing/desktop/win-pos.webp", Icon: Calculator },
  { key: "offline", os: "mac", src: "/landing/desktop/mac-offline-order.webp", Icon: WifiOff },
  { key: "kitchen", os: "win", src: "/landing/desktop/win-offline-kitchen.webp", Icon: ChefHat },
  { key: "sync", os: "mac", src: "/landing/desktop/mac-offline-orders.webp", Icon: RefreshCw },
] as const;

export async function DesktopShots({ className }: { className?: string }) {
  const [t, tp] = await Promise.all([
    getTranslations("landing.howPage.desktop"),
    getTranslations("desktopPage"),
  ]);
  return (
    <ol className={cn("space-y-14 sm:space-y-20", className)}>
      {SHOTS.map(({ key, os, src, Icon }, i) => (
        <li key={key} className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
          <figure className={cn("lg:col-span-8", i % 2 ? "lg:order-2" : "")}>
            {/* The image carries its own window shadow, on a transparent margin. */}
            <Tilt3D scroll={16} pointer={4}>
              <img
                src={src}
                alt={t(`items.${key}.alt`)}
                width={1540}
                height={1044}
                loading="lazy"
                className="block h-auto w-full"
              />
            </Tilt3D>
          </figure>
          <div className={cn("lg:col-span-4", i % 2 ? "lg:order-1" : "")}>
            <p className="flex items-center gap-2 text-sm font-medium text-fg-muted">
              <Icon className="size-4" aria-hidden="true" />
              {os === "win" ? tp("winTitle") : tp("macTitle")}
            </p>
            <h3 className="mt-2 text-2xl leading-snug font-bold text-balance">{t(`items.${key}.title`)}</h3>
            <p className="mt-3 text-base leading-8 text-pretty text-fg-muted">{t(`items.${key}.body`)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Windows and Mac download buttons (the installers of the latest release). */
export async function DesktopDownloadButtons({ className }: { className?: string }) {
  const t = await getTranslations("landing.howPage.desktop");
  const d = desktopDownloads();
  if (!d.windows && !d.mac) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {d.windows ? (
        <a
          href={d.windows}
          className="inline-flex h-12 items-center gap-2 rounded-[11px] bg-accent px-6 font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
        >
          <Download className="size-5" aria-hidden="true" />
          {t("windows")}
        </a>
      ) : null}
      {d.mac ? (
        <a
          href={d.mac}
          className="inline-flex h-12 items-center gap-2 rounded-[11px] bg-ink px-6 font-semibold text-ink-fg transition-colors hover:bg-ink-hover"
        >
          <Apple className="size-5" aria-hidden="true" />
          {t("mac")}
        </a>
      ) : null}
    </div>
  );
}

/** The how-it-works section: title, the four screenshots explained, the downloads. */
export async function DesktopShowcase() {
  const t = await getTranslations("landing.howPage.desktop");
  return (
    <section id="desktop" className="mt-24 scroll-mt-24">
      <div className="max-w-3xl">
        <h2 className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
          {t("title")}
        </h2>
        <p className="mt-4 text-base leading-8 text-pretty text-fg-muted sm:text-lg">{t("lead")}</p>
        <DesktopDownloadButtons className="mt-6" />
        <p className="mt-3 text-sm text-fg-subtle">{t("req")}</p>
      </div>
      <DesktopShots className="mt-12" />
    </section>
  );
}
