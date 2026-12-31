import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/site/site-footer";
import { PageHero } from "@/components/site/page-hero";
import { Shapes3D } from "@/components/site/shapes-3d";
import { SiteHeader } from "@/components/site/site-header";
import { buttonClasses } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  Boxes,
  Calculator,
  ChartColumn,
  ChefHat,
  HeartHandshake,
  QrCode,
  Settings,
  Users,
} from "@/components/icons";
import { DesktopShowcase } from "@/components/site/desktop-showcase";
import { HowVideo } from "./how-video";

type Props = PageProps<"/[locale]/how-it-works">;

/** Chapters of the video: start (seconds) and translation key. */
/** One colour per chapter card. */
const TINTS = [
  "var(--color-accent)",
  "var(--color-tone-teal)",
  "var(--color-tone-violet)",
  "var(--color-tone-rose)",
] as const;

const CHAPTERS = [
  [12, "setup", Settings],
  [55, "guests", QrCode],
  [91, "kitchen", ChefHat],
  [120, "pos", Calculator],
  [140, "growth", HeartHandshake],
  [171, "stock", Boxes],
  [197, "reports", ChartColumn],
  [217, "team", Users],
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing.howPage" });
  return {
    title: { absolute: t("metaTitle") },
    description: t("subtitle"),
    openGraph: { images: [{ url: "/videos/spotifood-how-it-works.jpg", width: 1280, height: 720 }] },
  };
}

/** "How Spotifood works": the full product video, by chapter. */
export default async function HowItWorksPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing.howPage");
  const chapters = CHAPTERS.map(([at, key]) => ({ at, label: t(`chapters.${key}`) }));
  return (
    <div className="site-page min-h-dvh bg-bg">
      <SiteHeader active="how" />
      <main>
        <PageHero title={t("title")} subtitle={t("subtitle")} plate="chickenpizza" />
        <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <HowVideo
            src="/videos/spotifood-how-it-works-fa.mp4"
            poster="/videos/spotifood-how-it-works.jpg"
            chapters={chapters}
            chaptersTitle={t("chaptersTitle")}
            note={locale === "fa" ? null : t("persianNote")}
          />
          {/* The same story in words: what each part does and how. */}
          <section className="relative isolate mt-20">
            <Shapes3D set="section" className="-inset-x-4 sm:-inset-x-6" />
            <h2 className="text-center text-3xl font-bold tracking-tight sm:text-[2.75rem] sm:leading-tight">
              {t("explainTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-fg-muted sm:text-lg">
              {t("explainSubtitle")}
            </p>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CHAPTERS.map(([, key, Icon], i) => (
                <li
                  key={key}
                  data-tilt=""
                  style={{ "--tint": TINTS[i % TINTS.length] } as CSSProperties}
                  className="home-tint relative rounded-2xl border border-border p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="icon-3d grid size-10 shrink-0 place-items-center rounded-xl">
                      <Icon className="size-5" weight="fill" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-fg-subtle">{t("step", { n: i + 1 })}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{t(`chapters.${key}`)}</h3>
                  <p className="mt-2 text-sm leading-7 text-fg-muted">{t(`details.${key}`)}</p>
                </li>
              ))}
            </ol>
          </section>
          <DesktopShowcase />
          <div className="mt-20 flex flex-wrap items-center justify-center gap-3">
            <Link href="/signup" className={buttonClasses("accent", "lg", "home-ring lift-glow")}>
              {t("ctaSignup")}
            </Link>
            <Link href="/demo" className={buttonClasses("secondary", "lg", "lift-glow")}>
              {t("ctaDemo")}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
